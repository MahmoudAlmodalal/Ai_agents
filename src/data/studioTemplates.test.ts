import assert from 'node:assert/strict';
import test from 'node:test';
import { buildStudioCatalog } from '@/src/lib/studio/catalog.server';
import { categories } from '@/src/lib/studio/template';
import { defaultProfile, renderStudioTemplate } from '@/src/lib/studio/render';
import { studioTemplates } from './studioTemplates';

test('ten draft homework exercises render with complete examples and reject missing inputs', () => {
  const records = buildStudioCatalog(studioTemplates);
  assert.equal(records.length, 10);
  assert.deepEqual(new Set(records.map(record => record.category)), new Set(Object.keys(categories)));
  for (const record of records) {
    assert.ok(record.example);
    const { values, expected, rejection, next } = record.example;
    assert.ok(expected.trim() && rejection.trim() && next.trim());
    assert.equal(renderStudioTemplate(record, {}, defaultProfile).ready, false);
    const result = renderStudioTemplate(record, values, defaultProfile);
    assert.ok(result.ready, record.id);
    assert.doesNotMatch(result.text, /\{\{|\}\}/);
    assert.match(result.text, /المتوقع.*شاهدته/);
    assert.match(record.source, /مسودة/);
    if (record.category === 'testing') assert.match(result.text, /فحصًا واحدًا قبل التعديل/);
    if (record.category === 'deployment') assert.match(result.text, /انتظر موافقة مستقلة/);
  }
});
