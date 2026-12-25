import test from 'node:test';
import assert from 'node:assert/strict';
import { getAllTopics } from './topicRegistry';
import { explicitPrerequisiteTopics } from './prerequisiteReferences';
import { explicitDocumentPaths, prerequisiteDocumentReferences, PREREQUISITE_DOCUMENT_SOURCES } from './prerequisiteDocuments';

test('the reviewed filename map exactly matches sole authored output owners and unnumbered rows', () => {
  const all = getAllTopics();
  const paths = new Set<string>();
  let locations = 0;
  for (const topic of all) for (const prose of topic.prerequisites) {
    if (explicitPrerequisiteTopics(prose).length) continue;
    for (const path of explicitDocumentPaths(prose)) {
      const owners = all.filter(t => t.outputs.some(output => explicitDocumentPaths(output).includes(path)));
      if (owners.length !== 1 || owners[0].slug === topic.slug) continue;
      const ref = PREREQUISITE_DOCUMENT_SOURCES.find(entry => entry[0] === path);
      assert.deepEqual(ref, [path, owners[0].number, owners[0].slug]);
      paths.add(path);
      locations++;
    }
  }
  assert.equal(paths.size, 13);
  assert.equal(PREREQUISITE_DOCUMENT_SOURCES.length, paths.size);
  assert.equal(locations, 40);
  for (const [path, number, slug] of PREREQUISITE_DOCUMENT_SOURCES) {
    const owners = all.filter(t => t.outputs.some(output => explicitDocumentPaths(output).includes(path)));
    assert.deepEqual(owners.map(t => [t.number, t.slug]), [[number, slug]]);
  }
});

test('document links require exact paths and never use bare names, numbered rows, backups or ambiguous owners', () => {
  const all = getAllTopics();
  const p = 'وثيقة docs/PRD.md ورحلة docs/user-flow.md';
  assert.deepEqual(prerequisiteDocumentReferences(p, all, '09').map(ref => [ref.path, ref.number, ref.topic?.slug]), [
    ['docs/PRD.md', '03', 'prd-specification'], ['docs/user-flow.md', '08', 'user-flow-modeling'],
  ]);
  assert.deepEqual(prerequisiteDocumentReferences('docs/PRD.md (الموضوع 03)', all, '09'), []);
  for (const text of ['PRD.md', 'docs/PRD.md.bak', '/docs/PRD.md', 'other/docs/PRD.md', 'docs/prd.md', 'https://example.test/docs/PRD.md', 'docs/STITCH_SCREEN_REFERENCES.md', 'README.md', 'docs/UNKNOWN.md']) {
    assert.deepEqual(prerequisiteDocumentReferences(text, all, '09'), [], text);
  }
  assert.deepEqual(prerequisiteDocumentReferences('docs/PRD.md', all, '03'), []);
  const onlyFlow = all.filter(t => t.slug === 'user-flow-modeling');
  assert.deepEqual(prerequisiteDocumentReferences(p, onlyFlow, '09').map(ref => [ref.number, ref.topic?.slug ?? null]), [['03', null], ['08', 'user-flow-modeling']]);
  assert.deepEqual(prerequisiteDocumentReferences('docs/PRD.md', all.map(t => t.slug === 'prd-specification' ? { ...t, outputs: [] } : t), '09').map(ref => ref.topic), [null]);
});
