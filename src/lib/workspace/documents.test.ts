import assert from 'node:assert/strict';
import test from 'node:test';
import { documentWarnings, generators, generatePRD, generateSRS } from './documents';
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


test('linked homework story, screens and runbook distinguish acceptance from observation', () => {
  const p = newProject('واجباتي', 'قائمة', 'static');
  p.decisions = {
    role: 'طالب', goal: 'إضافة واجب', benefit: 'تنظيم وقتي',
    requirement: 'أدخل اسمًا', accept: 'أضف واجبًا\nثم راجع القائمة',
    reject: 'ارفض الاسم الفارغ', screen: 'قائمة الواجبات', run: 'TOKEN=private npm start',
  };
  p.launch.note = 'private observation';
  for (const key of ['STORIES', 'SCREENS', 'README'] as const) {
    const text = generators[key](p);
    assert.match(text, /FR-001/);
    assert.match(text, /UI-001/);
    assert.doesNotMatch(text, /private/);
    assert.deepEqual(documentWarnings(p, key), []);
    if (key !== 'README') {
      assert.match(text, /ارفض الاسم الفارغ/);
      assert.match(text, /أضف واجبًا\n> ثم راجع القائمة/);
    }
  }
  assert.match(generators.README(p), /غير محدد/);
  p.decisions.run = 'npm start';
  assert.match(generators.README(p), /```sh\nnpm start/);
  p.documents.SRS = { generated: generateSRS(p), sourceRevision: 1, edited: 'حُذف المتطلب' };
  assert.match(documentWarnings(p, 'STORIES')[0], /مرجع المتطلب/);
  delete p.documents.SRS;
  p.decisions.screen = '';
  assert.match(documentWarnings(p, 'STORIES')[0], /مرجع الشاشة/);
});
