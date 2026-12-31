import assert from 'node:assert/strict';
import test from 'node:test';
import { FAQ_QUESTION_COUNT } from './faqContent';
import { faqMatches } from './faqSearch';

test('FAQ suggestions match Arabic phrasing, reordered technical aliases, and punctuation without guessing results', () => {
  const expected = [
    ['كيف أرجع للمثال؟', 'reading-place'],
    ['وقفْت وين', 'reading-place'],
    ['MCP–STITCH', 'without-mcp'],
    ['مفتاح api-key', 'secrets'],
    ['فشل تنزيل الدرس', 'offline-recovery'],
    ['نسخة الدرس المفتوحة تختلف عن النسخة المتاحة للحفظ', 'offline-recovery'],
    ['تعذّر التأكد من تطابق ملفات الدرس المفتوح مع النسخة المتاحة للحفظ', 'offline-recovery'],
    ['افحص النسخة قبل قطع النت', 'offline-preflight'],
    ['offline preflight', 'offline-preflight'],
    ['حالة الحفظ غير مؤكدة', 'offline-unverified'],
    ['unverified offline save', 'offline-unverified'],
    ['تصدير SVG', 'diagram-source-file'],
    ['زر تنزيل svg معطل', 'diagram-download-wait'],
    ['SVG download disabled', 'diagram-download-wait'],
    ['اختبار متخطى', 'verify'],
    ['من وين أبدا', 'first-step'],
    ['Model vs Agent', 'model-vs-agent'],
    ['المودل والايجنت', 'model-vs-agent'],
    ['Mocked API', 'stubbed-proof'],
    ['نتيجة اختبار قديمة', 'qa-retest'],
    ['retest old build', 'qa-retest'],
    ['اختبار ببيانات وهمية', 'stubbed-proof'],
    ['ما لقيت الفرع على githup?', 'remote-branch'],
    ['git push', 'remote-branch'],
    ['remote branch', 'remote-branch'],
    ['commit بعد الدمج', 'merge-snapshot'],
    ['merged PR', 'merge-snapshot'],
    ['repo transfer', 'repo-site-handoff'],
    ['نقل ملكية المستودع', 'repo-site-handoff'],
    ['ملخص الورشة', 'workshop-notes'],
    ['project-workshop-notes.txt', 'workshop-notes'],
    ['انتقل للمحاضرة بدون ما تضيع المسودة', 'workshop-notes'],
  ];
  for (const [phrase, id] of expected) assert.ok(faqMatches(phrase).has(id), phrase);
  assert.deepEqual([...faqMatches('ما لقيت الفرع على githup?')], ['remote-branch']);
  assert.deepEqual([...faqMatches('رأس الفرع مختلف عن commit المحلي')], ['remote-branch']);
  assert.deepEqual([...faqMatches('رفعت بس الموقع ما تغير')], ['branch-preview']);
  assert.deepEqual([...faqMatches('preview rate limit')], ['branch-preview']);
  assert.deepEqual([...faqMatches('commit بعد الدمج')], ['merge-snapshot']);
  assert.deepEqual([...faqMatches('زر تحميل المخطط ما بشتغل')], ['diagram-download-wait']);
  assert.deepEqual([...faqMatches('انقطع النت بعد الحفظ')], ['save-response-lost']);
  assert.deepEqual([...faqMatches('save response timeout')], ['save-response-lost']);
  assert.deepEqual([...faqMatches('مشاركة بي دي اف بدون علامات')], ['print-without-marks']);
  assert.deepEqual([...faqMatches('print checklist without marks')], ['print-without-marks']);
  assert.deepEqual([...faqMatches('ارجع لنسخة قديمة')], ['offline-restore']);
  assert.deepEqual([...faqMatches('rollback offline lesson')], ['offline-restore']);
  assert.deepEqual([...faqMatches('زر التحديث معطّل')], ['offline-restore']);
  for (const phrase of ['Checks not run', 'Checks not run: disable -O and unset PYTHONOPTIMIZE, then rerun.', 'PYTHONOPTIMIZE', 'PYTHON -O', 'تعطيل فحوصات بايثون', 'assert disabled']) {
    assert.deepEqual([...faqMatches(phrase)], ['python-checks-not-run'], phrase);
  }
  assert.equal(faqMatches('').size, FAQ_QUESTION_COUNT);
  assert.equal(faqMatches('رمز غير موجود في الفهرس zzxq').size, 0);
});
