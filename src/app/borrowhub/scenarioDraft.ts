import type { BorrowHubScenario } from './scenarioLab';

export function scenarioAcceptanceDraft(scenario: BorrowHubScenario): string {
  return [
    `# اختبار قبول: ${scenario.title}`,
    '',
    'مثال BorrowHub التعليمي. عدّل شروطه لتطابق مشروعك، ولا تعتبره نتيجة اختبار.',
    '',
    `- القواعد المرجعية في المثال: ${scenario.ruleNumbers.join('، ')}`,
    `- بفرض أن: ${scenario.testCase.given}`,
    `- عندما: ${scenario.testCase.when}`,
    `- النتيجة المتوقعة: ${scenario.testCase.then}`,
    '- النتيجة التي شاهدتها: [املأ بعد التنفيذ]',
    '- الحالة: لم يُنفّذ',
    '- الدليل (بيئة التشغيل، النسخة، سجل أو لقطة): [املأ بعد التنفيذ]',
    '',
  ].join('\n');
}
