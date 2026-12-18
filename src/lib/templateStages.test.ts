import assert from 'node:assert/strict';
import test from 'node:test';
import { REFERENCE_TEMPLATES } from '@/src/data/reference-templates';
import { getTopicBySlug } from '@/src/lib/topicRegistry';
import { findReferenceTemplates, normalizePastedTemplateFilename, REFERENCE_TEMPLATE_GROUPS, referenceCardId } from './templateStages';

test('template stages keep all fourteen original references once and in project order', () => {
  const groups = REFERENCE_TEMPLATE_GROUPS;
  assert.deepEqual(groups.map(({ id, templates }) => [id, templates.length]), [
    ['template-discovery', 4], ['template-modeling', 5], ['template-interface', 2], ['template-build', 3],
  ]);
  assert.deepEqual(groups.flatMap(({ templates }) => templates), REFERENCE_TEMPLATES);
  assert.equal(new Set(groups.flatMap(({ templates }) => templates.map(({ name }) => name))).size, 14);
  assert.equal(new Set(REFERENCE_TEMPLATES.map(template => referenceCardId(template.id))).size, 14);
  assert.ok(groups.every(({ cue, firstStep }) => cue.length > 0 && firstStep.length > 0));
  for (const template of REFERENCE_TEMPLATES) {
    assert.equal(getTopicBySlug(template.topic)?.slug, template.topic);
  }
});

test('template shortcuts match Arabic aliases, technical spelling and local digit sets', () => {
  assert.equal(findReferenceTemplates('جَـرد الشّاشات')[0]?.id, 'screen-inventory');
  assert.equal(findReferenceTemplates('DESIGN.md')[0]?.id, 'design-md');
  assert.equal(findReferenceTemplates('E.R.D.')[0]?.id, 'erd-review');
  assert.deepEqual(findReferenceTemplates('PRD ٢٧').map(result => result.id), ['prd']);
  assert.deepEqual(findReferenceTemplates('PRD ۲۷').map(result => result.id), ['prd']);
  assert.deepEqual(findReferenceTemplates(''), []);
  assert.deepEqual(findReferenceTemplates('xyz-not-a-template'), []);
});

test('filename normalization accepts only whole names with surrounding quote or direction marks', () => {
  for (const wrapper of ['`RUNBOOK.md`', '"RUNBOOK.md"', "'RUNBOOK.md'", '«RUNBOOK.md»', '“RUNBOOK.md”', '‘RUNBOOK.md’', '\u200f\u2066RUNBOOK.md\u2069']) {
    assert.equal(normalizePastedTemplateFilename('  ' + wrapper + '  '), 'runbook.md');
  }
  assert.equal(normalizePastedTemplateFilename('«\u2066docs/TEST_RESULTS.md\u2069»'), 'docs/test_results.md');
  for (const fragment of ['“runbook.md»', 'https://example.invalid/runbook.md', 'افتح runbook.md', 'run\u200fbook.md', 'runbook.md\u202e', 'runbook.md?x=1', '«»', '']) {
    assert.equal(normalizePastedTemplateFilename(fragment), null);
  }
});

test('only punctuation outside a complete quoted filename is optional', () => {
  for (const value of ['«RUNBOOK.md»،', '“runbook.md”؟', '«runbook.md»\u200f؛', '`runbook.md`.']) {
    assert.equal(normalizePastedTemplateFilename(value), 'runbook.md');
  }
  for (const value of ['runbook.md،', '«runbook.md،»', '“runbook.md»؟', '«runbook.md»، شرح', '«runbook.md» «case-study.md»؟', '«https://example.invalid/runbook.md»،']) {
    assert.equal(normalizePastedTemplateFilename(value), null);
  }
  assert.equal(normalizePastedTemplateFilename('«runbook.md.old»،'), 'runbook.md.old');
});
