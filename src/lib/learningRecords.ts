import type {
  LearningRecordStorageStatus,
  HistoricalRubricRating,
  PracticalAssessmentRecord,
  QuizAttemptRecord,
  VersionedRubricRating,
} from '@/src/types/learning';

export const QUIZ_ATTEMPTS_STORAGE_KEY = 'ai-agents-quiz-attempts-v1';
export const PRACTICAL_ASSESSMENTS_STORAGE_KEY = 'ai-agents-practical-assessments-v1';
export const LEARNING_RECORDS_CHANGE_EVENT = 'ai-agents-learning-records-change';

type RecordStorage = Pick<Storage, 'getItem' | 'setItem'>;
type QuizDocument = { schemaVersion: 1; byTopic: Record<string, QuizAttemptRecord[]> };
type PracticalDocument = { schemaVersion: 1; byTopic: Record<string, PracticalAssessmentRecord> };

export interface QuizAttemptsSnapshot {
  attempts: QuizAttemptRecord[];
  storageStatus: LearningRecordStorageStatus;
}

export interface PracticalAssessmentSnapshot {
  record: PracticalAssessmentRecord | null;
  recoveryConflict?: boolean;
  // Only returned from a successful read during a recovery conflict. Null means no stored record.
  recoveryStoredRecord?: PracticalAssessmentRecord | null;
  storageStatus: LearningRecordStorageStatus;
}

export interface LearningRecordsSnapshot {
  quizAttempts: QuizAttemptRecord[];
  practicalAssessments: PracticalAssessmentRecord[];
  quizStorageStatus: LearningRecordStorageStatus;
  practicalAssessmentStorageStatus: LearningRecordStorageStatus;
  storageStatus: LearningRecordStorageStatus;
}

function emptyQuizDocument(): QuizDocument {
  return { schemaVersion: 1, byTopic: Object.create(null) };
}

function emptyPracticalDocument(): PracticalDocument {
  return { schemaVersion: 1, byTopic: Object.create(null) };
}

function isObject(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === 'object' && !Array.isArray(value);
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

function isNonNegativeInteger(value: unknown): value is number {
  return Number.isInteger(value) && Number(value) >= 0;
}

function isValidTimestamp(value: unknown): value is string {
  return typeof value === 'string' && Number.isFinite(Date.parse(value));
}

// Stored timestamps may carry different offsets. Order by the instant, not
// by the literal string, without rewriting legacy records on read.
export function compareQuizAttemptTime(a: QuizAttemptRecord, b: QuizAttemptRecord): number {
  return Date.parse(a.submittedAt) - Date.parse(b.submittedAt);
}

function isQuizAttemptRecord(value: unknown): value is QuizAttemptRecord {
  if (!isObject(value)) return false;
  const answers = value.answers;
  const validAnswers = Array.isArray(answers) && answers.every((answer) => isObject(answer)
    && isNonEmptyString(answer.questionId)
    && isNonNegativeInteger(answer.questionVersion)
    && (answer.selectedOptionId === null || isNonEmptyString(answer.selectedOptionId))
    && (answer.correctness === 'correct' || answer.correctness === 'incorrect' || answer.correctness === 'unanswered')
    && ((answer.correctness === 'unanswered') === (answer.selectedOptionId === null)));
  const questionIds = validAnswers ? answers.map((answer) => answer.questionId as string) : [];
  const correct = validAnswers ? answers.filter((answer) => answer.correctness === 'correct').length : -1;
  const incorrect = validAnswers ? answers.filter((answer) => answer.correctness === 'incorrect').length : -1;
  const unanswered = validAnswers ? answers.filter((answer) => answer.correctness === 'unanswered').length : -1;
  return isNonEmptyString(value.attemptId)
    && isNonEmptyString(value.topicSlug)
    && isNonEmptyString(value.quizId)
    && isNonNegativeInteger(value.quizVersion)
    && isNonEmptyString(value.policyId)
    && isNonNegativeInteger(value.policyVersion)
    && validAnswers
    && new Set(questionIds).size === questionIds.length
    && isNonNegativeInteger(value.correctCount)
    && isNonNegativeInteger(value.incorrectCount)
    && isNonNegativeInteger(value.unansweredCount)
    && isNonNegativeInteger(value.score)
    && isNonNegativeInteger(value.maxScore)
    && value.correctCount === correct
    && value.incorrectCount === incorrect
    && value.unansweredCount === unanswered
    && value.score === value.correctCount
    && value.maxScore === answers.length
    && value.score <= value.maxScore
    && isValidTimestamp(value.submittedAt)
    && value.selfCheck === true
    && typeof value.previewOnly === 'boolean';
}

function isVersionedRating(value: unknown): value is VersionedRubricRating {
  return isObject(value)
    && isNonEmptyString(value.criterionId)
    && isNonNegativeInteger(value.criterionVersion)
    && isNonEmptyString(value.scaleId)
    && isNonNegativeInteger(value.scaleVersion)
    && isNonEmptyString(value.ratingId)
    && isValidTimestamp(value.ratedAt);
}

function isHistoricalRubricRating(value: unknown): value is HistoricalRubricRating {
  if (!isVersionedRating(value)) return false;
  const candidate = value as unknown as Record<string, unknown>;
  const hasAssessmentId = candidate.assessmentId !== undefined;
  const hasAssessmentVersion = candidate.assessmentVersion !== undefined;
  return (!hasAssessmentId && !hasAssessmentVersion)
    || (hasAssessmentId && hasAssessmentVersion
      && isNonEmptyString(candidate.assessmentId)
      && isNonNegativeInteger(candidate.assessmentVersion));
}

function isPracticalAssessmentRecord(value: unknown): value is PracticalAssessmentRecord {
  if (!isObject(value)) return false;
  const criteria = value.criteria;
  const ratings = value.ratings;
  const ratingValues: unknown[] = Array.isArray(ratings) ? ratings : [];
  const validCriteria = Array.isArray(criteria) && criteria.every((criterion) => isObject(criterion)
    && isNonEmptyString(criterion.criterionId)
    && isNonNegativeInteger(criterion.criterionVersion));
  const criterionIds = validCriteria ? criteria.map((criterion) => criterion.criterionId as string) : [];
  const validRatings = Array.isArray(ratings) && ratingValues.every(isVersionedRating);
  const ratingIds = validRatings ? ratingValues.map((rating) => (rating as PracticalAssessmentRecord['ratings'][number]).criterionId) : [];
  const criteriaById = new Map(validCriteria ? criteria.map((criterion) => [criterion.criterionId, criterion.criterionVersion]) : []);
  return isObject(value)
    && isNonEmptyString(value.topicSlug)
    && isNonEmptyString(value.assessmentId)
    && isNonNegativeInteger(value.assessmentVersion)
    && isNonEmptyString(value.scaleId)
    && isNonNegativeInteger(value.scaleVersion)
    && validCriteria
    && new Set(criterionIds).size === criterionIds.length
    && validRatings
    && new Set(ratingIds).size === ratingIds.length
    && ratingValues.every((rating) => isVersionedRating(rating)
      && criteriaById.get(rating.criterionId) === rating.criterionVersion
      && rating.scaleId === value.scaleId && rating.scaleVersion === value.scaleVersion)
    && Array.isArray(value.history)
    && value.history.every(isHistoricalRubricRating)
    && isValidTimestamp(value.updatedAt)
    && value.selfAssessment === true
    && typeof value.previewOnly === 'boolean';
}

function parseQuizDocument(raw: string | null): QuizDocument | null {
  if (raw === null) return emptyQuizDocument();
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!isObject(parsed) || parsed.schemaVersion !== 1 || !isObject(parsed.byTopic)) return null;
    const byTopic: Record<string, QuizAttemptRecord[]> = Object.create(null);
    for (const [slug, attempts] of Object.entries(parsed.byTopic)) {
      if (!Array.isArray(attempts) || !attempts.every(isQuizAttemptRecord)
        || attempts.some((attempt) => attempt.topicSlug !== slug)) return null;
      byTopic[slug] = attempts;
    }
    return { schemaVersion: 1, byTopic };
  } catch {
    return null;
  }
}

function parsePracticalDocument(raw: string | null): PracticalDocument | null {
  if (raw === null) return emptyPracticalDocument();
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!isObject(parsed) || parsed.schemaVersion !== 1 || !isObject(parsed.byTopic)) return null;
    const byTopic: Record<string, PracticalAssessmentRecord> = Object.create(null);
    for (const [slug, record] of Object.entries(parsed.byTopic)) {
      if (!isPracticalAssessmentRecord(record) || record.topicSlug !== slug) return null;
      byTopic[slug] = record;
    }
    return { schemaVersion: 1, byTopic };
  } catch {
    return null;
  }
}

function addUniqueRatings(target: PracticalAssessmentRecord['history'], source: PracticalAssessmentRecord['history']) {
  const keyFor = (rating: HistoricalRubricRating) => JSON.stringify([
    rating.assessmentId ?? null,
    rating.assessmentVersion ?? null,
    rating.criterionId,
    rating.criterionVersion,
    rating.scaleId,
    rating.scaleVersion,
    rating.ratingId,
    rating.ratedAt,
  ]);
  const seen = new Set(target.map(keyFor));
  for (const rating of source) {
    const key = keyFor(rating);
    if (!seen.has(key)) {
      target.push(rating);
      seen.add(key);
    }
  }
}

type PendingPractical = {
  // undefined: there was no trustworthy read when the first write failed.
  base: PracticalAssessmentRecord | null | undefined;
  record: PracticalAssessmentRecord;
};

function sameRecord(a: PracticalAssessmentRecord | null | undefined, b: PracticalAssessmentRecord | null | undefined) {
  return JSON.stringify(a) === JSON.stringify(b);
}

function rubricEdition(record: PracticalAssessmentRecord) {
  return JSON.stringify([record.assessmentId, record.assessmentVersion, record.scaleId, record.scaleVersion,
    record.criteria, record.previewOnly]);
}

function ratingSignature(rating: VersionedRubricRating | undefined) {
  return rating ? JSON.stringify([rating.criterionId, rating.criterionVersion, rating.scaleId, rating.scaleVersion,
    rating.ratingId, rating.ratedAt]) : null;
}

/** Merge only proven non-overlapping pending changes on the same rubric edition.
 * A null result is a conflict; never write a speculative replacement. */
function recoverPractical(pending: PendingPractical, stored: PracticalAssessmentRecord | null): PracticalAssessmentRecord | null {
  const { base, record } = pending;
  if (sameRecord(record, stored) || (base !== undefined && sameRecord(base, stored))) return record;
  if (base === undefined || !stored || rubricEdition(stored) !== rubricEdition(record)
    || (base && rubricEdition(base) !== rubricEdition(record))) return null;
  const ratings: VersionedRubricRating[] = [];
  for (const criterion of record.criteria) {
    const original = base?.ratings.find(r => r.criterionId === criterion.criterionId);
    const local = record.ratings.find(r => r.criterionId === criterion.criterionId);
    const remote = stored.ratings.find(r => r.criterionId === criterion.criterionId);
    const localChanged = ratingSignature(local) !== ratingSignature(original);
    const remoteChanged = ratingSignature(remote) !== ratingSignature(original);
    if (localChanged && remoteChanged && ratingSignature(local) !== ratingSignature(remote)) return null;
    const chosen = localChanged ? local : remote;
    if (chosen) ratings.push(chosen);
  }
  const history = [...stored.history];
  addUniqueRatings(history, record.history);
  return { ...record, ratings, history,
    updatedAt: Date.parse(stored.updatedAt) > Date.parse(record.updatedAt) ? stored.updatedAt : record.updatedAt };
}

/**
 * Synchronous local-only record store. Memory keeps the active page usable when
 * browser storage is blocked; status reports that those changes may not survive reload.
 */
export function createLearningRecordsStore(getStorage: () => RecordStorage) {
  let quizMemory = emptyQuizDocument();
  let practicalMemory = emptyPracticalDocument();
  const dirtyQuizAttempts = new Map<string, Map<string, QuizAttemptRecord>>();
  const dirtyPracticalRecords = new Map<string, PendingPractical>();
  let practicalRecoveryConflicts = new Set<string>();
  let quizStatus: LearningRecordStorageStatus = 'loading';
  let practicalStatus: LearningRecordStorageStatus = 'loading';
  const listeners = new Set<() => void>();

  function notify() {
    listeners.forEach((listener) => listener());
  }

  function readQuiz(replayPending = true): { document: QuizDocument; status: LearningRecordStorageStatus; storage?: RecordStorage } {
    try {
      const storage = getStorage();
      const parsed = parseQuizDocument(storage.getItem(QUIZ_ATTEMPTS_STORAGE_KEY));
      if (!parsed) {
        if (replayPending) quizStatus = 'invalid';
        return { document: quizMemory, status: 'invalid' };
      }
      for (const [slug, attempts] of dirtyQuizAttempts) {
        const merged = new Map((parsed.byTopic[slug] ?? []).map((attempt) => [attempt.attemptId, attempt]));
        attempts.forEach((attempt, id) => merged.set(id, attempt));
        parsed.byTopic[slug] = [...merged.values()].sort(compareQuizAttemptTime);
      }
      if (!replayPending) return { document: parsed, status: dirtyQuizAttempts.size ? 'write-error' : 'available' };
      if (dirtyQuizAttempts.size > 0) {
        try {
          storage.setItem(QUIZ_ATTEMPTS_STORAGE_KEY, JSON.stringify(parsed));
          dirtyQuizAttempts.clear();
        } catch {
          quizStatus = 'write-error';
        }
      }
      quizMemory = parsed;
      if (dirtyQuizAttempts.size === 0) quizStatus = 'available';
      return { document: parsed, status: quizStatus, storage };
    } catch {
      if (replayPending) quizStatus = 'read-error';
      return { document: quizMemory, status: 'read-error' };
    }
  }

  function readPractical(replayPending = true): { document: PracticalDocument; status: LearningRecordStorageStatus; storage?: RecordStorage; persisted?: PracticalDocument } {
    try {
      const storage = getStorage();
      const parsed = parsePracticalDocument(storage.getItem(PRACTICAL_ASSESSMENTS_STORAGE_KEY));
      if (!parsed) {
        if (replayPending) practicalStatus = 'invalid';
        return { document: practicalMemory, status: 'invalid' };
      }
      const candidate: PracticalDocument = { ...parsed, byTopic: { ...parsed.byTopic } };
      const conflicts = new Set<string>();
      dirtyPracticalRecords.forEach((pending, slug) => {
        const merged = recoverPractical(pending, parsed.byTopic[slug] ?? null);
        if (merged) candidate.byTopic[slug] = merged;
        else {
          conflicts.add(slug);
          candidate.byTopic[slug] = pending.record; // session view only
        }
      });
      if (!replayPending) return {
        document: candidate,
        status: dirtyPracticalRecords.size ? 'write-error' : 'available',
        persisted: parsed,
      };
      practicalRecoveryConflicts = conflicts;
      if (conflicts.size > 0) {
        // The entire document is a single storage key. Do not write a document
        // containing a conflicting session overlay, even for another topic.
        practicalMemory = candidate;
        practicalStatus = 'write-error';
        return { document: candidate, status: practicalStatus, persisted: parsed };
      }
      if (dirtyPracticalRecords.size > 0) {
        try {
          storage.setItem(PRACTICAL_ASSESSMENTS_STORAGE_KEY, JSON.stringify(candidate));
          dirtyPracticalRecords.clear();
        } catch {
          practicalStatus = 'write-error';
        }
      }
      practicalMemory = candidate;
      if (dirtyPracticalRecords.size === 0) practicalStatus = 'available';
      return { document: candidate, status: practicalStatus, storage,
        persisted: dirtyPracticalRecords.size === 0 ? candidate : parsed };
    } catch {
      if (replayPending) practicalStatus = 'read-error';
      return { document: practicalMemory, status: 'read-error' };
    }
  }

  function getQuizAttempts(topicSlug: string): QuizAttemptsSnapshot {
    const result = readQuiz();
    return { attempts: [...(result.document.byTopic[topicSlug] ?? [])].sort(compareQuizAttemptTime), storageStatus: result.status };
  }

  function saveQuizAttempt(record: QuizAttemptRecord): QuizAttemptsSnapshot {
    if (!isQuizAttemptRecord(record)) {
      quizStatus = 'invalid';
      return { attempts: [], storageStatus: quizStatus };
    }
    const result = readQuiz();
    const current = [...(result.document.byTopic[record.topicSlug] ?? [])].sort(compareQuizAttemptTime);
    if (current.some((attempt) => attempt.attemptId === record.attemptId)) {
      return { attempts: current, storageStatus: result.status };
    }
    const attempts = [...current, record].sort(compareQuizAttemptTime);
    const next = { ...result.document, byTopic: { ...result.document.byTopic, [record.topicSlug]: attempts } };
    quizMemory = next;
    if (result.storage) {
      try {
        result.storage.setItem(QUIZ_ATTEMPTS_STORAGE_KEY, JSON.stringify(next));
        quizStatus = 'available';
        dirtyQuizAttempts.clear();
      } catch {
        quizStatus = 'write-error';
        const dirty = dirtyQuizAttempts.get(record.topicSlug) ?? new Map<string, QuizAttemptRecord>();
        dirty.set(record.attemptId, record);
        dirtyQuizAttempts.set(record.topicSlug, dirty);
      }
    } else {
      const dirty = dirtyQuizAttempts.get(record.topicSlug) ?? new Map<string, QuizAttemptRecord>();
      dirty.set(record.attemptId, record);
      dirtyQuizAttempts.set(record.topicSlug, dirty);
    }
    notify();
    return { attempts, storageStatus: quizStatus };
  }

  function getPracticalAssessment(topicSlug: string): PracticalAssessmentSnapshot {
    const result = readPractical();
    const recoveryConflict = practicalRecoveryConflicts.has(topicSlug);
    return { record: result.document.byTopic[topicSlug] ?? null, storageStatus: result.status, recoveryConflict,
      recoveryStoredRecord: recoveryConflict && result.persisted ? result.persisted.byTopic[topicSlug] ?? null : undefined };
  }

  function savePracticalAssessment(record: PracticalAssessmentRecord): PracticalAssessmentSnapshot {
    if (!isPracticalAssessmentRecord(record)) {
      practicalStatus = 'invalid';
      return { record: null, storageStatus: practicalStatus };
    }
    const result = readPractical();
    const previous = result.document.byTopic[record.topicSlug];
    const history = [...record.history];
    if (previous) {
      addUniqueRatings(history, previous.history);
      const nextCriteria = new Set(record.criteria.map((criterion) => `${criterion.criterionId}:${criterion.criterionVersion}`));
      const assessmentChanged = previous.assessmentId !== record.assessmentId;
      const scaleChanged = previous.scaleId !== record.scaleId || previous.scaleVersion !== record.scaleVersion;
      addUniqueRatings(history, previous.ratings
        .filter((rating) => assessmentChanged || scaleChanged || !nextCriteria.has(`${rating.criterionId}:${rating.criterionVersion}`))
        .map((rating) => ({ ...rating, assessmentId: previous.assessmentId, assessmentVersion: previous.assessmentVersion })));
    }
    const saved: PracticalAssessmentRecord = { ...record, ratings: [...record.ratings], history };
    const next = { ...result.document, byTopic: { ...result.document.byTopic, [saved.topicSlug]: saved } };
    practicalMemory = next;
    const existingPending = dirtyPracticalRecords.get(saved.topicSlug);
    const pending: PendingPractical = { record: saved, base: existingPending ? existingPending.base
      : result.persisted ? result.persisted.byTopic[saved.topicSlug] ?? null : undefined };
    if (result.storage) {
      try {
        result.storage.setItem(PRACTICAL_ASSESSMENTS_STORAGE_KEY, JSON.stringify(next));
        practicalStatus = 'available';
        dirtyPracticalRecords.clear();
      } catch {
        practicalStatus = 'write-error';
        dirtyPracticalRecords.set(saved.topicSlug, pending);
      }
    } else {
      dirtyPracticalRecords.set(saved.topicSlug, pending);
    }
    notify();
    const recoveryConflict = practicalRecoveryConflicts.has(saved.topicSlug);
    return { record: saved, storageStatus: practicalStatus, recoveryConflict,
      recoveryStoredRecord: recoveryConflict && result.persisted ? result.persisted.byTopic[saved.topicSlug] ?? null : undefined };
  }

  function listLearningRecords(replayPending = true): LearningRecordsSnapshot {
    const quizzes = readQuiz(replayPending);
    const practical = readPractical(replayPending);
    const storageStatus = [quizzes.status, practical.status].find((status) => status !== 'available') ?? 'available';
    return {
      quizAttempts: Object.values(quizzes.document.byTopic).flat(),
      practicalAssessments: Object.values(practical.document.byTopic),
      quizStorageStatus: quizzes.status,
      practicalAssessmentStorageStatus: practical.status,
      storageStatus,
    };
  }

  function subscribe(listener: () => void) {
    listeners.add(listener);
    return () => listeners.delete(listener);
  }

  return {
    getQuizAttempts, saveQuizAttempt, getPracticalAssessment, savePracticalAssessment,
    listLearningRecords: () => listLearningRecords(),
    // The downloaded snapshot may include session evidence, but preparing it
    // must not replay writes or clear/reclassify any pending recovery conflict.
    listLearningRecordsForExport: () => listLearningRecords(false),
    subscribe,
  };
}

const store = createLearningRecordsStore(() => window.localStorage);

export const getQuizAttempts = store.getQuizAttempts;
export const getPracticalAssessment = store.getPracticalAssessment;
export const listLearningRecords = store.listLearningRecords;
export const listLearningRecordsForExport = store.listLearningRecordsForExport;

export function saveQuizAttempt(record: QuizAttemptRecord) {
  const snapshot = store.saveQuizAttempt(record);
  broadcastChange();
  return snapshot;
}

export function savePracticalAssessment(record: PracticalAssessmentRecord) {
  const snapshot = store.savePracticalAssessment(record);
  broadcastChange();
  return snapshot;
}

export function subscribeLearningRecords(listener: () => void) {
  if (typeof window === 'undefined') return () => {};
  const onExternalChange = () => listener();
  const onVisible = () => {
    if (document.visibilityState === 'visible') listener();
  };
  window.addEventListener(LEARNING_RECORDS_CHANGE_EVENT, onExternalChange);
  window.addEventListener('storage', onExternalChange);
  window.addEventListener('focus', onExternalChange);
  document.addEventListener('visibilitychange', onVisible);
  return () => {
    window.removeEventListener(LEARNING_RECORDS_CHANGE_EVENT, onExternalChange);
    window.removeEventListener('storage', onExternalChange);
    window.removeEventListener('focus', onExternalChange);
    document.removeEventListener('visibilitychange', onVisible);
  };
}

function broadcastChange() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event(LEARNING_RECORDS_CHANGE_EVENT));
  }
}

