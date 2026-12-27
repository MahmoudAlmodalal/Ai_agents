import assert from 'node:assert/strict';
import { test } from 'node:test';
import { getAllTopics } from '@/src/lib/topicRegistry';
import { getPracticeSession } from '@/src/lib/learningSessions';
import { getTopicLearningContent } from '@/src/lib/learningContent';
import { LESSON_CHECKPOINTS, PRODUCTION_CHECKPOINTS } from '../learning/checkpoints';
import { PRODUCTION_LESSONS } from '../productionTrack';
import { PRACTICE_INDEX, practicePath, practicesAt } from './practiceIndex';
import { PRACTICE_LESSONS } from './practiceLessons';

const topics = getAllTopics();

test('each core topic and production lecture has its own prediction, solution and transfer task', () => {
  assert.deepEqual(Object.keys(LESSON_CHECKPOINTS), topics.map(topic => topic.slug));
  assert.deepEqual(Object.keys(PRODUCTION_CHECKPOINTS).map(Number), PRODUCTION_LESSONS.map(lesson => lesson.number));
  const core = topics.map(topic => getTopicLearningContent(topic.slug)!.checkpoint!);
  const workshops = Object.values(PRODUCTION_CHECKPOINTS);
  for (const {topic} of workshops) assert.ok(topics.some(item => item.slug === topic));
  const checks = [...core, ...workshops];
  for (const key of ['example', 'question', 'answer', 'project'] as const) {
    assert.equal(new Set(checks.map(item => item[key])).size, checks.length);
    assert.ok(checks.every(item => item[key].trim().length > 15));
  }
});

test('twelve practice sessions sit at the intended boundaries without displacing core lessons', () => {
  assert.equal(topics.length, 58);
  assert.deepEqual(topics.flatMap(topic => practicesAt(topic.number)), PRACTICE_INDEX);
  assert.deepEqual(PRACTICE_INDEX.map(item => item.after), [0,2,4,17,23,24,26,27,33,37,45,49]);
  assert.deepEqual(Object.keys(PRACTICE_LESSONS), PRACTICE_INDEX.map(item => item.slug));
  for (const item of PRACTICE_INDEX) {
    const session = getPracticeSession(item.slug, topics)!;
    assert.equal(session.route, practicePath(item));
    assert.equal(session.previous, topics[item.after - 1]);
    assert.equal(session.next, topics[item.after]);
    assert.ok(!topics.some(topic => topic.slug === item.slug));
    const lesson = PRACTICE_LESSONS[item.slug];
    assert.ok(lesson.solution && lesson.transfer && lesson.check && lesson.steps.length === 3);
  }
  assert.equal(getPracticeSession('unknown', topics), undefined);
});
