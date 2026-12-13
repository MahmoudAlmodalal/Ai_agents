import assert from 'node:assert/strict';
import test from 'node:test';
import { getAllTopics } from './topicRegistry';
import { toHomeCatalogTopic } from './homeCatalog';
import { buildTopicSearchFields, stripHtml, topicMatches } from '@/src/utils/searchUtils';

test('the home projection keeps exact searchable and reading-aloud text without carrying authored HTML', () => {
  const topics = getAllTopics();
  for (const original of topics) {
    const item = toHomeCatalogTopic(original);
    assert.equal(Object.hasOwn(item, 'htmlContent'), false);
    assert.equal(item.searchBody, stripHtml(original.htmlContent));
    assert.equal(item.searchBody.slice(0, 1500), stripHtml(original.htmlContent).slice(0, 1500));
    assert.equal(item.slug, original.slug);
    assert.equal(item.id, original.id);
    assert.equal(item.goal, original.goal);
    assert.deepEqual(item.outputs, original.outputs);
    assert.deepEqual(item.checklist, original.checklist);
  }
  for (const query of ['TOKEN_UNDECIDED', 'QA-07', 'E.R.D.', 'مشكلة تخمة المهارات']) {
    const matches = (body: (topic: typeof topics[number]) => string) => topics
      .filter(topic => topicMatches(query, buildTopicSearchFields([
        topic.title, topic.subtitle, topic.slug, topic.stageTag, topic.summary, topic.tags.join(' '), body(topic),
      ]))).map(topic => topic.slug);
    assert.deepEqual(matches(topic => toHomeCatalogTopic(topic).searchBody), matches(topic => stripHtml(topic.htmlContent)));
  }
});
