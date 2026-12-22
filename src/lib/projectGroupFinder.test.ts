import assert from 'node:assert/strict';
import test from 'node:test';
import { findProjectGroups, projectGroupIndex } from './projectGroupFinder';

const groups = [
  { anchor: 'project-group-03', title: 'كتابة المواصفات', number: '03', lessons: [{ number: '04', slug: 'srs', title: 'مواصفات متطلبات النظام SRS' }] },
  { anchor: 'project-group-11', title: 'حزمة الفرونت إند', number: '11', lessons: [{ number: '31', slug: 'react-components-state', title: 'React: المكونات والحالة' }] },
];
const index = projectGroupIndex(groups);
const hits = (query: string) => findProjectGroups(query, index).map(group => group.anchor);

test('project group search separates exact group and contained lesson numbers', () => {
  for (const query of ['03', 'مجموعة ٠٣', 'مَجموعة رقم: ۰۳', 'Group 3']) assert.deepEqual(hits(query), ['project-group-03']);
  for (const query of ['درس ٣١', 'topic:31', '#۰۳۱', 'React']) assert.deepEqual(hits(query), ['project-group-11']);
  assert.deepEqual(hits('درس 11'), []);
  assert.deepEqual(hits('مجموعة 31'), []);
  assert.deepEqual(hits('S.R.S.'), ['project-group-03']);
  assert.deepEqual(hits(''), groups.map(group => group.anchor));
  assert.deepEqual(hits('nothing-is-in-here'), []);
});
