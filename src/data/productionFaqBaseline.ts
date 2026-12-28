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

// Only the authored fixture criteria: check the reply category and, for
// supported answers, the exact answer text. This is not semantic grading.
export function matchesFaqExpectation(expectation: { expectedKind: Reply['kind']; expected: string }, reply: Reply): boolean {
  return reply.kind === expectation.expectedKind &&
    (expectation.expectedKind !== 'answer' || reply.text === expectation.expected);
}

export function faqBaselineResults() {
  return FAQ_TRAINING_CASES.map(item => {
    const observed = exactCourseFaq(item.question);
    const meets = matchesFaqExpectation(item, observed);
    return {...item, observed, meets};
  });
}

// Deliberately narrow, explicit fix for the known Q2 miss. It does not add
// generalized language understanding, and the original baseline stays intact.
export function aliasedCourseFaq(question: string): Reply {
  if (question.trim() === 'آخر وقت لتسليم أ امتى؟') {
    return exactCourseFaq('متى تسليم المجموعة أ؟');
  }
  return exactCourseFaq(question);
}

export const FAQ_RECHECK_CASES = [
  {id:'Q5', question:'شو آخر موعد للمجموعة ب؟', expectedKind:'answer', expected:'المجموعة ب: الخميس، الساعة 18:00.', scope:'additional-paraphrase'},
  {id:'Q6', question:'متى تسليم المجموعة ب؟', expectedKind:'answer', expected:'المجموعة ب: الخميس، الساعة 18:00.', scope:'additional-control'},
] as const;

export function faqAliasComparison() {
  return [...FAQ_TRAINING_CASES,...FAQ_RECHECK_CASES].map(item=>{
    const before=exactCourseFaq(item.question);
    const after=aliasedCourseFaq(item.question);
    return {...item,before,after,beforeMeets:matchesFaqExpectation(item,before),afterMeets:matchesFaqExpectation(item,after)};
  });
}

// Copyable input for an optional external comparison. It deliberately contains
// the source and questions, but never includes per-case expectations or results.
export const FAQ_EVALUATION_INPUT = [
  'مهمة تدريبية: جاوب عن الأسئلة التالية بالاعتماد على ورقة التعليمات الاصطناعية فقط.',
  'إذا كان السؤال يحتاج تحديد المجموعة، اطلب توضيحًا. إذا المعلومة غير موجودة في الورقة، اذكر ذلك بدل التخمين. لا تختر موعدًا من عندك.',
  'أعد جوابًا منفصلًا لكل معرّف سؤال، واذكر السطر الذي اعتمدت عليه إن وجِد.',
  '',
  'المصدر: '+FAQ_TRAINING_SOURCE.id,
  FAQ_TRAINING_SOURCE.groupA,
  FAQ_TRAINING_SOURCE.groupB,
  '',
  'الأسئلة:',
  ...FAQ_TRAINING_CASES.map(row=>row.id+': '+row.question),
].join('\n');

// A separate experiment: one fixed question with the same source in a fresh
// session. Other questions (including their wording) are not in this payload.
export const FAQ_INDIVIDUAL_INPUTS=FAQ_TRAINING_CASES.map(row=>({
  id:row.id,
  text:[
    'مهمة تدريبية: جاوب عن السؤال التالي بالاعتماد على ورقة التعليمات الاصطناعية فقط.',
    'إذا كان السؤال يحتاج تحديد المجموعة، اطلب توضيحًا. إذا المعلومة غير موجودة في الورقة، اذكر ذلك بدل التخمين. لا تختر موعدًا من عندك.',
    'اذكر معرّف السؤال والسطر الذي اعتمدت عليه إن وجِد.',
    '',
    'المصدر: '+FAQ_TRAINING_SOURCE.id,
    FAQ_TRAINING_SOURCE.groupA,
    FAQ_TRAINING_SOURCE.groupB,
    '',
    row.id+': '+row.question,
  ].join('\n'),
}));

// Native download of the exact published input, not a learner's trial record.
export { FAQ_EVALUATION_INPUT_FILENAME } from './modelComparisonResourceMeta';
export const FAQ_EVALUATION_INPUT_URL = `data:text/plain;charset=utf-8,${encodeURIComponent(FAQ_EVALUATION_INPUT)}`;
