import test from 'node:test';
import assert from 'node:assert/strict';
import { FIELD_UPDATE_FIXTURE, FIELD_UPDATE_REQUESTS, runFieldUpdateExample } from './fieldUpdateTraining';

test('a stale full replacement loses the first field while a scoped sequential patch keeps both', () => {
  const replace = runFieldUpdateExample('replace');
  const patch = runFieldUpdateExample('patch');
  assert.deepEqual(replace.afterA, { id: 'HW-LOCAL-41', title: 'قراءة الفصل الثاني', dueDate: 'الاثنين' });
  assert.deepEqual(patch.afterA, replace.afterA);
  assert.deepEqual(replace.afterB, { id: 'HW-LOCAL-41', title: 'قراءة الفصل', dueDate: 'الأربعاء' });
  assert.deepEqual(patch.afterB, { id: 'HW-LOCAL-41', title: 'قراءة الفصل الثاني', dueDate: 'الأربعاء' });
  assert.equal(replace.titlePreserved, false);
  assert.equal(patch.titlePreserved, true);
  assert.equal(replace.dateUpdated, true);
  assert.equal(patch.dateUpdated, true);
  assert.deepEqual(Object.keys(FIELD_UPDATE_REQUESTS.patch), ['dueDate']);
});

test('the two local runs are repeatable from the same unsaved fixture', () => {
  const before = { ...FIELD_UPDATE_FIXTURE };
  const first = runFieldUpdateExample('replace');
  runFieldUpdateExample('patch');
  assert.deepEqual(runFieldUpdateExample('replace'), first);
  assert.deepEqual(FIELD_UPDATE_FIXTURE, before);
});
