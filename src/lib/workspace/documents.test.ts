import assert from 'node:assert/strict';
import test from 'node:test';
import { documentWarnings, generatePRD, generateSRS } from './documents';
import { newProject } from './store';

test('empty fields stay explicit, Arabic and Markdown symbols stay text', () => {
  const p = newProject('واجباتي', 'حل أسئلة 📚', 'static');
  p.decisions.problem = 'صعب\n# عنوان <x> ![صورة](test)';
  assert.equal(generatePRD(p), [
    '# متطلبات المنتج', '## المشروع', '> واجباتي', '## الفكرة', '> حل أسئلة 📚',
    '## المشكلة', '> صعب\n> \\# عنوان \\<x\\> !\\[صورة\\](test)', '## الجمهور', '> غير محدد',
    '## الهدف', '> غير محدد', '## النطاق', '> غير محدد', '## المستبعد', '> غير محدد',
  ].join('\n\n') + '\n');
  assert.equal(generateSRS(p), [
    '# المواصفات البرمجية', '## المشروع', '> واجباتي', '## الفكرة', '> حل أسئلة 📚',
    '## FR-001 · المتطلب', '> غير محدد', '## شرط القبول', '> غير محدد', '## حالة الرفض', '> غير محدد',
  ].join('\n\n') + '\n');
});

test('only changed inputs trigger review and never overwrite the edit', () => {
  const p = newProject('واجباتي', 'حل الأسئلة', 'static');
  p.documents.PRD = { sourceRevision: 1, generated: generatePRD(p), edited: 'تعديلي' };
  p.revision++;
  assert.deepEqual(documentWarnings(p, 'PRD'), []);
  p.launch.idea = 'فكرة أخرى';
  assert.match(documentWarnings(p, 'PRD')[0], /راجع/);
  assert.equal(p.documents.PRD.edited, 'تعديلي');
});
