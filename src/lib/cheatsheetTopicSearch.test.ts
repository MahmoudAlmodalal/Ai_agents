import assert from 'node:assert/strict';
import { test } from 'node:test';
import { buildCheatsheetTopicIndex, findCheatsheetTopics } from './cheatsheetTopicSearch';

const index = buildCheatsheetTopicIndex([
  { number: '04', slug: 'srs', title: 'مواصفات متطلبات النظام', outputs: ['docs/SRS.md (معايير القبول)'], promptTitles: ['صياغة حالات قبول قابلة للفحص'] },
  { number: '14', slug: 'data-modeling', title: 'نَمذجة البَيانات', outputs: ['docs/DATA-MODEL.md', 'ERD قابل للمراجعة'] },
  { number: '24', slug: 'backend-foundation', title: 'تأسيس الباك إند', outputs: ['تشغيل قاعدة بيانات الاختبار'] },
]);

test('cheatsheet finds exact lesson numbers in three digit sets without substring matches', () => {
  for (const query of ['4', '04', '٠٤', '۰۴', ' ٠٠٤ ', 'درس ٠٤', '#۰۴']) assert.deepEqual(findCheatsheetTopics(query, index), ['srs']);
  assert.deepEqual(findCheatsheetTopics('99', index), []);
  assert.deepEqual(findCheatsheetTopics('#٩٩', index), []);
});

test('cheatsheet searches the title, slug and all outputs with normalized technical text', () => {
  assert.deepEqual(findCheatsheetTopics('نمذجه البيانات', index), ['data-modeling']);
  assert.deepEqual(findCheatsheetTopics('backend-foundation', index), ['backend-foundation']);
  assert.deepEqual(findCheatsheetTopics('SRS.md', index), ['srs']);
  assert.deepEqual(findCheatsheetTopics('صياغه حالات قبول', index), ['srs']);
  assert.deepEqual(findCheatsheetTopics('E.R.D.', index), ['data-modeling']);
  assert.deepEqual(findCheatsheetTopics('not-a-real-output.md', index), []);
  assert.deepEqual(findCheatsheetTopics('  ', index), ['srs', 'data-modeling', 'backend-foundation']);
});
