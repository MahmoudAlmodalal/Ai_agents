import test from 'node:test';
import assert from 'node:assert/strict';
import { getAllTopics } from '@/src/lib/topicRegistry.ts';
import { TOPIC_METADATA } from './topicMetadata.generated.ts';

test('generated topic metadata stays in exact parity with the content registry', () => {
  const topics = getAllTopics();
  assert.equal(topics.length, 58);
  assert.equal(TOPIC_METADATA.length, topics.length);
  const byId = new Map(TOPIC_METADATA.map((summary) => [summary.id, summary]));
  for (const { htmlContent, ...summary } of topics) {
    assert.ok(htmlContent.length > 0, `${summary.id} keeps its lesson body in the registry`);
    assert.deepEqual(byId.get(summary.id), summary, `${summary.id} metadata matches the registry`);
  }
});
