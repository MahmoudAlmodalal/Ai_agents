import assert from 'node:assert/strict';
import test from 'node:test';
import { PROMPT_BUILD_STEPS } from '../promptLibrary';
import { buildStudioCatalog } from './catalog.server';
import type { StudioTemplate } from './template';

const fixture: StudioTemplate = {
  id: 'first', version: 1, stage: 'idea', category: 'analysis',
  goal: 'فهم المشكلة', body: 'حلّل {{idea}}',
  fields: [{ key: 'idea', label: 'الفكرة', required: true }],
  constraints: 'لا تكتب كودًا', output: 'سؤال', check: 'هل يمكنني الإجابة؟',
  source: 'مسودة أصلية', lessons: ['project-idea-mvp'],
};

test('studio catalogue resolves library references to plain data without renumbering', () => {
  const { body, ...metadata } = fixture;
  const original = PROMPT_BUILD_STEPS[0];
  const source = { ...metadata, fields: [], id: 'source', sourceSlug: original.slug };
  const records = buildStudioCatalog([fixture, source]);
  assert.deepEqual(records, JSON.parse(JSON.stringify(records)));
  assert.equal(records.length, 2);
  assert.equal(records[1].body, original.body);
  assert.equal(records[1].sourceHref, '/prompts/' + original.slug);
  assert.throws(() => buildStudioCatalog([{ ...source, sourceSlug: 'unknown' }]));
  assert.throws(() => buildStudioCatalog([source, { ...source, id: 'another-tool' }]));
  assert.throws(() => buildStudioCatalog([{ ...metadata, fields: [], body: original.body }]));
  assert.deepEqual(PROMPT_BUILD_STEPS.map(step => step.buildOrder), Array.from({ length: 34 }, (_, i) => i + 1));
});

test('duplicate identities, equivalent texts, invalid references and field drift fail at build time', () => {
  const cases = [
    { id: 'first', body: 'صف {{idea}}' }, { body: '  حلّل\n\t {{idea}} ' },
    { body: 'حلّل {{other}}' }, { body: 'حلّل {{idea}} {{}}' }, { fields: [] },
    { fields: [...fixture.fields, ...fixture.fields] }, { lessons: [] }, { lessons: ['unknown'] },
    { stage: 'unknown' }, { version: 0 }, { sourceSlug: PROMPT_BUILD_STEPS[0].slug },
  ];
  for (const patch of cases) {
    assert.throws(() => buildStudioCatalog([fixture, {
      ...fixture, id: 'another', body: 'ناقش {{idea}}', ...patch,
    } as StudioTemplate]), /قالب الاستوديو/);
  }
});
