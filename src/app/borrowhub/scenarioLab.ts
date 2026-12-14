type Interpretation = {
  id: string;
  label: string;
  explanation: string;
};

type AcceptanceScenario = {
  id: string;
  title: string;
  setup: string;
  question: string;
  /** One-based rule numbers as shown in the source list. */
  ruleNumbers: readonly number[];
  choices: readonly Interpretation[];
  expected: string;
  testCase: { given: string; when: string; then: string };
};

export const ACCEPTANCE_SCENARIOS = [
  {
    id: 'calendar-limit',
    title: 'عند حدّ مدة الاستعارة',
    setup: 'حساب معتمد، بلا طلبات نشطة. الطالب يطلب كاميرا واحدة ويذكر سبب الاستعارة. قارن طلبًا لمدة 10 أيام تقويمية بآخر لمدة 11 يومًا، وكل طلب في حالة مستقلة.',
    question: 'ماذا يفحص اختبار الحدّ؟',
    ruleNumbers: [4],
    choices: [
      { id: 'review-ten', label: 'طلب 10 أيام يمرّ إلى المراجعة، وطلب 11 يومًا لا يمرّ.', explanation: 'عشرة أيام هي الحد المسموح. المرور من فحص الأهلية يرسل الطلب للمراجعة ولا يعني موافقة المسؤول.' },
      { id: 'approve-both', label: 'الطلبان يُقبلان تلقائيًا لأن الحساب معتمد.', explanation: 'اعتماد الحساب شرط مستقل. لا يلغي حد المدة، ولا يحوّل إرسال الطلب إلى موافقة على الاستعارة.' },
    ],
    expected: 'review-ten',
    testCase: {
      given: 'طالب مستوفٍ للشروط الأخرى، ومعدة متاحة، وكل طلب يبدأ بحالة مستقلة.',
      when: 'يقدّم طلبًا لمدة 10 أيام ثم يُعاد الاختبار بمدة 11 يومًا بدلًا منها.',
      then: 'يصل طلب 10 أيام إلى المراجعة؛ ولا يُرسل طلب 11 يومًا عند فحص المدة.',
    },
  },
  {
    id: 'active-limit',
    title: 'محاولة تقديم طلب ثالث',
    setup: 'لدى طالب معتمد طلبان يحتسبهما تعريف النظام كطلبين نشطين. الطلب الجديد لوحدة واحدة، بمدة خمسة أيام، مع سبب.',
    question: 'هل يصل الطلب الجديد للمراجعة؟',
    ruleNumbers: [3],
    choices: [
      { id: 'review-third', label: 'نعم، لأن المدة والسبب صحيحان.', explanation: 'صحة المدة والسبب لا تعوّض تجاوز الحدّ المسموح للطلبات النشطة.' },
      { id: 'stop-third', label: 'لا، لأن الحد الأقصى هو طلبان نشطان.', explanation: 'الطلب الجديد سيكون الثالث. استعمل التعريف الموثق للحالات النشطة بدل تخمينها في الاختبار.' },
    ],
    expected: 'stop-third',
    testCase: {
      given: 'طالب لديه طلبان نشطان وفق تعريف النظام.',
      when: 'يحاول تقديم طلب آخر مستوفٍ للشروط الأخرى.',
      then: 'لا يُنشأ طلب نشط ثالث ولا يُرسل الطلب الجديد للمراجعة.',
    },
  },
  {
    id: 'damaged-return',
    title: 'إرجاع وحدة تالفة',
    setup: 'تُعاد كاميرا تالفة إلى المعمل. فحصها المسؤول بعد الإرجاع الفعلي، وكانت الكمية المتاحة قبل الإرجاع 3 وحدات أخرى.',
    question: 'ماذا يجب أن يحدث للكمية المتاحة؟',
    ruleNumbers: [7, 8],
    choices: [
      { id: 'increment', label: 'ترتفع إلى 4 لأن الكاميرا رجعت إلى المعمل.', explanation: 'الرجوع المادي لا يعني أن الوحدة صالحة للإعارة. الوحدة التالفة لا تعود إلى المتاح.' },
      { id: 'keep', label: 'تبقى 3، ويسجل المسؤول الإرجاع والتلف.', explanation: 'المسؤول يؤكد الإرجاع الفعلي. تسجيل التلف يختلف عن إعادة الوحدة إلى الكمية المتاحة.' },
    ],
    expected: 'keep',
    testCase: {
      given: 'ثلاث وحدات متاحة ووحدة معارة أُرجعت تالفة.',
      when: 'يؤكد المسؤول الإرجاع بعد الفحص ويسجل التلف.',
      then: 'يظهر التلف في سجل الإرجاع وتبقى الكمية المتاحة ثلاث وحدات.',
    },
  },
  {
    id: 'overdue-return',
    title: 'تأخّر إرجاع معدّة بعد تسليمها',
    setup: 'مسؤول المعمل أكّد تسليم كاميرا فعلًا. مرّ موعد الإرجاع ولسه ما رجعت الكاميرا. هاي مش حالة طلب وافقوا عليه وما استلمه الطالب.',
    question: 'هل نطبّق مهلة الاستلام أو حظرًا تلقائيًا بسبب التأخير؟',
    ruleNumbers: [6, 9],
    choices: [
      { id: 'block', label: 'نعم، نغلقها بانتهاء مهلة الاستلام ونحظر الطالب تلقائيًا.', explanation: 'مهلة الاستلام تخص معدّة لم تُستلم. هون التسليم تمّ، وقاعدة التأخّر في المثال ما بتضيف حظرًا تلقائيًا.' },
      { id: 'review', label: 'لا، التأخّر يحتاج متابعة يدوية، بدون حظر تلقائي.', explanation: 'المعدّة تسلّمت فعلًا، فلا تطبّق عليها مهلة استلام وانتهت. وعدم الحظر بسبب التأخّر لحاله لا يعني قبول أي طلب جديد؛ قواعد الأهلية الأخرى ما زالت تنطبق.' },
    ],
    expected: 'review',
    testCase: {
      given: 'إعارة تؤكّد تسليم الوحدة، والموعد تجاوز وقت الإرجاع، والوحدة لسه ما أُرجعت.',
      when: 'يراجع المسؤول الإعارة المتأخرة وتُفحص حالتها وحالة الحساب بعدها.',
      then: 'تظل الإعارة بانتظار الإرجاع الفعلي وتحتاج متابعة يدوية. لا تُسجّل كانتهاء مهلة استلام، ولا يُحظر الحساب تلقائيًا بسبب التأخّر.',
    },
  },
] as const satisfies readonly AcceptanceScenario[];

export type BorrowHubScenario = typeof ACCEPTANCE_SCENARIOS[number];

export function borrowHubCaseId(id: BorrowHubScenario['id']) {
  return `borrowhub-case-${id}`;
}

export function reviewScenario(scenario: BorrowHubScenario, selection: string | undefined) {
  const choice = scenario.choices.find(({ id }) => id === selection);
  if (!choice) return null;
  return { matches: choice.id === scenario.expected, explanation: choice.explanation };
}
