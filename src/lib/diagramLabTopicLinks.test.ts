import assert from 'node:assert/strict';
import test from 'node:test';
import { getAllDiagramLabItems } from '../data/diagram-lab';
import { getDiagramTopicLinks, resolveDiagramTopicLink } from './diagramLabTopicLinks';
import { getTopicBySlug } from './topicRegistry';

test('diagram lab link projection contains just the eight canonical public link records', () => {
  const items = getAllDiagramLabItems();
  const links = getDiagramTopicLinks();
  assert.deepEqual(Object.keys(links), items.map(item => item.id));
  for (const item of items) {
    const topic = getTopicBySlug(item.topicSlug);
    assert.ok(topic, item.id);
    const link = links[item.id];
    assert.deepEqual(Object.keys(link).sort(), ['isAvailable', 'sequencePosition', 'slug', 'statusText', 'title', 'url']);
    assert.equal(link.isAvailable, true);
    assert.equal(link.slug, topic.slug);
    assert.equal(link.title, topic.title);
    assert.equal(link.sequencePosition, topic.sequencePosition ?? item.expectedSequencePosition);
    assert.equal(link.url, '/learn/' + topic.slug);
    assert.equal(link.statusText, topic.publicationStatus === 'unified-complete' ? 'مسار موحد مكتمل ✓' : 'بانتظار استكمال التوحيد');
  }
  const unknown = { ...items[0], topicSlug: 'not-a-real-lesson' };
  assert.equal(resolveDiagramTopicLink(unknown).isAvailable, false);
  assert.equal(resolveDiagramTopicLink(unknown).url, '#');
});
