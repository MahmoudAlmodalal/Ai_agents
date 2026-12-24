import test from 'node:test';
import assert from 'node:assert/strict';
import { getAllTopics } from '@/src/lib/topicRegistry';
import { buildLabSourcePack, buildLabSourcePackFiles, NEXT_LAYOUT_SOURCE_PACK } from './buildLabSourcePacks';

test('the layout pack includes exactly four named files plus instructions and fails closed', () => {
  const topic = getAllTopics().find(topic => topic.slug === NEXT_LAYOUT_SOURCE_PACK.slug)!;
  const pack = buildLabSourcePack(topic.slug, topic.htmlContent);
  assert.ok(pack);
  assert.deepEqual(buildLabSourcePackFiles(pack).map(file => file.path), ['README.md', ...NEXT_LAYOUT_SOURCE_PACK.files.map(file => file.path)]);
  assert.ok(pack.sources[2].contents.includes('href="/layout-lab/two"'));
  assert.ok(pack.sources[3].contents.includes('href="/layout-lab/one"'));
  for (const file of NEXT_LAYOUT_SOURCE_PACK.files) {
    assert.equal(buildLabSourcePack(topic.slug, topic.htmlContent.replace(`id="${file.id}"`, 'id="missing"')), null);
    assert.equal(buildLabSourcePack(topic.slug, topic.htmlContent.replace(`<span class="code-lang">${file.path}</span>`, '<span class="code-lang">wrong</span>')), null);
  }
  assert.equal(buildLabSourcePack('unreviewed', topic.htmlContent), null);
});
