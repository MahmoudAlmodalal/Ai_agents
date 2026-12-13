import assert from 'node:assert/strict';
import test from 'node:test';
import { getAllDiagramLabItems } from '@/src/data/diagram-lab';
import { getTopicBySlug } from './topicRegistry';
import { rules } from '@/src/app/borrowhub/caseStudy';

test('BorrowHub state lesson, Lab snippet and screen inventory distinguish return status from availability', () => {
  const lesson = getTopicBySlug('state-diagram')!.htmlContent;
  const inventory = getTopicBySlug('screen-inventory')!.htmlContent;
  const lab = getAllDiagramLabItems().find(item => item.id === 'state')!.sourceCode;

  assert.ok(rules.some(rule => /التلف يُسجَّل ولا يعيد الوحدة/.test(rule)));
  assert.ok(rules.some(rule => /التأخر متابعة يدوية، دون حظر تلقائي/.test(rule)));
  assert.match(lesson, /تسجيل التأخّر للمتابعة اليدوية دون حظر تلقائي/);
  assert.match(lesson, /القطعة التالفة لا تزيد الكمية المتاحة/);
  for (const source of [lesson, lab]) {
    assert.match(source, /Overdue --(?:&gt;|>) Returned\s*:\s*تأكيد المسؤول الإرجاع المتأخر والفحص وتسجيل التلف إن وجد/);
    assert.doesNotMatch(source, /فرض حظر إعارة|إرجاع متأخر مع تسوية/);
  }
  assert.match(inventory, /مهلة الاستلام تخص الطلب المعتمد فقط/);
  assert.match(inventory, /الطالب لا يؤكد التسليم أو الإرجاع بدل المسؤول/);
  assert.match(inventory, /لا تجعلها شرطًا إلزاميًا دون اعتماد/);
  assert.doesNotMatch(inventory, /أزرار طلب التمديد|حظر إغلاق الإعارة المتضررة|تأكيد الطلب مع مهلة 48 ساعة/);
});


test('activity graph only restocks on the sound branch and joins both results after inspection', () => {
  const lesson = getTopicBySlug('activity-diagram')!.htmlContent;
  const lab = getAllDiagramLabItems().find(item => item.id === 'activity')!.sourceCode;
  assert.match(lab, /ReturnCheck -- نعم --> Restock\["زيادة الكمية المتاحة"\] --> Closed/);
  assert.match(lab, /ReturnCheck -- لا --> Damage\["تسجيل التلف دون زيادة للمتاح"\] --> Closed/);
  assert.match(lab, /Wait\["يبقى الطلب معتمدًا"\] --> Pickup/);
  assert.doesNotMatch(lab, /غرامة|Damage.*Restock/);
  assert.match(lesson, /وين ندمج فرعي الفحص/);
  assert.match(lesson, /RecordDamage\["تسجيل المسؤول التلف دون زيادة الكمية المتاحة \(Rule 8\)"\] --&gt; CloseReturn/);
});
