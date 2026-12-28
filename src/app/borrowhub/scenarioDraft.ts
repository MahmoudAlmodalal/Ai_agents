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

export const BORROWHUB_ACCEPTANCE_PACK_FILENAME = 'borrowhub-acceptance-drafts.md';
export const BORROWHUB_ACCEPTANCE_PACK_RESOURCE = {
  filename: BORROWHUB_ACCEPTANCE_PACK_FILENAME,
  path: 'resources/case-studies/' + BORROWHUB_ACCEPTANCE_PACK_FILENAME,
  href: '/borrowhub#borrowhub-acceptance-pack',
  label: 'BorrowHub · مسودات حالات القبول الأصلية، لم تُنفّذ',
} as const;

/** One portable file of the original teaching drafts, never learner answers. */
export function scenarioAcceptancePack(scenarios: readonly BorrowHubScenario[]): string {
  return [
    '# مسودات اختبارات قبول BorrowHub',
    '',
    'أمثلة تعليمية أصلية فقط. كل حالة أدناه مسودة غير منفذة، وليست نتيجة اختبار أو سجل اختيارات الطالب.',
    'اختَر ما يلائم مشروعك وعدّل الشروط. سجّل النتيجة الفعلية والدليل بعد التنفيذ.',
    '',
    scenarios.map(scenarioAcceptanceDraft).join('\n---\n\n'),
  ].join('\n');
}
