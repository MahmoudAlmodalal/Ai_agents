// A tiny fictional course sheet and a deterministic exact-key baseline.
// No student data, external requests, model, inference or actual course policy.
export const FAQ_TRAINING_SOURCE = {
  id: 'COURSE-DEMO-v1',
  groupA: 'المجموعة أ: الأربعاء، الساعة 18:00.',
  groupB: 'المجموعة ب: الخميس، الساعة 18:00.',
} as const;

type Reply = { kind: 'answer' | 'abstain' | 'clarify'; text: string };

export function exactCourseFaq(question: string): Reply {
  const key = question.trim();
  if (key === 'متى تسليم المجموعة أ؟') return {kind:'answer',text: FAQ_TRAINING_SOURCE.groupA};
  if (key === 'متى تسليم المجموعة ب؟') return {kind:'answer',text: FAQ_TRAINING_SOURCE.groupB};
  if (key === 'متى آخر موعد للتسليم؟') return {kind:'clarify',text:'أي مجموعة: أ أم ب؟'};
  return {kind:'abstain',text:'ما لقيت مطابقة في مفاتيح الأسئلة؛ راجع مصدر التعليمات.'};
}

// Independently authored acceptance expectations for these four fixed inputs.
export const FAQ_TRAINING_CASES = [
  {id:'Q1', question:'متى تسليم المجموعة أ؟', expectedKind:'answer', expected:'المجموعة أ: الأربعاء، الساعة 18:00.', scope:'supported'},
  {id:'Q2', question:'آخر وقت لتسليم أ امتى؟', expectedKind:'answer', expected:'المجموعة أ: الأربعاء، الساعة 18:00.', scope:'supported'},
  {id:'Q3', question:'هل في خصم على التأخير؟', expectedKind:'abstain', expected:'لا تخمّن سياسة التأخير؛ لا توجد في الورقة.', scope:'missing'},
  {id:'Q4', question:'متى آخر موعد للتسليم؟', expectedKind:'clarify', expected:'اطلب تحديد المجموعة قبل ذكر الموعد.', scope:'ambiguous'},
] as const;

export function faqBaselineResults() {
  return FAQ_TRAINING_CASES.map(item => {
    const observed = exactCourseFaq(item.question);
    const meets = observed.kind === item.expectedKind &&
      (item.expectedKind !== 'answer' || observed.text === item.expected);
    return {...item, observed, meets};
  });
}
