import test from 'node:test';
import assert from 'node:assert/strict';
import { getAllTopics } from '@/src/lib/topicRegistry';
import { buildLabSourcePack, buildLabSourcePackFiles, NEXT_LAYOUT_SOURCE_PACK, REACT_ROW_SOURCE_PACK, NEXT_PUBLIC_SOURCE_PACK } from './buildLabSourcePacks';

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

test('each one-page pack selects only its named complete JSX, never an adjacent snippet or command block', () => {
  const topics = getAllTopics();
  for (const entry of [REACT_ROW_SOURCE_PACK, NEXT_PUBLIC_SOURCE_PACK]) {
    const topic = topics.find(topic => topic.slug === entry.slug)!;
    const pack = buildLabSourcePack(topic.slug, topic.htmlContent);
    assert.ok(pack);
    assert.deepEqual(buildLabSourcePackFiles(pack).map(file => file.path), ['README.md', 'app/page.jsx']);
    assert.match(pack.sources[0].contents, /export default function Page\(\)/);
    assert.doesNotMatch(pack.sources[0].contents, /^\/\/ Counterexample|npm run build/);
    assert.equal(buildLabSourcePack(topic.slug, topic.htmlContent.replace(entry.header, 'wrong')), null);
    assert.equal(buildLabSourcePack(topic.slug, topic.htmlContent.replace(`<!-- reader-example-return:${entry.anchor} -->`, `<pre><code>extra block</code></pre><!-- reader-example-return:${entry.anchor} -->`)), null);
  }
});
