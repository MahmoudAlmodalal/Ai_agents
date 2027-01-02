'use client';

import React from 'react';
import { rubricPrintSheet } from '@/src/lib/rubricPrintSheet';
import { rubricEvidenceWorksheet } from '@/src/lib/rubricEvidenceWorksheet';
import { rubricWorksheetDirectoryPath, RUBRIC_WORKSHEET_INDEX_PATH } from '@/src/lib/rubricWorksheetDirectoryPaths';
import { ReaderOnlineDestinations, ReaderOnlineDestinationLink } from './ReaderOnlineDestinations';
import Link from 'next/link';
import { ExternalVideoResource } from '@/src/components/ExternalVideoResource';
import { RubricRecoveryPanel } from './RubricRecoveryPanel';
import {
  getPracticalAssessment,
  getQuizAttempts,
  savePracticalAssessment,
  saveQuizAttempt,
  subscribeLearningRecords,
} from '@/src/lib/learningRecords';
import { isLearningPolicyEnabled } from '@/src/lib/learningPolicy';
import { compareQuizAttemptEdition, QUIZ_ATTEMPT_EDITION_LABEL } from '@/src/lib/quizAttemptEdition';
import { READER_ANCHORS } from '@/src/lib/readerAnchors';
import { matchesRubricRating } from '@/src/lib/rubricRatingEdition';
import type { PracticalAssessmentRecord, QuizAttemptRecord, TopicLearningContent } from '@/src/types/learning';
import type { TopicItem } from '@/src/types/topic';

const statusMessages = {
  'read-error': 'تعذرت قراءة السجل المحفوظ. ما زالت اختياراتك الحالية متاحة خلال هذه الجلسة، وقد تفقدها عند إعادة تحميل الصفحة.',
  'write-error': 'تعذر حفظ السجل على هذا الجهاز. ما زالت اختياراتك الحالية متاحة خلال هذه الجلسة، وقد تفقدها عند إعادة تحميل الصفحة.',
  invalid: 'بيانات التقييم المحفوظة غير صالحة؛ تُركت دون تغيير. يمكنك متابعة التجربة، لكن قد لا تُحفظ اختياراتك.',
};

function newAttemptId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') return crypto.randomUUID();
  return `attempt-${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

function formatTimestamp(value: string) {
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? value : parsed.toLocaleString();
}

function currentRubricRatings(record: PracticalAssessmentRecord | null, content: TopicLearningContent) {
  if (!record) return {};
  return Object.fromEntries(record.ratings
    .filter(rating => matchesRubricRating(record, rating, content.practicalAssessment))
    .map((rating) => [rating.criterionId, rating.ratingId]));
}

function oldRubricRatings(record: PracticalAssessmentRecord | null, content: TopicLearningContent) {
  if (!record) return [];
  return [
    ...record.history.map(rating => ({ rating, source: 'history' as const })),
    ...record.ratings.filter(rating => !matchesRubricRating(record, rating, content.practicalAssessment))
      .map(rating => ({
        rating: { ...rating, assessmentId: record.assessmentId, assessmentVersion: record.assessmentVersion },
        source: 'nonmatching' as const,
      })),
  ];
}

export function TopicLearningActivities({ topic, content: authoredContent, readerAnchors = false, hasLabEvidence = false, hasSupplementalExampleEvidence = false, onOpenFullLesson }: {
  topic: TopicItem;
  content: TopicLearningContent;
  readerAnchors?: boolean;
  hasLabEvidence?: boolean;
  hasSupplementalExampleEvidence?: boolean;
  onOpenFullLesson?: () => void;
}) {
  // E2E-only injection point that affects only what this browser renders
  // (it never changes the server-rendered content, a saved record, or an award).
  const content = React.useMemo(() => {
    if (typeof window !== 'undefined') {
      const e2eOverride = (window as unknown as { __AI_AGENTS_E2E_TOPIC_CONTENT__?: unknown }).__AI_AGENTS_E2E_TOPIC_CONTENT__;
      if (e2eOverride && typeof e2eOverride === 'object' && !Array.isArray(e2eOverride) && Object.prototype.toString.call(e2eOverride) === '[object Object]') {
        const topicOverride = (e2eOverride as Record<string, TopicLearningContent>)[topic.slug];
        if (topicOverride && typeof topicOverride === 'object') {
          return topicOverride;
        }
      }
    }
    return authoredContent;
  }, [topic.slug, authoredContent]);

  const [ready, setReady] = React.useState(false);
  const [readingQuizSlug, setReadingQuizSlug] = React.useState<string | null>(null);
  const quizReadingRef = React.useRef<HTMLDivElement>(null);
  const readingQuiz = !ready || readingQuizSlug === topic.slug;
  const [quizAttempts, setQuizAttempts] = React.useState<QuizAttemptRecord[]>([]);
  const [quizStorageStatus, setQuizStorageStatus] = React.useState<'loading' | 'available' | 'read-error' | 'write-error' | 'invalid'>('loading');
  const [practicalRecord, setPracticalRecord] = React.useState<PracticalAssessmentRecord | null>(null);
  const [practicalStorageStatus, setPracticalStorageStatus] = React.useState<'loading' | 'available' | 'read-error' | 'write-error' | 'invalid'>('loading');
  const [practicalRecoveryConflict, setPracticalRecoveryConflict] = React.useState(false);
  const [recoveryStoredRecord, setRecoveryStoredRecord] = React.useState<PracticalAssessmentRecord | null | undefined>(undefined);
  const rubricSectionRef = React.useRef<HTMLElement>(null);
  const rubricHistoryFocusBeforeRead = React.useRef<HTMLElement | null>(null);
  const rubricHistoryNoticeRef = React.useRef<HTMLParagraphElement>(null);
  const [rubricHistoryChanged, setRubricHistoryChanged] = React.useState(false);
  const rubricRecoveryFocusBeforeRead = React.useRef<HTMLElement | null>(null);
  const rubricStorageStatusRef = React.useRef<HTMLParagraphElement>(null);
  const [rubricRecoveryChanged, setRubricRecoveryChanged] = React.useState(false);
  const [answers, setAnswers] = React.useState<Record<string, string>>({});
  const [preSubmitQuestion, setPreSubmitQuestion] = React.useState<number | null>(null);
  const quizProgressRef = React.useRef<HTMLParagraphElement>(null);
  const [submittedAttemptId, setSubmittedAttemptId] = React.useState<string | null>(null);
  const [submittedRecordMissing, setSubmittedRecordMissing] = React.useState(false);
  // Guard synchronous repeat submits before React commits the updated button.
  const submittedAnswers = React.useRef(false);
  const submittedScope = React.useRef<string | null>(null);
  const quizScope = JSON.stringify([topic.slug, content.quiz.id, content.quiz.version]);
  const quizResultRef = React.useRef<HTMLDivElement>(null);
  const quizSectionRef = React.useRef<HTMLElement>(null);
  const missingAttemptNoticeRef = React.useRef<HTMLParagraphElement>(null);
  const quizFeedbackFocusBeforeRead = React.useRef<HTMLElement | null>(null);
  const quizHistoryFocusBeforeRead = React.useRef<{node: HTMLElement; kind: 'attempt' | 'history'} | null>(null);
  const historyChangeNoticeRef = React.useRef<HTMLParagraphElement>(null);
  const [historyChangeNotice, setHistoryChangeNotice] = React.useState<{kind: 'attempt' | 'history'} | null>(null);
  const quizReviewReturn = React.useRef<{ index: number; attemptId: string; button: HTMLButtonElement } | null>(null);
  const [showSavedFeedback, setShowSavedFeedback] = React.useState(true);
  // undefined = first read has not selected a saved result yet; null = no
  // matching attempt was available at that read. Never silently switch IDs.
  const [savedFeedbackAttemptId, setSavedFeedbackAttemptId] = React.useState<string | null | undefined>(undefined);
  const savedFeedbackFocusRequested = React.useRef(false);
  const [ratings, setRatings] = React.useState<Record<string, string>>({});
  const [ratingReviewNotice, setRatingReviewNotice] = React.useState<{slug: string; criterionId: string; attempted: string | null} | null>(null);
  const instanceId = React.useId().replace(/:/gu, '');
  const quizHeadingId = readerAnchors ? READER_ANCHORS.quiz : `${instanceId}-quiz`;
  const rubricHeadingId = readerAnchors ? READER_ANCHORS.rubric : `${instanceId}-rubric`;
  const videosHeadingId = readerAnchors ? READER_ANCHORS.videos : `${instanceId}-videos`;
  const rubricOutputId = (id: string) => `${rubricHeadingId}-output-${id}`;
  const rubricCriterionId = (id: string) => `${rubricHeadingId}-criterion-${id}`;
  const activityHeadingClass = 'text-lg font-black text-[var(--text-main)] scroll-mt-28 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--focus-ring)]';

  const refreshQuiz = React.useCallback(() => {
    const active = document.activeElement;
    // Capture the actual focused element before a storage refresh can remove
    // it. A different surviving control must keep its own focus.
    quizFeedbackFocusBeforeRead.current = active instanceof HTMLElement &&
      quizSectionRef.current?.contains(active) && active.closest('[data-quiz-feedback]') ? active : null;
    quizHistoryFocusBeforeRead.current = active instanceof HTMLElement &&
      quizSectionRef.current?.contains(active) && active.closest('[data-quiz-history]')
      ? {node: active, kind: active.closest('[data-quiz-history-attempt]') ? 'attempt' : 'history'} : null;
    const snapshot = getQuizAttempts(topic.slug);
    setQuizAttempts(snapshot.attempts);
    setQuizStorageStatus(snapshot.storageStatus);
  }, [topic.slug, content.quiz.id]);

  const refreshPractical = React.useCallback(() => {
    const active = document.activeElement;
    rubricHistoryFocusBeforeRead.current = active instanceof HTMLElement &&
      rubricSectionRef.current?.contains(active) && active.closest('[data-rubric-history]') ? active : null;
    rubricRecoveryFocusBeforeRead.current = active instanceof HTMLElement &&
      rubricSectionRef.current?.contains(active) && active.closest('[data-rubric-recovery]') ? active : null;
    const snapshot = getPracticalAssessment(topic.slug);
    setPracticalRecord(snapshot.record);
    setRatings(currentRubricRatings(snapshot.record, content));
    setPracticalStorageStatus(snapshot.storageStatus);
    setPracticalRecoveryConflict(Boolean(snapshot.recoveryConflict));
    setRecoveryStoredRecord(snapshot.recoveryStoredRecord);
  }, [topic.slug, content]);

  React.useEffect(() => {
    const reading = quizReadingRef.current;
    if (reading?.querySelector('details[open]') || reading?.contains(document.activeElement)) {
      setReadingQuizSlug(topic.slug);
    }
    setReady(true);
    refreshQuiz();
    refreshPractical();
    return subscribeLearningRecords(() => {
      refreshQuiz();
      refreshPractical();
    });
  }, [topic.slug, refreshQuiz, refreshPractical]);

  React.useEffect(() => {
    if (!ready || !readerAnchors) return;

    // Initial client navigation may scroll without moving focus. Saved feedback
    // can also move a later fragment after hydration. Align only if the reader
    // has not already focused a different control.
    const fragment = window.location.hash.slice(1);
    if (fragment !== READER_ANCHORS.explanation && fragment !== READER_ANCHORS.quiz && fragment !== READER_ANCHORS.rubric && fragment !== READER_ANCHORS.checklist) return;
    const frame = window.requestAnimationFrame(() => {
      if (window.location.hash !== `#${fragment}`) return;
      const target = document.getElementById(fragment);
      const active = document.activeElement;
      if (!target || (active !== document.body && active !== target && active?.id !== 'main-content')) return;
      target.focus({ preventScroll: true });
      target.scrollIntoView({ behavior: 'instant', block: 'start', inline: 'nearest' });
    });
    return () => window.cancelAnimationFrame(frame);
  }, [ready, readerAnchors]);

  React.useEffect(() => {
    setAnswers({});
    setPreSubmitQuestion(null);
    quizReviewReturn.current = null;
    submittedAnswers.current = false;
    submittedScope.current = null;
    setSubmittedAttemptId(null);
    setShowSavedFeedback(true);
    setSavedFeedbackAttemptId(undefined);
    savedFeedbackFocusRequested.current = false;
    setSubmittedRecordMissing(false);
    setHistoryChangeNotice(null);
    quizHistoryFocusBeforeRead.current = null;
  }, [topic.slug, content.quiz.id, content.quiz.version]);

  const quizPolicyEnabled = isLearningPolicyEnabled(content.reviewState, content.quiz.scoringPolicy.approval, [
    { area: 'lesson', evidence: content.reviewEvidence },
    { area: 'question', evidence: content.quiz.reviewEvidence },
    ...content.quiz.questions.map((question) => ({ area: 'question' as const, evidence: question.reviewEvidence })),
  ]);
  const rubricPolicyEnabled = isLearningPolicyEnabled(content.reviewState, content.practicalAssessment.scale.approval, [
    { area: 'lesson', evidence: content.reviewEvidence },
    { area: 'rubric', evidence: content.practicalAssessment.reviewEvidence },
    ...content.practicalAssessment.criteria.map((criterion) => ({ area: 'rubric' as const, evidence: criterion.reviewEvidence })),
  ]);

  function submitQuiz(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!ready || readingQuiz || submittedAnswers.current || content.quiz.questions.length === 0) return;
    submittedAnswers.current = true;
    submittedScope.current = quizScope;
    setSubmittedRecordMissing(false);
    setPreSubmitQuestion(null);
    quizReviewReturn.current = null;
    const attemptAnswers = content.quiz.questions.map((question) => {
      const selectedOptionId = answers[question.id] ?? null;
      const correctness = selectedOptionId === null
        ? 'unanswered'
        : selectedOptionId === question.correctOptionId ? 'correct' : 'incorrect';
      return { questionId: question.id, questionVersion: question.version, selectedOptionId, correctness } as const;
    });
    const correctCount = attemptAnswers.filter((answer) => answer.correctness === 'correct').length;
    const incorrectCount = attemptAnswers.filter((answer) => answer.correctness === 'incorrect').length;
    const unansweredCount = attemptAnswers.filter((answer) => answer.correctness === 'unanswered').length;
    const attempt: QuizAttemptRecord = {
      attemptId: newAttemptId(),
      topicSlug: topic.slug,
      quizId: content.quiz.id,
      quizVersion: content.quiz.version,
      policyId: content.quiz.scoringPolicy.id,
      policyVersion: content.quiz.scoringPolicy.version,
      answers: attemptAnswers,
      correctCount,
      incorrectCount,
      unansweredCount,
      score: correctCount,
      maxScore: content.quiz.questions.length,
      submittedAt: new Date().toISOString(),
      selfCheck: true,
      previewOnly: !quizPolicyEnabled,
    };
    const snapshot = saveQuizAttempt(attempt);
    setQuizAttempts(snapshot.attempts);
    setQuizStorageStatus(snapshot.storageStatus);
    setSubmittedAttemptId(attempt.attemptId);
  }

  function updateRating(criterionId: string, ratingId: string | null) {
    if (!ready) return;
    // Read the current local record at the point of the explicit edit. A
    // rendered view can be stale when another tab's notification was missed.
    // Apply just this criterion's change, preserving the others and their
    // timestamps. This is not a cross-tab transaction or conflict lock.
    const latestSnapshot = getPracticalAssessment(topic.slug);
    const latestRecord = latestSnapshot.record;
    const previousRatings = currentRubricRatings(latestRecord, content);
    const selectedRecord = (record: PracticalAssessmentRecord | null) => record?.ratings.find(
      rating => rating.criterionId === criterionId && matchesRubricRating(record, rating, content.practicalAssessment));
    const reviewed = selectedRecord(practicalRecord);
    const latest = selectedRecord(latestRecord);
    // A different criterion can still merge. If this exact criterion changed
    // since the rendered review, do not apply a stale selection or clearing.
    // A failed-storage recovery still uses its existing pending merge path.
    if (practicalStorageStatus === 'available' && latestSnapshot.storageStatus === 'available' &&
        !latestSnapshot.recoveryConflict &&
        (reviewed?.ratingId !== latest?.ratingId || reviewed?.ratedAt !== latest?.ratedAt)) {
      setPracticalRecord(latestRecord);
      setRatings(previousRatings);
      setPracticalStorageStatus(latestSnapshot.storageStatus);
      setPracticalRecoveryConflict(false);
      setRecoveryStoredRecord(undefined);
      setRatingReviewNotice({slug: topic.slug, criterionId, attempted: ratingId});
      return;
    }
    setRatingReviewNotice(previous => previous?.slug === topic.slug && previous.criterionId === criterionId ? null : previous);
    const nextRatings = { ...previousRatings };
    if (ratingId) nextRatings[criterionId] = ratingId;
    else delete nextRatings[criterionId];
    const assessment = content.practicalAssessment;
    const criteria = assessment.criteria.map((criterion) => ({ criterionId: criterion.id, criterionVersion: criterion.version }));
    const versionById = new Map(criteria.map((criterion) => [criterion.criterionId, criterion.criterionVersion]));
    const now = new Date().toISOString();
    const versionedRatings = Object.entries(nextRatings).flatMap(([id, selected]) => {
      const criterionVersion = versionById.get(id);
      if (criterionVersion === undefined) return [];
      const previous = latestRecord?.ratings.find((item) => item.criterionId === id
        && item.criterionVersion === criterionVersion && item.scaleId === assessment.scale.id
        && item.scaleVersion === assessment.scale.version && previousRatings[id] === selected);
      return [{
        criterionId: id,
        criterionVersion,
        scaleId: assessment.scale.id,
        scaleVersion: assessment.scale.version,
        ratingId: selected,
        ratedAt: previous?.ratedAt ?? now,
      }];
    });
    const record: PracticalAssessmentRecord = {
      topicSlug: topic.slug,
      assessmentId: assessment.id,
      assessmentVersion: assessment.version,
      scaleId: assessment.scale.id,
      scaleVersion: assessment.scale.version,
      criteria,
      ratings: versionedRatings,
      history: latestRecord?.history ?? [],
      updatedAt: now,
      selfAssessment: true,
      previewOnly: !rubricPolicyEnabled,
    };
    const snapshot = savePracticalAssessment(record);
    setRatings(nextRatings);
    setPracticalRecord(snapshot.record);
    setPracticalStorageStatus(snapshot.storageStatus);
    setPracticalRecoveryConflict(Boolean(snapshot.recoveryConflict));
    setRecoveryStoredRecord(snapshot.recoveryStoredRecord);
  }

  const attemptEdition = (attempt: QuizAttemptRecord) => compareQuizAttemptEdition(attempt, content.quiz);
  const currentAttempts = quizAttempts.filter(attempt => attemptEdition(attempt) === 'current');
  const hasNonmatchingAttempts = currentAttempts.length !== quizAttempts.length;
  const latestAttempt = currentAttempts[currentAttempts.length - 1];
  const submittedAttempt = currentAttempts.find((attempt) => attempt.attemptId === submittedAttemptId);
  const savedFeedbackAttempt = savedFeedbackAttemptId === undefined ? latestAttempt
    : currentAttempts.find(attempt => attempt.attemptId === savedFeedbackAttemptId);
  const reviewingSavedFeedback = !submittedAttemptId && showSavedFeedback && Object.keys(answers).length === 0;
  const displayedAttempt = submittedAttemptId ? submittedAttempt
    : (reviewingSavedFeedback ? savedFeedbackAttempt : undefined);
  const submittedRecordDisappeared = Boolean(submittedScope.current === quizScope && submittedAttemptId && !submittedAttempt && quizStorageStatus === 'available');
  const savedRecordDisappeared = Boolean(reviewingSavedFeedback && savedFeedbackAttemptId && !savedFeedbackAttempt && quizStorageStatus === 'available');

  React.useLayoutEffect(() => {
    if (!ready || savedFeedbackAttemptId !== undefined) return;
    // A failed read with no available session result is not an empty history.
    if (quizStorageStatus !== 'available' && !latestAttempt) return;
    setSavedFeedbackAttemptId(latestAttempt?.attemptId ?? null);
  }, [ready, savedFeedbackAttemptId, quizStorageStatus, latestAttempt?.attemptId]);

  React.useLayoutEffect(() => {
    if (!savedFeedbackFocusRequested.current || !reviewingSavedFeedback || !displayedAttempt) return;
    savedFeedbackFocusRequested.current = false;
    const result = quizResultRef.current;
    result?.focus({preventScroll:true});
    result?.scrollIntoView({block:'nearest',behavior:'instant'});
  }, [reviewingSavedFeedback, displayedAttempt?.attemptId]);
  React.useLayoutEffect(() => {
    const prior = quizFeedbackFocusBeforeRead.current;
    quizFeedbackFocusBeforeRead.current = null;
    const notice = missingAttemptNoticeRef.current;
    if ((!submittedRecordDisappeared && !savedRecordDisappeared) || !prior || prior.isConnected || !notice ||
        document.activeElement !== document.body) return;
    notice.focus({ preventScroll: true });
    notice.scrollIntoView({ block: 'center', behavior: 'instant' });
  }, [quizAttempts, quizStorageStatus, submittedRecordDisappeared, savedRecordDisappeared]);

  React.useLayoutEffect(() => {
    const previous = quizHistoryFocusBeforeRead.current;
    quizHistoryFocusBeforeRead.current = null;
    // A successful read can remove a history disclosure the learner is
    // reviewing. Only move focus if that actual control disappeared; a
    // surviving row or another focused control must keep its own position.
    if (!previous || previous.node.isConnected || quizStorageStatus !== 'available' ||
        document.activeElement !== document.body) return;
    setHistoryChangeNotice({kind: previous.kind});
  }, [quizAttempts, quizStorageStatus]);

  React.useLayoutEffect(() => {
    if (!historyChangeNotice || document.activeElement !== document.body) return;
    const notice = historyChangeNoticeRef.current;
    notice?.focus({preventScroll: true});
    notice?.scrollIntoView({block: 'center', behavior: 'instant'});
  }, [historyChangeNotice]);

  React.useEffect(() => {
    // A successful read can reveal an external removal/replacement. Do not
    // recreate the missing attempt or use another attempt as its feedback.
    // Keep the selected answers, but another submission must be explicit.
    if (!submittedRecordDisappeared) return;
    submittedAnswers.current = false;
    setSubmittedAttemptId(null);
    setShowSavedFeedback(false);
    setSubmittedRecordMissing(true);
    setPreSubmitQuestion(null);
    quizReviewReturn.current = null;
  }, [submittedRecordDisappeared]);
  const answersToReview = displayedAttempt ? content.quiz.questions.flatMap((question, index) => {
    const answer = displayedAttempt.answers.find(item => item.questionId === question.id && item.questionVersion === question.version);
    return answer && answer.correctness !== 'correct' ? [{ index, correctness: answer.correctness }] : [];
  }) : [];
  const quizQuestionId = (index: number) => `${instanceId}-quiz-question-${index + 1}`;
  const quizResultId = `${instanceId}-quiz-result`;
  const unansweredNumbers = content.quiz.questions.flatMap((question, index) => answers[question.id] ? [] : [index + 1]);
  const responseCount = content.quiz.questions.length - unansweredNumbers.length;
  const firstUnansweredNumber = unansweredNumbers[0];

  function focusQuizAnswer(question: HTMLElement | null | undefined) {
    const input = question?.querySelector<HTMLInputElement>('input[type="radio"]');
    if (!question || !input) return;
    input.focus({ preventScroll: true });
    question.scrollIntoView({ block: 'start', behavior: 'instant' });
    // At large text sizes a long legend or sticky header can leave the
    // focused radio off-screen even when the fieldset itself is visible.
    // Preserve the question-first view when it fits; otherwise reveal
    // the actual answer after any draft/feedback layout has settled.
    requestAnimationFrame(() => {
      if (!input.isConnected || document.activeElement !== input) return;
      const rect = input.getBoundingClientRect();
      const hit = document.elementFromPoint(rect.x + rect.width / 2, rect.y + rect.height / 2);
      if (rect.top < 0 || rect.bottom > window.innerHeight || hit !== input) {
        input.scrollIntoView({ block: 'center', behavior: 'instant' });
      }
    });
  }


  function beginQuizEdit(questionIndex: number) {
    // Editing a displayed result starts an unsent draft. The old result
    // and its review shortcut disappear; provide the matching draft return
    // on the edited question without saving or replacing any past attempt.
    if (displayedAttempt) setPreSubmitQuestion(questionIndex + 1);
    quizReviewReturn.current = null;
    submittedAnswers.current = false;
    setSubmittedAttemptId(null);
    setShowSavedFeedback(false);
  }

  React.useEffect(() => {
    // Only a submission in this view moves focus. Restoring a saved attempt
    // must not interrupt a learner who opened another part of the lesson.
    if (!submittedAttemptId || displayedAttempt?.attemptId !== submittedAttemptId) return;
    const result = quizResultRef.current;
    result?.focus({ preventScroll: true });
    result?.scrollIntoView({ block: 'nearest', behavior: 'instant' });
  }, [submittedAttemptId, displayedAttempt?.attemptId]);

  const retiredRatings = oldRubricRatings(practicalRecord, content);
  React.useLayoutEffect(() => {
    const prior = rubricHistoryFocusBeforeRead.current;
    rubricHistoryFocusBeforeRead.current = null;
    // Reading failed or the disclosure survived: do not claim its history
    // disappeared. Respect any other control that has since gained focus.
    if (!prior || prior.isConnected || practicalStorageStatus !== 'available' ||
        retiredRatings.length > 0 || document.activeElement !== document.body) return;
    setRubricHistoryChanged(true);
  }, [practicalRecord, practicalStorageStatus, retiredRatings.length]);

  React.useLayoutEffect(() => {
    if (!rubricHistoryChanged || document.activeElement !== document.body) return;
    const notice = rubricHistoryNoticeRef.current;
    notice?.focus({ preventScroll: true });
    notice?.scrollIntoView({ block: 'center', behavior: 'instant' });
  }, [rubricHistoryChanged]);
  React.useLayoutEffect(() => {
    const prior = rubricRecoveryFocusBeforeRead.current;
    rubricRecoveryFocusBeforeRead.current = null;
    // A closed comparison may still have an unsaved write. Use the current
    // storage status, not the mere disappearance of the disclosure.
    if (!prior || prior.isConnected || practicalRecoveryConflict ||
        (practicalStorageStatus !== 'available' && practicalStorageStatus !== 'write-error') ||
        document.activeElement !== document.body) return;
    setRubricRecoveryChanged(true);
  }, [practicalRecord, practicalStorageStatus, practicalRecoveryConflict]);

  React.useLayoutEffect(() => {
    if (!rubricRecoveryChanged || document.activeElement !== document.body) return;
    const status = rubricStorageStatusRef.current;
    status?.focus({ preventScroll: true });
    status?.scrollIntoView({ block: 'center', behavior: 'instant' });
  }, [rubricRecoveryChanged]);

  const rubricWorksheet = readerAnchors ? rubricEvidenceWorksheet(topic, content) : null;
  const rubricPrint = readerAnchors ? rubricPrintSheet(topic, content) : null;
  const rubricJump = 'no-print inline-flex min-h-[44px] min-w-0 items-center rounded-lg px-2 text-sm font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)] [overflow-wrap:anywhere]';

  return (
    <section
      className="learning-activities space-y-6 rounded-3xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3 shadow-sm sm:p-7"
      data-topic-slug={content.topicSlug}
      data-offline-content-version={content.contentVersion}
      aria-labelledby={`${instanceId}-learning-title`}
    >
      <header className="space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full border border-amber-300 bg-amber-50 px-3 py-1 text-xs font-bold text-amber-900 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200">
            {content.reviewState === 'approved' ? 'محتوى تمت مراجعته' : content.reviewState === 'review-ready' ? 'محتوى بانتظار المراجعة' : 'مسودة تعليمية'}
          </span>
          {(!quizPolicyEnabled || !rubricPolicyEnabled) && (
            <span className="rounded-full border border-amber-300 bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-900 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200">
              {content.quiz.scoringPolicy.approval.state === 'approved' && content.practicalAssessment.scale.approval.state === 'approved'
                ? 'معاينة فحص ذاتي — لا تمثل إتقانًا'
                : 'معاينة مقترحة — لا تمثل إتقانًا'}
            </span>
          )}
        </div>
        <h2 id={`${instanceId}-learning-title`} className="text-xl font-black text-[var(--text-main)]">محتوى تعلّمي وتقييم ذاتي</h2>
        <p className="text-sm leading-7 text-[var(--text-muted)]" dir="auto">
          نتائج هذا الفحص مراجعة ذاتية لإجاباتك وفق سياسة التصحيح المعتمدة، والتقييم الذاتي هو تقدير المتعلم الخاص وفق سلم التقييم المعتمد وليس تحققاً مستقلاً. لا تتحقق الواجهة من صحة مشروعك أو من إتقانه، ولا يُستنتج الإكمال أو الإتقان من الزيارات أو التمرير أو إجابات الاختبارات أو اختيارات قوائم التحقق.
        </p>
      </header>

      {content.objectives.length > 0 && <section aria-labelledby={`${instanceId}-objectives`} className="space-y-2">
        <h3 id={`${instanceId}-objectives`} className="font-black text-[var(--text-main)]">أهداف التعلّم</h3>
        <ul className="list-disc space-y-1.5 pe-6 text-sm leading-7 text-[var(--text-muted)]">
          {content.objectives.map((objective) => <li key={objective.id} dir="auto">{objective.text}</li>)}
        </ul>
      </section>}

      {content.sections.length > 0 && <div className="space-y-4">
        {content.sections.map((section) => <section key={section.id} className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card)] p-4 sm:p-5">
          <h3 className="font-black text-[var(--text-main)]" dir="auto">{section.heading}</h3>
          <p className="mt-2 whitespace-pre-line text-sm leading-7 text-[var(--text-muted)]" dir="auto">{section.body}</p>
        </section>)}
      </div>}

      {content.practicalSteps.length > 0 && <section aria-labelledby={`${instanceId}-steps`} className="space-y-3">
        <h3 id={`${instanceId}-steps`} className="font-black text-[var(--text-main)]">خطوات التطبيق ومخرجاتها</h3>
        <ol className="space-y-3">
          {content.practicalSteps.map((step, index) => <li key={step.id} className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card)] p-4">
            <p className="text-sm font-semibold leading-7 text-[var(--text-main)]" dir="auto">{index + 1}. {step.instruction}</p>
            <p className="mt-2 text-sm leading-7 text-[var(--text-muted)]" dir="auto"><strong className="text-[var(--text-main)]">المخرج المتوقع: </strong>{step.expectedOutput}</p>
          </li>)}
        </ol>
      </section>}

      {content.workedExamples.length > 0 && <section aria-labelledby={`${instanceId}-examples`} className="space-y-3">
        <h3 id={`${instanceId}-examples`} className="font-black text-[var(--text-main)]">أمثلة محلولة</h3>
        {content.workedExamples.map((example) => <article key={example.id} className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card)] p-4">
          <h4 className="font-bold text-[var(--text-main)]" dir="auto">{example.title}{example.caseStudy === 'borrowhub-optional' ? ' — مثال اختياري' : ''}</h4>
          <p className="mt-2 text-sm leading-7 text-[var(--text-muted)]" dir="auto">{example.context}</p>
          <p className="mt-2 text-sm leading-7 text-[var(--text-muted)]" dir="auto">{example.result}</p>
        </article>)}
      </section>}

      <section aria-labelledby={videosHeadingId} className="space-y-3">
        <h3 id={videosHeadingId} tabIndex={readerAnchors ? -1 : undefined} className={activityHeadingClass}>موارد فيديو خارجية</h3>
        {readerAnchors && <nav aria-label="بدائل الفيديو في هذا الدرس" className="no-print min-w-0 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3">
          <p className="text-sm leading-6 text-[var(--text-muted)]">الفيديو اختياري. بتقدر تكمل نص الدرس أو تراجع فهمك من هون، بدون فتح مصدر خارجي.</p>
          <div className="mt-1 flex flex-wrap gap-x-2">
            <a href={`#${READER_ANCHORS.explanation}`} className="inline-flex min-h-[44px] items-center rounded-lg px-2 text-sm font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">ارجع للشرح المكتوب</a>
            {content.quiz.questions.length > 0 && <a href={`#${quizHeadingId}`} className="inline-flex min-h-[44px] items-center rounded-lg px-2 text-sm font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">انتقل للفحص الذاتي</a>}
            {content.candidateVideos.length > 0 && <a href={`#${READER_ANCHORS.contents}`} className="inline-flex min-h-[44px] items-center rounded-lg px-2 text-sm font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">ارجع لفهرس الدرس</a>}
          </div>
        </nav>}
        {!readerAnchors && onOpenFullLesson && content.candidateVideos.length > 0 && (
          <div className="no-print rounded-xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3">
            <p id={`${instanceId}-video-preview-text`} className="text-sm leading-6 text-[var(--text-muted)]">الفيديو اختياري. الرابط بيفتح الشرح المكتوب في صفحة الدرس، مش موقع الفيديو.</p>
            <Link href={`/learn/${encodeURIComponent(topic.slug)}#${READER_ANCHORS.explanation}`} prefetch={false} onNavigate={onOpenFullLesson}
              aria-describedby={`${instanceId}-video-preview-text`}
              className="inline-flex min-h-[44px] items-center rounded-lg px-2 text-sm font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">
              تابع للشرح المكتوب بدل الفيديو
            </Link>
          </div>
        )}
        {content.candidateVideos.length > 0 ? <>
          <p className="text-xs leading-6 text-[var(--text-muted)]">مصادر الفيديو الخارجية تتطلب اتصالاً بالإنترنت ولا تتوفر دون اتصال.</p>
          {content.candidateVideos.map((video) => <ExternalVideoResource
            key={video.id}
            resource={video}
            topicTitle={topic.title}
            topicSlug={content.topicSlug}
            contentVersion={content.contentVersion}
          />)}
        </> : <ExternalVideoResource topicTitle={topic.title} />}
      </section>

      <section ref={quizSectionRef} aria-labelledby={quizHeadingId} className="space-y-4 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card)] p-4 sm:p-5">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h3 id={quizHeadingId} tabIndex={readerAnchors ? -1 : undefined} className={activityHeadingClass}>{content.quiz.title}</h3>
            <span className="rounded-full border border-[var(--border-color)] px-2.5 py-1 text-xs font-semibold text-[var(--text-muted)]">فحص ذاتي</span>
          </div>
          <p className="mt-2 text-sm leading-7 text-[var(--text-muted)]" dir="auto">{content.quiz.instructions}</p>
          <p className="mt-2 text-xs leading-6 text-[var(--text-muted)]" dir="auto">{content.quiz.scoringPolicy.summary}</p>
        </div>
        {ready && content.quiz.questions.length > 0 && <div className="no-print flex flex-wrap items-center gap-x-3 gap-y-2">
          <button type="button" aria-pressed={readingQuiz} aria-describedby={`${instanceId}-quiz-mode-help`}
            onClick={() => setReadingQuizSlug(readingQuiz ? null : topic.slug)}
            className="min-h-[44px] rounded-lg border border-[var(--border-color)] px-3 text-sm font-bold text-[var(--primary)] aria-pressed:border-[var(--primary)] aria-pressed:bg-[var(--bg-card-subtle)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">
            مراجعة بدون تسجيل نتيجة
          </button>
          <p id={`${instanceId}-quiz-mode-help`} className="text-xs leading-6 text-[var(--text-muted)]">
            {readingQuiz
              ? submittedAttemptId ? 'اضغط مرة ثانية للرجوع للفحص ونتيجتك. المراجعة ما بتسجّل محاولة جديدة.' : 'اضغط مرة ثانية للرجوع للفحص وإجاباتك غير المرسلة.'
              : 'افتح شرح الأسئلة من غير إرسال إجاباتك.'}
          </p>
        </div>}
        {(submittedRecordMissing || submittedRecordDisappeared || savedRecordDisappeared) && <p ref={missingAttemptNoticeRef} tabIndex={-1} role="status" className="no-print scroll-mt-28 rounded-lg border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 text-sm leading-7 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">
          {savedRecordDisappeared
            ? 'المحاولة المحفوظة اللي كنت تراجعها لم تعد موجودة في السجل المقروء لهذا الفحص. ما استبدلناها بمحاولة ثانية ولا غيّرنا إجاباتك. إذا في محاولة مطابقة أخرى، اختَر عرضها صراحة من آخر نتيجة محفوظة.'
            : 'نتيجة محاولتك الأخيرة لم تعد موجودة في السجل المقروء لهذا الفحص. اختيارات الجلسة ما زالت متاحة، ولم نعد إرسالها. إذا بدك تصحّحها، اضغط إرسال الإجابات لتسجيل محاولة جديدة؛ النتائج الأخرى في السجل ليست نتيجة هذه المحاولة.'}
        </p>}
        {content.quiz.questions.length === 0 ? <p className="text-sm text-[var(--text-muted)]">لا توجد أسئلة متاحة لهذا الموضوع حاليًا.</p> : readingQuiz ? (
          <div ref={quizReadingRef} className="space-y-3">
            <p className="no-print text-sm leading-7 text-[var(--text-muted)]"><strong>وضع المراجعة:</strong> فكّر في إجابتك، وبعدين افتح تفسير السؤال. هذا الوضع لا يسجّل محاولة أو نتيجة.</p>
            {content.quiz.questions.map((question, index) => (
              <section id={quizQuestionId(index)} tabIndex={-1} key={question.id} className="scroll-mt-28 space-y-2 rounded-xl border border-[var(--border-color)] p-4 focus-visible:outline-2 focus-visible:outline-offset-2">
                <h4 className="text-sm font-bold leading-7" dir="auto">{index + 1}. {question.prompt}</h4>
                <ul className="list-disc space-y-1 ps-5 text-sm leading-6 text-[var(--text-muted)]">
                  {question.options.map(option => <li key={option.id} dir="auto">{option.text}</li>)}
                </ul>
                <details className="no-print" suppressHydrationWarning>
                  <summary className="min-h-[44px] cursor-pointer rounded-md py-2 text-sm font-bold text-[var(--primary)] focus-visible:outline-2 focus-visible:outline-offset-2">اقرأ تفسير السؤال {index + 1}</summary>
                  <p className="text-sm leading-7" dir="auto">{question.explanation}</p>
                </details>
              </section>
            ))}
          </div>
        ) : <form onSubmit={submitQuiz} className="space-y-4">
          {content.quiz.questions.map((question, questionIndex) => {
            const feedback = displayedAttempt?.answers.find((answer) => answer.questionId === question.id && answer.questionVersion === question.version);
            const recordedOption = feedback?.selectedOptionId
              ? question.options.find(option => option.id === feedback.selectedOptionId)
              : undefined;
            return <fieldset id={quizQuestionId(questionIndex)} tabIndex={-1} key={`${question.id}-${question.version}`} className="scroll-mt-28 space-y-3 rounded-xl border border-[var(--border-color)] p-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]" disabled={!ready}>
              <legend className="max-w-full px-1 text-sm font-bold leading-7 text-[var(--text-main)]" dir="auto">{questionIndex + 1}. {question.prompt}</legend>
              <div className="space-y-2">
                {question.options.map((option) => {
                  const inputId = `${instanceId}-${question.id}-${option.id}`;
                  return <label key={option.id} htmlFor={inputId} className="flex min-h-[44px] items-start gap-3 rounded-lg px-2 py-2 text-sm leading-6 text-[var(--text-muted)] hover:bg-[var(--bg-card-subtle)]" dir="auto">
                    <input
                      id={inputId}
                      type="radio"
                      name={`${instanceId}-${question.id}`}
                      value={option.id}
                      checked={answers[question.id] === option.id}
                      onChange={() => {
                        setAnswers((current) => ({ ...current, [question.id]: option.id }));
                        beginQuizEdit(questionIndex);
                      }}
                      className="mt-1 h-4 w-4 shrink-0 accent-[var(--brand-primary)] focus-visible:outline-2 focus-visible:outline-offset-2"
                    />
                    <span>{option.text}</span>
                  </label>;
                })}
              </div>
              {answers[question.id] && (
                <button
                  type="button"
                  aria-label={`مسح إجابة السؤال ${questionIndex + 1}`}
                  className="min-h-[44px] rounded-lg border border-[var(--border-color)] px-3 text-xs font-bold text-[var(--primary)] hover:bg-[var(--bg-card-subtle)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]"
                  onClick={(event) => {
                    // The button disappears when this answer is removed. Keep
                    // keyboard position on the question, not on the page body.
                    const field = event.currentTarget.closest('fieldset');
                    (field?.querySelector<HTMLInputElement>('input:checked') ?? field?.querySelector<HTMLInputElement>('input[type="radio"]'))?.focus();
                    setAnswers((current) => {
                      const updated = { ...current };
                      delete updated[question.id];
                      return updated;
                    });
                    beginQuizEdit(questionIndex);
                  }}
                >مسح إجابة هذا السؤال</button>
              )}
              {!displayedAttempt && preSubmitQuestion === questionIndex + 1 && (
                <button type="button" onClick={() => {
                  const progress = quizProgressRef.current;
                  progress?.focus({ preventScroll: true });
                  progress?.scrollIntoView({ block: 'center', behavior: 'instant' });
                  setPreSubmitQuestion(null);
                }} className="no-print min-h-[44px] rounded-lg border border-[var(--border-color)] px-3 text-sm font-bold text-[var(--primary)] underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">
                  ارجع لملخّص الإجابات قبل الإرسال
                </button>
              )}
              {feedback && <div data-quiz-feedback className="no-print rounded-lg border border-[var(--border-color)] bg-[var(--bg-surface)] p-3 text-sm leading-7">
                <div role="status" aria-live="polite">
                  <p className="font-bold text-[var(--text-main)]">{feedback.correctness === 'correct' ? 'إجابة صحيحة في هذا الفحص الذاتي' : feedback.correctness === 'incorrect' ? 'الإجابة تحتاج إلى مراجعة' : 'لم تُجب عن هذا السؤال'}</p>
                  {feedback.selectedOptionId !== null && <p className="mt-1 text-[var(--text-muted)] [overflow-wrap:anywhere]">
                    {recordedOption ? <>إجابتك في المحاولة المعروضة: <bdi dir="auto">{recordedOption.text}</bdi></>
                      : 'في إجابة مسجّلة، بس نص خيارها مش متاح في هذا الفحص.'}
                  </p>}
                  <p className="mt-1 text-[var(--text-muted)]" dir="auto">{question.explanation}</p>
                </div>
                {feedback.correctness !== 'correct' && (
                  <button type="button" onClick={() => {
                    const entry = quizReviewReturn.current;
                    const sameReview = entry?.index === questionIndex && entry.attemptId === displayedAttempt?.attemptId
                      && entry.button.isConnected;
                    const destination = sameReview ? entry.button : quizResultRef.current;
                    quizReviewReturn.current = null;
                    destination?.focus({ preventScroll: true });
                    destination?.scrollIntoView({ block: 'center', behavior: 'instant' });
                  }} className="mt-2 min-h-[44px] rounded-lg border border-[var(--border-color)] px-3 text-sm font-bold text-[var(--primary)] underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">
                    ارجع لملخّص نتيجة الفحص
                  </button>
                )}
              </div>}
            </fieldset>;
          })}
          <p ref={quizProgressRef} tabIndex={-1} aria-live="polite" className="no-print rounded-sm text-sm leading-6 text-[var(--text-muted)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]" id={`${instanceId}-quiz-progress`}>
            اخترت إجابة لـ {responseCount} من {content.quiz.questions.length}. الأسئلة المتروكة تُسجّل بلا إجابة.
            {!displayedAttempt && unansweredNumbers.length > 0 && <span className="block font-bold text-[var(--text-main)]">
              {responseCount === 0
                ? 'كل الأسئلة لسه بلا إجابة.'
                : <>بلا إجابة قبل الإرسال: {unansweredNumbers.map((number, index) => <React.Fragment key={number}>
                    {index > 0 && '، '}<bdi dir="ltr">{number}</bdi>
                  </React.Fragment>)}.</>}
            </span>}
          </p>
          <div className="no-print flex flex-wrap items-center gap-3">
            <button type="submit" aria-describedby={submittedAttemptId ? `${instanceId}-quiz-submitted-help` : `${instanceId}-quiz-progress`} disabled={!ready || Boolean(submittedAttemptId)} className="min-h-[44px] rounded-xl bg-[var(--action-bg)] px-5 py-2 font-bold text-[var(--action-text)] transition-colors hover:bg-[var(--action-bg-hover)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)] disabled:cursor-not-allowed disabled:opacity-50">
              {submittedAttemptId ? 'تم تصحيح الإجابات' : 'إرسال الإجابات'}
            </button>
            {submittedAttemptId && <p className="basis-full text-xs leading-6 text-[var(--text-muted)]" id={`${instanceId}-quiz-submitted-help`}>
              هاي الإجابات اتصحّحت. عدّل إجابة أو اختر «إعادة المحاولة» لإرسال محاولة جديدة.
            </p>}
            {ready && firstUnansweredNumber !== undefined && !displayedAttempt && (
              <button type="button" onClick={() => {
                const question = document.getElementById(quizQuestionId(firstUnansweredNumber - 1));
                setPreSubmitQuestion(firstUnansweredNumber);
                focusQuizAnswer(question);
              }} className="min-h-[44px] rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] px-3 text-sm font-bold text-[var(--primary)] underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">
                {responseCount === 0 ? 'ابدأ من السؤال الأول' : `انتقل للسؤال ${firstUnansweredNumber} بلا إجابة`}
              </button>
            )}
            {(displayedAttempt || submittedAttemptId) && <>
              <button type="button" aria-describedby={`${instanceId}-retry-help`} onClick={(event) => {
                const firstQuestion = event.currentTarget.form?.querySelector('fieldset');
                focusQuizAnswer(firstQuestion);
                setAnswers({});
                setPreSubmitQuestion(null);
                quizReviewReturn.current = null;
                submittedAnswers.current = false;
                setSubmittedAttemptId(null);
                setShowSavedFeedback(false);
              }} className="min-h-[44px] rounded-xl border border-[var(--border-color)] px-4 py-2 text-sm font-semibold text-[var(--text-main)] hover:bg-[var(--bg-card-subtle)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">
                إعادة المحاولة
              </button>
              <p id={`${instanceId}-retry-help`} className="basis-full text-xs leading-6 text-[var(--text-muted)]">بترجع لأول سؤال بإجابات فارغة. المحاولات السابقة بتضل في السجل.</p>
            </>}
          </div>
        </form>}

        {!readingQuiz && displayedAttempt && <div data-quiz-feedback className="no-print rounded-xl border border-amber-300 bg-amber-50 p-4 dark:border-amber-800 dark:bg-amber-950/40">
          <div ref={quizResultRef} role="status" aria-labelledby={`${quizResultId}-title`} aria-describedby={`${quizResultId}-counts`} tabIndex={-1} className="scroll-mt-28 rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--focus-ring)]">
            <p id={`${quizResultId}-title`} className="font-black text-amber-950 dark:text-amber-100">{displayedAttempt.previewOnly ? (content.quiz.scoringPolicy.approval.state === 'approved' ? 'نتيجة معاينة فحص ذاتي' : 'نتيجة معاينة مقترحة') : 'نتيجة الفحص الذاتي'}: {displayedAttempt.score} / {displayedAttempt.maxScore}</p>
            <p id={`${quizResultId}-counts`} className="mt-1 text-sm leading-6 text-amber-900 dark:text-amber-200">صحيح: {displayedAttempt.correctCount} · غير صحيح: {displayedAttempt.incorrectCount} · بلا إجابة: {displayedAttempt.unansweredCount}. هذه النتيجة لا تثبت صحة التطبيق أو إتقان المشروع.</p>
            {displayedAttempt.attemptId !== submittedAttemptId && <p className="mt-1 text-sm leading-6 text-amber-900 dark:text-amber-200">هاي نتيجة محاولة سابقة. خيارات الإجابة فوق فاضية للمحاولة الجديدة؛ راجع الإجابات المسجّلة تحت كل سؤال.</p>}
          </div>
          {answersToReview.length > 0 && (
            <ul aria-label="الأسئلة اللي تحتاج مراجعة" className="mt-3 flex flex-wrap gap-2">
              {answersToReview.map(({ index, correctness }) => (
                <li key={index} className="max-w-full rounded-lg border border-[var(--border-color)] bg-[var(--bg-surface)] p-1">
                  <button type="button" aria-describedby={`${quizResultId}-review-${index}`} onClick={(event) => {
                    quizReviewReturn.current = { index, attemptId: displayedAttempt.attemptId, button: event.currentTarget };
                    const question = document.getElementById(quizQuestionId(index));
                    question?.focus({ preventScroll: true });
                    question?.scrollIntoView({ block: 'start', behavior: 'instant' });
                  }} className="min-h-[44px] rounded-lg px-2 text-sm font-bold text-[var(--primary)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">
                    راجع السؤال {index + 1}
                  </button>
                  <p id={`${quizResultId}-review-${index}`} className="px-2 pb-1 text-xs leading-6 text-[var(--text-muted)]">
                    {correctness === 'unanswered' ? 'بلا إجابة' : 'إجابة تحتاج مراجعة'}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </div>}

        {latestAttempt && <div className="no-print border-t border-[var(--border-color)] pt-3">
          <p className="text-sm font-bold text-[var(--text-main)]">
            {quizStorageStatus === 'available' ? 'آخر نتيجة محفوظة في هذا المتصفح:' : 'آخر نتيجة في هذه الجلسة، وقد لا تبقى بعد إعادة التحميل:'}
            {' '}{latestAttempt.score} / {latestAttempt.maxScore}
          </p>
          <p className="mt-1 text-xs text-[var(--text-muted)]">نسخة الاختبار {latestAttempt.quizVersion} · {formatTimestamp(latestAttempt.submittedAt)}{latestAttempt.previewOnly ? ' · معاينة' : ''}</p>
          {!readingQuiz && reviewingSavedFeedback && quizStorageStatus === 'available' && savedFeedbackAttemptId !== undefined && latestAttempt.attemptId !== savedFeedbackAttemptId && <>
            <p id={`${instanceId}-saved-result-change`} className="mt-1 text-xs leading-6 text-[var(--text-muted)]">{displayedAttempt ? 'المحاولة المعروضة أعلاه ثابتة، وفي السجل محاولة أحدث.' : 'في السجل محاولة مطابقة متاحة للقراءة.'} فتح النتيجة لا يسجّل محاولة جديدة ولا يغيّر الإجابات.</p>
            <button type="button" aria-describedby={`${instanceId}-saved-result-change`}
              onClick={()=>{
                quizReviewReturn.current=null;
                savedFeedbackFocusRequested.current=true;
                setSavedFeedbackAttemptId(latestAttempt.attemptId);
              }}
              className="mt-1 min-h-[44px] rounded-lg border border-[var(--border-color)] px-3 text-sm font-bold text-[var(--primary)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">
              اعرض آخر محاولة محفوظة
            </button>
          </>}
        </div>}
        {historyChangeNotice && <p ref={historyChangeNoticeRef} tabIndex={-1} role="status" onBlur={() => setHistoryChangeNotice(null)} className="no-print scroll-mt-28 rounded-lg border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 text-sm leading-7 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">
          {historyChangeNotice.kind === 'attempt' ? 'المحاولة اللي كنت تراجعها لم تعد موجودة في السجل المقروء. ما غيّرنا إجاباتك أو سجّلنا محاولة جديدة.' : 'سجلّ المحاولات المقروء لم يعد يحتوي على محاولات لهذا الدرس. ما غيّرنا إجاباتك أو سجّلنا محاولة جديدة.'}
        </p>}
        {quizAttempts.length > 0 && <div data-quiz-history className="no-print border-t border-[var(--border-color)] pt-2">
          {hasNonmatchingAttempts && <p className="mb-1 text-xs leading-6 text-[var(--text-muted)]">توجد محاولات لا تطابق الفحص المعروض؛ تبقى محفوظة بهويتها وإصداراتها ولا تُحتسب كإجابات للنسخة الحالية.</p>}
          <details className="text-sm text-[var(--text-muted)]">
            <summary className="min-h-[44px] cursor-pointer rounded-md py-2 font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">عرض سجل المحاولات ({quizAttempts.length})</summary>
            <p className="mb-2 text-xs leading-6">الأحدث أولًا. فتح تفاصيل محاولة للقراءة فقط؛ ما بيغيّر إجاباتك الحالية ولا يعيد تصحيحها.</p>
            <ul className="space-y-2">
              {[...quizAttempts].reverse().map((attempt, index) => {
                const edition = attemptEdition(attempt);
                return <li key={attempt.attemptId} data-quiz-history-attempt className="min-w-0 rounded-xl border border-[var(--border-color)] p-3">
                  <p className="leading-6"><bdi dir="ltr">{attempt.score}/{attempt.maxScore}</bdi> · {attempt.quizId !== content.quiz.id && <>اختبار محفوظ: <bdi dir="ltr" className="[overflow-wrap:anywhere]">{attempt.quizId}</bdi> · </>}نسخة الاختبار {attempt.quizVersion} · {QUIZ_ATTEMPT_EDITION_LABEL[edition]} · {formatTimestamp(attempt.submittedAt)}{attempt.previewOnly ? ' · معاينة' : ''}</p>
                  <details>
                    <summary className="min-h-[44px] cursor-pointer rounded-md py-2 font-bold text-[var(--primary)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">تفاصيل المحاولة {index + 1}</summary>
                    <p className="text-sm leading-6">المسجّل في هذه المحاولة: صحيح {attempt.correctCount} · غير صحيح {attempt.incorrectCount} · بلا إجابة {attempt.unansweredCount}.</p>
                    {edition === 'current'
                      ? <p className="mt-1 text-xs leading-6">الأسئلة وسياسة التصحيح تطابق الفحص المعروض. نعرض اختيارك ونتيجته المسجّلة، مش تصحيحًا جديدًا.</p>
                      : <p className="mt-1 text-xs leading-6">النسخة لا تطابق الفحص المعروض. نص السؤال وخياراته القديمة غير محفوظَين في سجل المحاولة؛ نعرض المعرّفات والنتائج المسجّلة فقط، بدون استعارة نصوص النسخة الحالية.</p>}
                    <ol className="mt-2 space-y-2">
                      {attempt.answers.map(answer => {
                        const questionIndex = edition === 'current' ? content.quiz.questions.findIndex(question => question.id === answer.questionId && question.version === answer.questionVersion) : -1;
                        const question = questionIndex >= 0 ? content.quiz.questions[questionIndex] : undefined;
                        const option = question?.options.find(item => item.id === answer.selectedOptionId);
                        return <li key={answer.questionId} className="min-w-0 rounded-lg bg-[var(--bg-card-subtle)] p-2 text-xs leading-6">
                          {question
                            ? <p className="font-bold text-[var(--text-main)]" dir="auto">السؤال {questionIndex + 1}: {question.prompt}</p>
                            : <p>معرّف السؤال: <bdi dir="ltr" className="[overflow-wrap:anywhere]">{answer.questionId}</bdi> · النسخة {answer.questionVersion}</p>}
                          <p>{answer.correctness === 'correct' ? 'صحيح حسب السجل' : answer.correctness === 'incorrect' ? 'غير صحيح حسب السجل' : 'بلا إجابة حسب السجل'}</p>
                          {answer.selectedOptionId !== null && <p>الاختيار المسجّل: {option
                            ? <bdi dir="auto" className="[overflow-wrap:anywhere]">{option.text}</bdi>
                            : <><bdi dir="ltr" className="[overflow-wrap:anywhere]">{answer.selectedOptionId}</bdi> (نص الخيار غير متاح)</>}</p>}
                        </li>;
                      })}
                    </ol>
                  </details>
                </li>;
              })}
            </ul>
          </details>
        </div>}
        {quizStorageStatus in statusMessages && <p className="no-print text-xs leading-6 text-amber-800 dark:text-amber-200" role="status" aria-live="polite">{statusMessages[quizStorageStatus as keyof typeof statusMessages]}</p>}
      </section>

      <section ref={rubricSectionRef} aria-labelledby={rubricHeadingId} className="space-y-4 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card)] p-3 sm:p-5">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h3 id={rubricHeadingId} tabIndex={readerAnchors ? -1 : undefined} className={activityHeadingClass}>{content.practicalAssessment.title}</h3>
            <span className="rounded-full border border-[var(--border-color)] px-2.5 py-1 text-xs font-semibold text-[var(--text-muted)]">تقييم ذاتي لمشروعك</span>
          </div>
          <p className="mt-2 text-sm leading-7 text-[var(--text-muted)]" dir="auto">{content.practicalAssessment.scale.summary} التقييم الذاتي هو تقدير المتعلم الخاص وليس تحققًا مستقلًا؛ لا توجد عتبة إتقان أو شارة نتيجة هذا التقييم، ولا يُستنتج الإكمال أو الإتقان من الزيارات أو التمرير أو إجابات الاختبارات أو اختيارات قوائم التحقق.</p>
        </div>

        <p className="no-print text-xs leading-6 text-[var(--text-muted)]">نقرأ السجل الحالي عند تعديل معيار للحفاظ على الأحكام الأخرى، لكن هذه ليست معاملة متزامنة بين التبويبات. إذا اكتشفنا أن حكم نفس المعيار تغيّر من تبويب آخر قبل حفظ اختيارك، راجع الحكم المقروء حديثًا واختَر مجددًا بدل استبداله من عرض أقدم.</p>
        {rubricWorksheet && <aside className="min-w-0 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-2 sm:p-3" aria-label="ورقة دليل التقييم الذاتي الفارغة">
          <p id="rubric-evidence-file-help" className="text-sm leading-7 text-[var(--text-muted)]"><strong className="text-[var(--text-main)]">جهّز دليلك قبل التقييم:</strong> الورقة فيها نفس معايير هذا الدرس وأسئلة الدليل ونسخها، وحقل منفصل لما شاهدته فعلاً. ما فيها اختياراتك أو نتيجة مفترضة؛ عبّيها محليًا، وبعدها ارجع للتقييم إذا بدك. الموقع ما بيحفظ هاي الورقة ولا بيستعيدها.</p>
          <p className="mt-1 text-xs leading-6 text-[var(--text-muted)]">اسم الملف: <bdi dir="ltr" className="block font-mono text-left text-sm [overflow-wrap:anywhere]">{rubricWorksheet.filename}</bdi></p>
          <a href={`data:text/plain;charset=utf-8,${encodeURIComponent(rubricWorksheet.text)}`} download={rubricWorksheet.filename}
            aria-label={`تنزيل ورقة دليل التقييم الذاتي: ${rubricWorksheet.filename}`} aria-describedby="rubric-evidence-file-help" className={`no-print mt-1 ${rubricJump}`}>نزّل ورقة دليل التقييم الذاتي</a>
          {rubricPrint && <div id={READER_ANCHORS.rubricPrint} tabIndex={-1} role="group" aria-labelledby="rubric-print-title" className="no-print mt-1 scroll-mt-28 rounded-md border-t border-[var(--border-color)] pt-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">
            <h4 id="rubric-print-title" className="text-sm font-bold text-[var(--text-main)]">نسخة ورقة الدليل للطباعة</h4>
            <bdi dir="ltr" className="block text-left font-mono text-xs leading-6 [overflow-wrap:anywhere]">{rubricPrint.filename}</bdi>
            <p id="rubric-print-help" className="text-xs leading-6 text-[var(--text-muted)]">بدك تكتب بقلم؟ نزّل نسخة HTML مستقلة، افتحها بالمتصفح وراجع معاينة طباعة A4. المعايير نفسها ومساحات فارغة؛ لا تُرفق اختياراتك أو نتائجك. تعمل بلا شبكة.</p>
            <a href={`data:text/html;charset=utf-8,${encodeURIComponent(rubricPrint.html)}`} download={rubricPrint.filename} aria-describedby="rubric-print-help" aria-label={`تنزيل ورقة دليل التقييم للطباعة: ${rubricPrint.filename}`} className={rubricJump}>نزّل نسخة للطباعة (HTML)</a>
          </div>}
          <div className="no-print mt-2">
            <ReaderOnlineDestinations offlineMessage="المتصفح بدون اتصال. فهرس الموقع يحتاج اتصالًا، لكن ملفات الورقة المحلية أعلاه قابلة للتنزيل من الدرس المفتوح الآن.">
              <p id="rubric-directory-online-help" className="text-xs leading-6 text-[var(--text-muted)]">
                فتح مدخل الفهرس العام على الموقع يحتاج اتصالًا بالإنترنت؛ حفظ الدرس وحده ما بيحفظ هذا الفهرس. إذا فكّيت حزمة المسار، افتح <bdi dir="ltr" className="font-mono [overflow-wrap:anywhere]">{RUBRIC_WORKSHEET_INDEX_PATH}</bdi> داخلها لتصل إلى أوراق الدليل المرفقة.
              </p>
              <ReaderOnlineDestinationLink href={rubricWorksheetDirectoryPath(topic.slug)} describedBy="rubric-directory-online-help" className={rubricJump}>افتح مدخل هذه الورقة في الفهرس العام</ReaderOnlineDestinationLink>
            </ReaderOnlineDestinations>
          </div>
          {hasLabEvidence && <div className="no-print mt-2 border-t border-[var(--border-color)] pt-2">
            <p className="text-xs leading-6 text-[var(--text-muted)]">إذا جاي من مختبر التشغيل المحلي الأساسي، ارجع لسجله وخطوة مشروعك. فتح الورقة أو تنزيلها ما بيغيّر حكم التقييم.</p>
            <a href={`#${READER_ANCHORS.labEvidence}`} className={rubricJump}>ارجع لسجل المختبر وخطوة مشروعك</a>
          </div>}
          {hasSupplementalExampleEvidence && <div className="no-print mt-2 border-t border-[var(--border-color)] pt-2">
            <p className="text-xs leading-6 text-[var(--text-muted)]">إذا وصلت من مثال إضافي، اختَر المثال من فهرسه. هذه الورقة تخص مشروعك، مش نتيجة جاهزة من التدريب.</p>
            <a href={`#${READER_ANCHORS.exampleIndexOpen}`} className={rubricJump}>ارجع لفهرس أمثلة الدرس من ورقة الدليل</a>
          </div>}
        </aside>}
        {rubricWorksheet && topic.slug === 'python-backend-foundation' && <a href="#reader-quantity-evidence" className={rubricJump}>راجع المثال المرجعي لحدود دليل التقييم</a>}
        <div className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-4">
          <h4 className="font-bold text-[var(--text-main)]">مخرجات المشروع لمراجعتها</h4>
          <ul className="mt-2 list-disc space-y-1 pe-6 text-sm leading-7 text-[var(--text-muted)]">
            {content.practicalAssessment.outputs.map((output) => {
              const relatedCriteria = readerAnchors ? content.practicalAssessment.criteria.filter(criterion => criterion.outputId === output.id) : [];
              return <li key={output.id} id={readerAnchors ? rubricOutputId(output.id) : undefined} tabIndex={readerAnchors ? -1 : undefined}
                className="scroll-mt-28 rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">
                <p id={readerAnchors ? `${rubricOutputId(output.id)}-description` : undefined} dir="auto">{output.description}</p>
                {readerAnchors && (relatedCriteria.length > 0 ? (
                  <ul aria-label="معايير هذا المخرج" className="no-print mt-1 flex flex-wrap gap-x-1">
                    {relatedCriteria.map(criterion => <li key={criterion.id} className="min-w-0">
                      <a href={`#${rubricCriterionId(criterion.id)}`} className={rubricJump}>راجع معيار: <bdi dir="auto" className="ms-1">{criterion.name}</bdi></a>
                    </li>)}
                  </ul>
                ) : <p className="no-print mt-1 text-xs leading-6">مخرج مطلوب، لكن ما إله معيار منفصل في هالمراجعة.</p>)}
              </li>;
            })}
          </ul>
          <p className="mt-2 text-xs leading-6 text-[var(--text-muted)]">BorrowHub مثال اختياري؛ استخدم مشروعك أنت في هذا التقييم.</p>
        </div>

        <div className="grid gap-3">
          {content.practicalAssessment.criteria.map((criterion) => {
            const output = content.practicalAssessment.outputs.find((item) => item.id === criterion.outputId);
            const ratingId = `${instanceId}-rating-${criterion.id}`;
            const reviewNotice = ratingReviewNotice?.slug === topic.slug && ratingReviewNotice.criterionId === criterion.id ? ratingReviewNotice : null;
            const ratingDescription = [output && `${ratingId}-output`, `${ratingId}-criterion`, `${ratingId}-evidence`, reviewNotice && `${ratingId}-review`].filter(Boolean).join(' ');
            return <fieldset key={`${criterion.id}-${criterion.version}`} className="space-y-2 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-4" disabled={!ready}>
              <legend id={readerAnchors ? rubricCriterionId(criterion.id) : undefined} tabIndex={readerAnchors ? -1 : undefined}
                className="max-w-full scroll-mt-28 rounded-sm px-1 font-bold text-[var(--text-main)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]"
                dir="auto">{criterion.name}</legend>
              {output && <p id={`${ratingId}-output`} className="text-xs font-semibold text-[var(--text-muted)]" dir="auto">المخرج: {output.description}</p>}
              <p id={`${ratingId}-criterion`} className="text-sm leading-6 text-[var(--text-muted)]" dir="auto">{criterion.description}</p>
              <p id={`${ratingId}-evidence`} className="text-sm leading-6 text-[var(--text-muted)]" dir="auto"><strong className="text-[var(--text-main)]">اسأل نفسك: </strong>{criterion.evidencePrompt}</p>
              {ready && <><label htmlFor={ratingId} className="block text-sm font-semibold text-[var(--text-main)]">اختيارك للتقييم الذاتي</label>
              <select
                id={ratingId}
                aria-describedby={ratingDescription}
                value={ratings[criterion.id] ?? ''}
                onChange={(event) => updateRating(criterion.id, event.target.value || null)}
                className="min-h-[44px] w-full rounded-lg border border-[var(--border-color)] bg-[var(--bg-surface)] px-3 py-2 text-sm text-[var(--text-main)] focus-visible:outline-2 focus-visible:outline-offset-2"
              >
                <option value="">لم أحدد تقييماً</option>
                {content.practicalAssessment.scale.levels.map((level) => <option key={level.id} value={level.id}>{level.label}</option>)}
              </select></>}
              {ready && reviewNotice && <p id={`${ratingId}-review`} role="status" className="no-print rounded-lg border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-2 text-sm leading-7">
                تغيّر الحكم المحفوظ لهذا المعيار قبل تعديلك. لم نحفظ اختيارك ({reviewNotice.attempted
                  ? content.practicalAssessment.scale.levels.find(level => level.id === reviewNotice.attempted)?.label ?? 'حكم غير مطابق'
                  : 'إزالة الحكم'}). راجع الحكم الظاهر الآن، وإذا بدك تغيّره اختَر من جديد.
              </p>}
              <ul className="space-y-1 text-xs leading-6 text-[var(--text-muted)]">
                {content.practicalAssessment.scale.levels.map((level) => <li key={level.id}><strong className="text-[var(--text-main)]">{level.label}: </strong>{level.description}</li>)}
              </ul>
              {readerAnchors && output && <a href={`#${rubricOutputId(output.id)}`} aria-describedby={`${rubricOutputId(output.id)}-description`} className={rubricJump}>
                ارجع لوصف المخرج المرتبط
              </a>}
            </fieldset>;
          })}
        </div>

        {rubricHistoryChanged && <p ref={rubricHistoryNoticeRef} tabIndex={-1} role="status" onBlur={() => setRubricHistoryChanged(false)} className="no-print scroll-mt-28 rounded-lg border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 text-sm leading-7 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">
          الأحكام غير المطابقة أو التاريخية اللي كنت تراجعها لم تعد موجودة في السجل المقروء لهذا الدرس. لم نُعد السجل السابق أو نسجّل حكمًا جديدًا.
        </p>}
        {retiredRatings.length > 0 && <div data-rubric-history className="no-print rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3 text-sm leading-6 text-[var(--text-muted)]">
          <p>توجد أحكام من نسخة rubric سابقة أو مختلفة. تبقى محفوظة كما هي ولا تُنقل تلقائيًا إلى المعايير أو المقياس الحالي.</p>
          <details className="mt-1">
            <summary className="min-h-[44px] cursor-pointer rounded-md py-2 font-bold text-[var(--primary)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">اعرض الأحكام غير المطابقة والسجل التاريخي ({retiredRatings.length})</summary>
            <p className="text-xs leading-6">هاي تفاصيل مسجّلة للقراءة فقط. أسماء المعايير وأوصاف مستويات الحكم القديمة غير محفوظة كنصوص؛ نعرض هوياتها وإصداراتها دون تفسيرها وفق السلم الحالي. فتح التفاصيل ما بيكتب في السجل.</p>
            <ul className="mt-2 space-y-2">
              {retiredRatings.map(({ rating, source }, index) => (
                <li key={`${rating.criterionId}-${rating.criterionVersion}-${rating.scaleId}-${rating.scaleVersion}-${rating.ratedAt}-${index}`} className="min-w-0 rounded-lg border border-[var(--border-color)] p-2 text-xs leading-6">
                  <p className="font-bold text-[var(--text-main)]">{source === 'history' ? 'محفوظ في السجل التاريخي' : 'موجود في سجل الأحكام، لكن لا يطابق المعيار أو التقييم أو السلم المعروض'}</p>
                  <p>معرّف المعيار: <bdi dir="ltr" className="[overflow-wrap:anywhere]">{rating.criterionId}</bdi> · إصدار {rating.criterionVersion}</p>
                  <p>معرّف الحكم: <bdi dir="ltr" className="[overflow-wrap:anywhere]">{rating.ratingId}</bdi></p>
                  <p>معرّف سلم التقدير: <bdi dir="ltr" className="[overflow-wrap:anywhere]">{rating.scaleId}</bdi> · إصدار {rating.scaleVersion}</p>
                  <p>{rating.assessmentId !== undefined && rating.assessmentVersion !== undefined
                    ? <>معرّف التقييم المصدر: <bdi dir="ltr" className="[overflow-wrap:anywhere]">{rating.assessmentId}</bdi> · إصدار {rating.assessmentVersion}</>
                    : 'هوية التقييم المصدر وإصداره غير مسجّلين في هذا الحكم التاريخي.'}</p>
                  <p>وقت تسجيل الحكم: <time dateTime={rating.ratedAt}>{formatTimestamp(rating.ratedAt)}</time></p>
                </li>
              ))}
            </ul>
          </details>
        </div>}
        {ready && practicalRecoveryConflict && practicalRecord && <RubricRecoveryPanel
          session={practicalRecord} stored={recoveryStoredRecord} assessment={content.practicalAssessment} />}
        <p ref={rubricStorageStatusRef} tabIndex={rubricRecoveryChanged ? -1 : undefined} onBlur={() => setRubricRecoveryChanged(false)}
          className="no-print scroll-mt-28 rounded-sm text-xs leading-6 text-[var(--text-muted)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]" role="status" aria-live="polite">
          {rubricRecoveryChanged && !practicalRecoveryConflict && <>المقارنة السابقة لم تعد معروضة. {practicalStorageStatus !== 'available' && 'حفظ اختيارات الجلسة لسه غير مؤكّد. '}</>}
          {!ready ? 'المعايير قابلة للقراءة، واختيار تقييم أو قراءة تقييم محفوظ بحاجة إلى JavaScript.'
            : practicalRecoveryConflict
            ? 'تغيّر التقييم المحفوظ أثناء وجود اختيارات غير محفوظة في هذه الجلسة. تركنا المحفوظ دون تغيير وما زالت اختيارات الجلسة ظاهرة. راجع النسختين ونزّل ملاحظتك الخاصة قبل إعادة التحميل، ثم أعد اختيار ما تقصده. لم يتأكد حفظ هذه الاختيارات.'
            : practicalStorageStatus === 'available'
            ? 'تُحفظ اختيارات التقييم الذاتي في هذا المتصفح على هذا الجهاز فقط.'
            : practicalStorageStatus === 'loading' ? 'جارٍ تحميل التقييم المحفوظ…' : statusMessages[practicalStorageStatus]}
        </p>
      </section>
    </section>
  );
}
