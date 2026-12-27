import assert from 'node:assert/strict';
import test from 'node:test';
import {
  createLearningRecordsStore,
  PRACTICAL_ASSESSMENTS_STORAGE_KEY,
  QUIZ_ATTEMPTS_STORAGE_KEY,
} from './learningRecords';
import type { PracticalAssessmentRecord, QuizAttemptRecord } from '@/src/types/learning';

function mockStorage(initial?: Record<string, string>) {
  const map = new Map<string, string>(Object.entries(initial ?? {}));
  return {
    map,
    getItem(key: string) { return map.get(key) ?? null; },
    setItem(key: string, value: string) { map.set(key, value); },
  };
}

function attempt(overrides: Partial<QuizAttemptRecord> = {}): QuizAttemptRecord {
  return {
    attemptId: 'attempt-1',
    topicSlug: 'project-idea-mvp',
    quizId: 'quiz-project-scope',
    quizVersion: 1,
    policyId: 'proposal-v1',
    policyVersion: 1,
    answers: [
      { questionId: 'q-problem', questionVersion: 1, selectedOptionId: 'problem', correctness: 'correct' },
      { questionId: 'q-scope', questionVersion: 2, selectedOptionId: 'scope', correctness: 'incorrect' },
      { questionId: 'q-evidence', questionVersion: 1, selectedOptionId: null, correctness: 'unanswered' },
    ],
    correctCount: 1,
    incorrectCount: 1,
    unansweredCount: 1,
    score: 1,
    maxScore: 3,
    submittedAt: '2026-10-19T12:00:00.000Z',
    selfCheck: true,
    previewOnly: true,
    ...overrides,
  };
}

function practical(overrides: Partial<PracticalAssessmentRecord> = {}): PracticalAssessmentRecord {
  return {
    topicSlug: 'project-idea-mvp',
    assessmentId: 'rubric-project-context',
    assessmentVersion: 1,
    scaleId: 'descriptive-three-level',
    scaleVersion: 1,
    criteria: [{ criterionId: 'problem-evidence', criterionVersion: 1 }],
    ratings: [{ criterionId: 'problem-evidence', criterionVersion: 1, scaleId: 'descriptive-three-level', scaleVersion: 1, ratingId: 'in-progress', ratedAt: '2026-10-19T12:00:00.000Z' }],
    history: [],
    updatedAt: '2026-10-19T12:00:00.000Z',
    selfAssessment: true,
    previewOnly: true,
    ...overrides,
  };
}

test('quiz attempts retain scoring detail, question versions, retries, and Topic isolation across reloads', () => {
  const storage = mockStorage();
  const firstStore = createLearningRecordsStore(() => storage);
  const first = firstStore.saveQuizAttempt(attempt());
  assert.equal(first.storageStatus, 'available');
  assert.deepEqual(first.attempts[0].answers.map((answer) => answer.correctness), ['correct', 'incorrect', 'unanswered']);

  firstStore.saveQuizAttempt(attempt({ attemptId: 'attempt-2', submittedAt: '2026-10-19T12:10:00.000Z' }));
  firstStore.saveQuizAttempt(attempt({ attemptId: 'other-topic-attempt', topicSlug: 'git-project-docs' }));

  const reloadedStore = createLearningRecordsStore(() => storage);
  const restored = reloadedStore.getQuizAttempts('project-idea-mvp');
  assert.equal(restored.storageStatus, 'available');
  assert.equal(restored.attempts.length, 2);
  assert.equal(restored.attempts[0].answers[1].questionVersion, 2);
  assert.equal(reloadedStore.getQuizAttempts('git-project-docs').attempts.length, 1);
  assert.equal(JSON.parse(storage.map.get(QUIZ_ATTEMPTS_STORAGE_KEY)!).schemaVersion, 1);
});

test('a revised rubric keeps retired ratings recoverable without applying them to a new criterion version', () => {
  const storage = mockStorage();
  const store = createLearningRecordsStore(() => storage);
  store.savePracticalAssessment(practical());

  const revised = store.savePracticalAssessment(practical({
    assessmentVersion: 2,
    criteria: [{ criterionId: 'problem-evidence', criterionVersion: 2 }],
    ratings: [{ criterionId: 'problem-evidence', criterionVersion: 2, scaleId: 'descriptive-three-level', scaleVersion: 1, ratingId: 'not-yet', ratedAt: '2026-10-19T12:10:00.000Z' }],
    updatedAt: '2026-10-19T12:10:00.000Z',
  }));
  assert.equal(revised.storageStatus, 'available');
  assert.equal(revised.record?.ratings[0].criterionVersion, 2);
  assert.equal(revised.record?.history.length, 1);
  assert.equal(revised.record?.history[0].ratingId, 'in-progress');
  assert.equal(revised.record?.history[0].assessmentId, 'rubric-project-context');
  assert.equal(revised.record?.history[0].assessmentVersion, 1);

  const reloaded = createLearningRecordsStore(() => storage).getPracticalAssessment('project-idea-mvp');
  assert.equal(reloaded.record?.history[0].criterionVersion, 1);
});

test('a revised rubric scale archives old-scale judgments instead of interpreting them as current', () => {
  const storage = mockStorage();
  const store = createLearningRecordsStore(() => storage);
  store.savePracticalAssessment(practical());

  const revised = store.savePracticalAssessment(practical({
    assessmentVersion: 2,
    scaleId: 'descriptive-four-level',
    scaleVersion: 2,
    criteria: [{ criterionId: 'problem-evidence', criterionVersion: 1 }],
    ratings: [],
    updatedAt: '2026-10-19T12:10:00.000Z',
  }));
  assert.equal(revised.record?.ratings.length, 0);
  assert.equal(revised.record?.history.length, 1);
  assert.equal(revised.record?.history[0].scaleId, 'descriptive-three-level');
  assert.equal(revised.record?.history[0].scaleVersion, 1);
  assert.equal(revised.record?.history[0].assessmentId, 'rubric-project-context');
});

test('a replaced practical assessment archives its ratings even when criterion IDs overlap', () => {
  const storage = mockStorage();
  const store = createLearningRecordsStore(() => storage);
  store.savePracticalAssessment(practical());

  const replaced = store.savePracticalAssessment(practical({
    assessmentId: 'rubric-project-delivery',
    assessmentVersion: 1,
    ratings: [],
    updatedAt: '2026-10-19T12:10:00.000Z',
  }));

  assert.equal(replaced.record?.ratings.length, 0);
  assert.equal(replaced.record?.history.length, 1);
  assert.equal(replaced.record?.history[0].criterionId, 'problem-evidence');
  assert.equal(replaced.record?.history[0].ratingId, 'in-progress');
  assert.equal(replaced.record?.history[0].assessmentId, 'rubric-project-context');
  assert.equal(replaced.record?.history[0].assessmentVersion, 1);

  const restored = createLearningRecordsStore(() => storage).getPracticalAssessment('project-idea-mvp');
  assert.equal(restored.record?.assessmentId, 'rubric-project-delivery');
  assert.equal(restored.record?.history.length, 1);
  assert.equal(restored.record?.history[0].assessmentId, 'rubric-project-context');
});

test('legacy rubric history without parent assessment identity remains readable', () => {
  const legacy = practical({ history: [{
    criterionId: 'retired-criterion',
    criterionVersion: 0,
    scaleId: 'old-scale',
    scaleVersion: 0,
    ratingId: 'legacy-rating',
    ratedAt: '2026-10-18T12:00:00.000Z',
  }] });
  const storage = mockStorage({
    [PRACTICAL_ASSESSMENTS_STORAGE_KEY]: JSON.stringify({ schemaVersion: 1, byTopic: { [legacy.topicSlug]: legacy } }),
  });

  const restored = createLearningRecordsStore(() => storage).getPracticalAssessment(legacy.topicSlug);
  assert.equal(restored.storageStatus, 'available');
  assert.equal(restored.record?.history[0].criterionId, 'retired-criterion');
  assert.equal(restored.record?.history[0].assessmentId, undefined);
});

test('blocked writes keep session records and honestly restore them when persistence recovers', () => {
  const map = new Map<string, string>();
  let blockWrites = true;
  const storage = {
    getItem(key: string) { return map.get(key) ?? null; },
    setItem(key: string, value: string) {
      if (blockWrites) throw new Error('QuotaExceededError');
      map.set(key, value);
    },
  };
  const store = createLearningRecordsStore(() => storage);
  const saved = store.saveQuizAttempt(attempt());
  assert.equal(saved.storageStatus, 'write-error');
  assert.equal(store.getQuizAttempts('project-idea-mvp').attempts.length, 1);
  const savedRubric = store.savePracticalAssessment(practical());
  assert.equal(savedRubric.storageStatus, 'write-error');
  assert.equal(store.getPracticalAssessment('project-idea-mvp').record?.ratings.length, 1);
  assert.equal(map.has(QUIZ_ATTEMPTS_STORAGE_KEY), false);
  assert.equal(map.has(PRACTICAL_ASSESSMENTS_STORAGE_KEY), false);

  blockWrites = false;
  store.saveQuizAttempt(attempt({ attemptId: 'attempt-2', submittedAt: '2026-10-19T12:10:00.000Z' }));
  assert.equal(store.getQuizAttempts('project-idea-mvp').storageStatus, 'available');
  assert.equal(JSON.parse(map.get(QUIZ_ATTEMPTS_STORAGE_KEY)!).byTopic['project-idea-mvp'].length, 2);
  store.savePracticalAssessment(practical({ updatedAt: '2026-10-19T12:10:00.000Z' }));
  assert.equal(store.getPracticalAssessment('project-idea-mvp').storageStatus, 'available');
  assert.equal(JSON.parse(map.get(PRACTICAL_ASSESSMENTS_STORAGE_KEY)!).byTopic['project-idea-mvp'].ratings.length, 1);
});

test('practical judgments stay isolated by stable Topic slug across reloads', () => {
  const storage = mockStorage();
  const store = createLearningRecordsStore(() => storage);
  store.savePracticalAssessment(practical());
  store.savePracticalAssessment(practical({
    topicSlug: 'discovery-grill-me',
    assessmentId: 'rubric-discovery-interview',
    criteria: [{ criterionId: 'decision-trace', criterionVersion: 1 }],
    ratings: [{ criterionId: 'decision-trace', criterionVersion: 1, scaleId: 'descriptive-three-level', scaleVersion: 1, ratingId: 'ready-for-review', ratedAt: '2026-10-19T12:10:00.000Z' }],
  }));

  const reloaded = createLearningRecordsStore(() => storage);
  assert.equal(reloaded.getPracticalAssessment('project-idea-mvp').record?.ratings[0].criterionId, 'problem-evidence');
  assert.equal(reloaded.getPracticalAssessment('discovery-grill-me').record?.ratings[0].criterionId, 'decision-trace');
});

test('malformed nested records remain untouched and are reported as invalid', () => {
  const malformed = JSON.stringify({ schemaVersion: 1, byTopic: { 'project-idea-mvp': [{ ...attempt(), answers: [{ questionId: 'q', questionVersion: 'old', selectedOptionId: 'a', correctness: 'correct' }] }] } });
  const storage = mockStorage({ [QUIZ_ATTEMPTS_STORAGE_KEY]: malformed, [PRACTICAL_ASSESSMENTS_STORAGE_KEY]: '{broken' });
  const store = createLearningRecordsStore(() => storage);
  assert.equal(store.getQuizAttempts('project-idea-mvp').storageStatus, 'invalid');
  assert.equal(store.getPracticalAssessment('project-idea-mvp').storageStatus, 'invalid');
  store.saveQuizAttempt(attempt());
  store.savePracticalAssessment(practical());
  assert.equal(storage.map.get(QUIZ_ATTEMPTS_STORAGE_KEY), malformed);
  assert.equal(storage.map.get(PRACTICAL_ASSESSMENTS_STORAGE_KEY), '{broken');
});

test('list snapshots keep quiz and practical storage failures distinct', () => {
  const storage = mockStorage({ [QUIZ_ATTEMPTS_STORAGE_KEY]: '{broken' });
  const snapshot = createLearningRecordsStore(() => storage).listLearningRecords();
  assert.equal(snapshot.quizStorageStatus, 'invalid');
  assert.equal(snapshot.practicalAssessmentStorageStatus, 'available');
  assert.equal(snapshot.storageStatus, 'invalid');
  assert.deepEqual(snapshot.quizAttempts, []);
  assert.deepEqual(snapshot.practicalAssessments, []);
});

test('shape-valid but impossible quiz records are rejected instead of restoring inaccurate scores', () => {
  const malformedRecords = [
    attempt({ correctCount: 2, score: 2 }),
    attempt({ answers: [
      { questionId: 'same-question', questionVersion: 1, selectedOptionId: 'a', correctness: 'correct' },
      { questionId: 'same-question', questionVersion: 1, selectedOptionId: 'b', correctness: 'incorrect' },
      { questionId: 'q-evidence', questionVersion: 1, selectedOptionId: null, correctness: 'unanswered' },
    ] }),
  ];
  for (const impossible of malformedRecords) {
    const raw = JSON.stringify({ schemaVersion: 1, byTopic: { 'project-idea-mvp': [impossible] } });
    const storage = mockStorage({ [QUIZ_ATTEMPTS_STORAGE_KEY]: raw });
    const store = createLearningRecordsStore(() => storage);
    assert.equal(store.getQuizAttempts('project-idea-mvp').storageStatus, 'invalid');
    store.saveQuizAttempt(attempt());
    assert.equal(storage.map.get(QUIZ_ATTEMPTS_STORAGE_KEY), raw);
  }
});

test('grades and retains an all-unanswered quiz attempt with score zero according to policy', () => {
  const storage = mockStorage();
  const store = createLearningRecordsStore(() => storage);
  const unansweredAttempt = attempt({
    attemptId: 'unanswered-attempt-1',
    answers: [
      { questionId: 'q-problem', questionVersion: 1, selectedOptionId: null, correctness: 'unanswered' },
      { questionId: 'q-scope', questionVersion: 1, selectedOptionId: null, correctness: 'unanswered' },
    ],
    correctCount: 0,
    incorrectCount: 0,
    unansweredCount: 2,
    score: 0,
    maxScore: 2,
  });
  const saved = store.saveQuizAttempt(unansweredAttempt);
  assert.equal(saved.storageStatus, 'available');
  assert.equal(saved.attempts.length, 1);
  assert.equal(saved.attempts[0].score, 0);
  assert.equal(saved.attempts[0].unansweredCount, 2);
  assert.equal(saved.attempts[0].correctCount, 0);
  assert.equal(saved.attempts[0].incorrectCount, 0);

  const reloaded = createLearningRecordsStore(() => storage);
  const restored = reloaded.getQuizAttempts('project-idea-mvp');
  assert.equal(restored.attempts.length, 1);
  assert.equal(restored.attempts[0].score, 0);
  assert.equal(restored.attempts[0].unansweredCount, 2);
  assert.deepEqual(restored.attempts[0].answers.map((a) => a.correctness), ['unanswered', 'unanswered']);
});

test('quiz attempts with different offsets sort by instant without rewriting the saved document on read', () => {
  const earlier = attempt({ attemptId: 'earlier-offset', submittedAt: '2026-12-20T14:05:00+02:00' });
  const later = attempt({ attemptId: 'later-utc', submittedAt: '2026-12-20T12:10:00Z' });
  const sameInstant = attempt({ attemptId: 'later-offset', submittedAt: '2026-12-20T13:10:00+01:00' });
  const original = JSON.stringify({ schemaVersion: 1, byTopic: { [earlier.topicSlug]: [later, earlier] } });
  const storage = mockStorage({ [QUIZ_ATTEMPTS_STORAGE_KEY]: original });
  const store = createLearningRecordsStore(() => storage);
  assert.deepEqual(store.getQuizAttempts(earlier.topicSlug).attempts, [earlier, later]);
  assert.equal(storage.getItem(QUIZ_ATTEMPTS_STORAGE_KEY), original);
  assert.deepEqual(store.saveQuizAttempt(sameInstant).attempts, [earlier, later, sameInstant]);
  assert.deepEqual(createLearningRecordsStore(() => storage).getQuizAttempts(earlier.topicSlug).attempts, [earlier, later, sameInstant]);
});

test('recovering a failed rubric write merges disjoint criteria and stops on the same criterion conflict', () => {
  const storage = mockStorage();
  let blocked = false;
  const session = createLearningRecordsStore(() => ({
    getItem: storage.getItem,
    setItem(key, value) { if (blocked) throw Error('quota'); storage.setItem(key, value); },
  }));
  const other = createLearningRecordsStore(() => storage);
  const base = practical({ criteria: [...practical().criteria, { criterionId: 'scope', criterionVersion: 1 }] });
  const rating = (criterionId: string, ratingId: string, minute: string) => ({
    ...base.ratings[0], criterionId, ratingId, ratedAt: '2026-10-19T12:' + minute + ':00.000Z',
  });
  const edited = (ratings: PracticalAssessmentRecord['ratings'], minute: string) => ({
    ...base, ratings, updatedAt: '2026-10-19T12:' + minute + ':00.000Z',
  });
  other.savePracticalAssessment(base);
  blocked = true;
  const pending = rating('problem-evidence', 'ready-for-review', '10');
  assert.equal(session.savePracticalAssessment(edited([pending], '10')).storageStatus, 'write-error');
  const remoteScope = rating('scope', 'in-progress', '11');
  other.savePracticalAssessment(edited([...base.ratings, remoteScope], '11'));
  blocked = false;
  const merged = session.getPracticalAssessment(base.topicSlug);
  assert.equal(merged.storageStatus, 'available');
  assert.deepEqual(merged.record?.ratings, [pending, remoteScope]);
  assert.deepEqual(other.getPracticalAssessment(base.topicSlug).record?.ratings, [pending, remoteScope]);

  blocked = true;
  // A clear in this session must not silently erase the concurrently revised rating.
  session.savePracticalAssessment(edited([remoteScope], '12'));
  const remoteProblem = rating('problem-evidence', 'not-yet', '13');
  other.savePracticalAssessment(edited([remoteProblem, remoteScope], '13'));
  const disk = storage.map.get(PRACTICAL_ASSESSMENTS_STORAGE_KEY);
  blocked = false;
  const conflict = session.getPracticalAssessment(base.topicSlug);
  assert.equal(conflict.storageStatus, 'write-error');
  assert.equal(conflict.recoveryConflict, true);
  assert.deepEqual(conflict.record?.ratings, [remoteScope]);
  assert.equal(storage.map.get(PRACTICAL_ASSESSMENTS_STORAGE_KEY), disk);
  // Editing the session again doesn't remove the guard or overwrite disk.
  session.savePracticalAssessment(edited([rating('scope', 'ready-for-review', '14')], '14'));
  assert.equal(storage.map.get(PRACTICAL_ASSESSMENTS_STORAGE_KEY), disk);
  assert.equal(session.getPracticalAssessment(base.topicSlug).recoveryConflict, true);
  assert.deepEqual(other.getPracticalAssessment(base.topicSlug).record?.ratings, [remoteProblem, remoteScope]);
});

test('recovery never replaces a changed rubric edition or a record from an unknown read baseline', () => {
  for (const unknown of [false, true]) {
    const storage = mockStorage();
    let blocked = false;
    const first = createLearningRecordsStore(() => ({
      getItem(key) { if (unknown && blocked) throw Error('read blocked'); return storage.getItem(key); },
      setItem(key, value) { if (blocked) throw Error('quota'); storage.setItem(key, value); },
    }));
    const other = createLearningRecordsStore(() => storage);
    const base = practical();
    other.savePracticalAssessment(base);
    blocked = true;
    first.savePracticalAssessment(practical({ ratings: [] }));
    other.savePracticalAssessment(practical({ assessmentVersion: 2, scaleVersion: 2, ratings: [] }));
    const persisted = storage.map.get(PRACTICAL_ASSESSMENTS_STORAGE_KEY);
    blocked = false;
    assert.equal(first.getPracticalAssessment(base.topicSlug).recoveryConflict, true);
    assert.equal(storage.map.get(PRACTICAL_ASSESSMENTS_STORAGE_KEY), persisted);
    assert.equal(other.getPracticalAssessment(base.topicSlug).record?.history.length, 1);
  }
});

test('the read-only export retains pending quiz and practical records without retrying either key', () => {
  const backing = mockStorage();
  let blocked = true;
  const writes: string[] = [];
  const store = createLearningRecordsStore(() => ({
    getItem: backing.getItem,
    setItem(key, value) {
      if (blocked) throw Error('Synthetic quota failure');
      writes.push(key);
      backing.setItem(key, value);
    },
  }));
  assert.equal(store.saveQuizAttempt(attempt()).storageStatus, 'write-error');
  assert.equal(store.savePracticalAssessment(practical()).storageStatus, 'write-error');
  blocked = false;
  const exported = store.listLearningRecordsForExport();
  assert.equal(exported.quizStorageStatus, 'write-error');
  assert.equal(exported.practicalAssessmentStorageStatus, 'write-error');
  assert.deepEqual(exported.quizAttempts, [attempt()]);
  assert.deepEqual(exported.practicalAssessments, [practical()]);
  assert.deepEqual(writes, []);
  assert.equal(backing.getItem(QUIZ_ATTEMPTS_STORAGE_KEY), null);
  assert.equal(backing.getItem(PRACTICAL_ASSESSMENTS_STORAGE_KEY), null);
  // A subsequent normal refresh is still allowed to recover those saves.
  assert.equal(store.listLearningRecords().storageStatus, 'available');
  assert.deepEqual(writes, [QUIZ_ATTEMPTS_STORAGE_KEY, PRACTICAL_ASSESSMENTS_STORAGE_KEY]);
});

test('export rechecks each learning key and keeps a conflicting practical edit unconfirmed', () => {
  const backing = mockStorage();
  let blocked = false, readBlocked = false;
  const writes: string[] = [];
  const first = createLearningRecordsStore(() => ({
    getItem(key) {
      if (key === QUIZ_ATTEMPTS_STORAGE_KEY && readBlocked) throw Error('Synthetic read failure');
      return backing.getItem(key);
    },
    setItem(key, value) {
      if (blocked) throw Error('Synthetic quota failure');
      writes.push(key);
      backing.setItem(key, value);
    },
  }));
  first.saveQuizAttempt(attempt());
  const base = practical();
  first.savePracticalAssessment(base);
  blocked = true;
  const pending = practical({
    ratings: [{ ...base.ratings[0], ratingId: 'not-yet', ratedAt: '2026-10-19T12:10:00.000Z' }],
    updatedAt: '2026-10-19T12:10:00.000Z',
  });
  first.savePracticalAssessment(pending);
  const other = createLearningRecordsStore(() => backing);
  const otherRecord = practical({
    ratings: [{ ...base.ratings[0], ratingId: 'ready-with-evidence', ratedAt: '2026-10-19T12:20:00.000Z' }],
    updatedAt: '2026-10-19T12:20:00.000Z',
  });
  other.savePracticalAssessment(otherRecord);
  const persisted = backing.getItem(PRACTICAL_ASSESSMENTS_STORAGE_KEY);
  blocked = false;
  readBlocked = true;
  writes.length = 0;
  const exported = first.listLearningRecordsForExport();
  assert.equal(exported.quizStorageStatus, 'read-error');
  assert.equal(exported.practicalAssessmentStorageStatus, 'write-error');
  assert.deepEqual(exported.quizAttempts, [attempt()]);
  assert.equal(exported.practicalAssessments[0].ratings[0].ratingId, 'not-yet');
  assert.deepEqual(writes, []);
  assert.equal(backing.getItem(PRACTICAL_ASSESSMENTS_STORAGE_KEY), persisted);
  // A real recovery attempt still detects the same-record conflict.
  const recovery = first.getPracticalAssessment(base.topicSlug);
  assert.equal(recovery.recoveryConflict, true);
  assert.equal(recovery.recoveryStoredRecord?.ratings[0].ratingId, 'ready-with-evidence');
  assert.equal(backing.getItem(PRACTICAL_ASSESSMENTS_STORAGE_KEY), persisted);
});
