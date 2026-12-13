import assert from 'node:assert/strict';
import test from 'node:test';
import { getAllTopics } from '@/src/lib/topicRegistry';
import { DIAGRAM_PERSPECTIVES, getTopicDiagramSources, getTopicMermaidDiagram } from './diagramEngine';

test('prepared reader sources match every requested perspective in the authored diagram catalog', () => {
  const topics = getAllTopics().filter(topic => topic.diagramCount > 0);
  assert.ok(topics.length > 0);
  for (const topic of topics) {
    const sources = getTopicDiagramSources(topic);
    assert.deepEqual(Object.keys(sources), DIAGRAM_PERSPECTIVES.map(item => item.id));
    for (const { id } of DIAGRAM_PERSPECTIVES) {
      assert.equal(sources[id], getTopicMermaidDiagram(topic, id));
      assert.ok(sources[id].trim());
    }
  }
});
