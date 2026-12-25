import test from 'node:test';
import assert from 'node:assert/strict';
import { getAllTopics } from './topicRegistry';
import { outputReviewUses, outputPathTokens, REVIEWED_OUTPUT_USE_SOURCES } from './outputReviewUses';

test('reviewed output use map has unique exact producers and covers every later explicit reference in the current syllabus', () => {
  const all = getAllTopics();
  const rows = all.flatMap(t => outputReviewUses(t, all).map(group => [t, group] as const));
  assert.equal(rows.length, 20);
  assert.equal(rows.reduce((sum, [, group]) => sum + group.lessons.length, 0), 72);
  assert.equal(new Set(REVIEWED_OUTPUT_USE_SOURCES.map(([file]) => file)).size, 20);
  for (const [file, number, slug] of REVIEWED_OUTPUT_USE_SOURCES) {
    const owners = all.filter(t => t.outputs.some(output => outputPathTokens(output).includes(file)));
    assert.deepEqual(owners.map(t => [t.number, t.slug]), [[number, slug]]);
  }
  for (const target of all) for (const p of target.prerequisites) for (const file of outputPathTokens(p)) {
    const owners = all.filter(t => t.outputs.some(output => outputPathTokens(output).includes(file)));
    if (owners.length !== 1 || Number(owners[0].number) >= Number(target.number)) continue;
    assert.ok(rows.some(([t, group]) => t.slug === owners[0].slug && group.path === file && group.lessons.some(l => l.slug === target.slug)));
  }
});

test('only actually included later canonical topics are linked, without guessing from bare mentions or a partial archive', () => {
  const all = getAllTopics();
  const prd = all.find(t => t.slug === 'prd-specification')!;
  const srs = all.find(t => t.slug === 'srs')!;
  const domain = all.find(t => t.slug === 'conceptual-domain-model')!;
  const groups = outputReviewUses(prd, [domain, prd, srs]);
  assert.deepEqual(groups.map(g => [g.path, g.lessons.map(l => l.slug)]), [
    ['docs/PRD.md', ['srs', 'conceptual-domain-model']], ['docs/PRD_REVIEW.md', ['srs']],
  ]);
  assert.deepEqual(outputReviewUses(prd, [prd]), []);
  assert.deepEqual(outputReviewUses({ ...prd, outputs: [] }, all), []);
  const stitch = all.find(t => t.slug === 'stitch-reference-screen')!;
  assert.ok(!outputReviewUses(stitch, all).some(g => g.path === 'docs/STITCH_SCREEN_REFERENCES.md'));
  for (const text of ['PRD.md', 'docs/PRD.md.bak', 'other/docs/PRD.md', '/DESIGN.md', 'docs/DESIGN.md', 'https://example.test/docs/PRD.md']) {
    assert.ok(!outputPathTokens(text).includes('docs/PRD.md') && !outputPathTokens(text).includes('DESIGN.md'), text);
  }
});
