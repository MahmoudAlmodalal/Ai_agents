import assert from 'node:assert/strict';
import test from 'node:test';
import { PRODUCTION_SUPPLEMENT_READER_ENTRIES, PRODUCTION_SUPPLEMENT_READER_RESOURCE, renderProductionSupplementReader } from './productionSupplementReader';

test('offline reader includes all seven exact sources and expected outputs without scripts or external navigation', () => {
  assert.equal(PRODUCTION_SUPPLEMENT_READER_ENTRIES.length, 7);
  assert.equal(PRODUCTION_SUPPLEMENT_READER_RESOURCE.anchors.length, 7);
  const publicGuide = renderProductionSupplementReader(true,true);
  const personalGuide = renderProductionSupplementReader(false,false);
  for (const html of [publicGuide, personalGuide]) {
    assert.doesNotMatch(html, /<script\b|href="https?:|<iframe\b|<form\b/);
    assert.equal(html.match(/data-lab-source>/g)?.length, 7);
    assert.equal(html.match(/data-lab-output>/g)?.length, 7);
    for (const item of PRODUCTION_SUPPLEMENT_READER_ENTRIES) {
      assert.match(html, new RegExp(`id="${item.readerAnchor}" tabindex="-1"`));
      assert.ok(html.includes(`href="./${item.resource.filename}"`));
      assert.ok(item.source && item.output && item.reviewHint);
    }
  }
  assert.ok(publicGuide.includes('../../index.html#archive-production-supplements'));
  assert.ok(!personalGuide.includes('../../index.html'));
  assert.match(publicGuide,/href="\.\.\/\.\.\/course\/topics\/project-operations-runbook\/lesson\.html#restore-id-history-proof"/);
  assert.doesNotMatch(personalGuide,/href="[^"]*#restore-id-history-proof/);
  assert.match(personalGuide,/مختبر تاريخ المعرّفات في الموضوع 55 غير مرفق/);
});
