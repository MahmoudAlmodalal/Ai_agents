import assert from 'node:assert/strict';
import test from 'node:test';
import { reviewCatalog } from './reviewCatalog';
import { selectQuestions } from './reviewQuestions';
import { getAllTopicLearningContent } from './learningContent';

const catalog = reviewCatalog();

test('review samples zero, one and six, deduplicates and repeats a seed deterministically', () => {
  const pool = catalog.slice(0, 6);
  assert.equal(pool.length, 6);
  const filters = pool.map(q => q.slug);
  assert.deepEqual(selectQuestions(pool, [], 1), []);
  assert.deepEqual(selectQuestions([pool[0], pool[0]], filters, 1), [pool[0]]);
  const first = selectQuestions(pool, filters, 137, 5);
  assert.deepEqual(first, selectQuestions(pool, filters, 137, 5));
  assert.equal(new Set(first.map(q => q.key)).size, 5);
  assert.deepEqual(pool, catalog.slice(0, 6));
});

test('question evidence, owner policy, objective references and explanations are mandatory', () => {
  const lesson = structuredClone(getAllTopicLearningContent()[0]);
  const q = lesson.quiz.questions[0];
  lesson.quiz.questions = [q];
  assert.equal(reviewCatalog([lesson]).length, 1);
  assert.equal(reviewCatalog([lesson])[0].href, '/learn/' + lesson.topicSlug + '#review-' + q.objectiveId);
  for (const change of [{ explanation: ' ' }, { objectiveId: 'missing' }, { reviewEvidence: [] },
    { reviewEvidence: [{ ...q.reviewEvidence[0], outcome: 'not-run' as const }] }]) {
    lesson.quiz.questions = [{ ...q, ...change }];
    assert.deepEqual(reviewCatalog([lesson]), []);
  }
  lesson.quiz.questions = [q];
  lesson.quiz.scoringPolicy.approval = { state: 'proposed', approvedBy: null, approvedAt: null, decisionReference: null };
  assert.deepEqual(reviewCatalog([lesson]), []);
});
