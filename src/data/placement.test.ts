import assert from 'node:assert/strict';
import test from 'node:test';
import { PRODUCTION_LESSONS, productionLessonPath } from './productionTrack';
import { PLACEMENT, UNKNOWN, recommendStart } from './placement';
import { getLearningStageSummaries } from '../lib/learningStageMap';
import { getTopicBySlug } from '../lib/topicRegistry';

const stages = getLearningStageSummaries();
const starts = stages.map(stage => ({
  stage: stage.stageNumber, title: stage.shortTitle, href: '/learn/' + stage.firstTopic.slug,
}));
starts.push({ stage: 'production', title: 'إنتاج', href: productionLessonPath(PRODUCTION_LESSONS[0].number) });
const all = Object.fromEntries(PLACEMENT.map(q => [q.id, q.correct]));

test('two unique, explained situations per stage and a valid lesson for each gap', () => {
  assert.equal(new Set(PLACEMENT.map(q => q.id)).size, 12);
  for (const stage of stages) {
    const pair = PLACEMENT.filter(q => q.stage === stage.stageNumber);
    assert.equal(pair.length, 2);
    for (const q of pair) {
      assert.ok(q.choices[q.correct] && q.explanation.trim());
      assert.equal(new Set(q.choices).size, 3);
      const result = recommendStart({ ...all, [q.id]: (q.correct + 1) % 3 }, starts);
      assert.equal(result.wrong, 1);
      assert.equal(result.start.href, '/learn/' + getTopicBySlug(stage.startSlug)!.slug);
    }
  }
});

test('skips and uncertainty do not count as mistakes, all correct points to production', () => {
  for (const answers of [{}, Object.fromEntries(PLACEMENT.map(q => [q.id, UNKNOWN]))]) {
    const result = recommendStart(answers, starts);
    assert.equal(result.start.stage, '01');
    assert.equal(result.missing, 12);
    assert.equal(result.wrong, 0);
  }
  assert.equal(recommendStart(all, starts).start.href, '/learn/production/14');
});
