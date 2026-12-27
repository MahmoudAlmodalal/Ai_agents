import { LOCAL_LABS } from './localLabs';

export const LAB_EVIDENCE_ACTIVITY_ID = 'learn-lab-evidence-auction';
export const LAB_EVIDENCE_ACTIVITY_FILENAME = 'lab-evidence-auction-host.md';
export const LAB_EVIDENCE_STUDENT_FILENAME = 'lab-evidence-auction-student.md';

const rounds = [
  {
    slug: 'github-docs-collaboration',
    number: '06',
    title: 'هل وصل التعديل؟',
    situation: 'في مستودع Git تدريبي على جهاز واحد، رأس الفرع المحلي هو B بعد Commit جديد. آخر قراءة لمرجع نفس الفرع في المستودع التجريبي أعطت A.',
    question: 'شو بتقدر تقول لصاحبك عن وصول B؟ وشو لازم تقارن قبل ما تقول إن التعديل وصل؟',
    observation: 'B محفوظ محليًا، لكن آخر قراءة للمرجع التجريبي أعطت A؛ إذًا B مش رأس الفرع في الطرف الثاني عند القراءة.',
    limitation: 'قارن معرّف B بمعرّف نفس الفرع بعد دفع مقصود وقراءة جديدة. هاد المختبر ما يثبت رفعًا إلى GitHub أو نشر الموقع.',
  },
  {
    slug: 'database-performance-engineering',
    number: '47',
    title: 'هل صار الموقع أسرع؟',
    situation: 'على 20 معدّة تدريبية في SQLite، قست 21 عبارة SELECT قبل JOIN وعبارة واحدة بعده. قارنت الصفوف فكانت نفسها وبنفس الترتيب.',
    question: 'شو التحسّن اللي عندك دليل عليه؟ وهل بتقدر تقول إن الشاشة صارت أسرع؟',
    observation: 'انخفض عدد عبارات القراءة المقاسة من 21 إلى 1 مع نفس الصفوف وترتيبها على هذه البيانات.',
    limitation: 'ما قسنا الزمن ولا ORM أو طلبات API ولا قاعدة الإنتاج؛ سرعة الشاشة غير معلومة. يلزم قياس زمن رحلة ممثلة في مشروعك.',
  },
  {
    slug: 'project-operations-runbook',
    number: '55',
    title: 'هل رجعت كل البيانات؟',
    situation: 'أُخذت نسخة SQLite تدريبية وفيها السجلان A وB. أضيف C إلى المصدر بعد النسخ. فحص الاستعادة في ملف منفصل أعطى ok، والقراءة أعادت A وB فقط بينما المصدر فيه A وB وC.',
    question: 'ليش غاب C عن الملف المستعاد؟ وشو ما بتقدر تثبته من فحص السلامة؟',
    observation: 'C أضيف بعد نقطة النسخ؛ الملف المستعاد يطابق السجلين عند أخذ النسخة، وC ما انحذف من المصدر.',
    limitation: 'سلامة الملف ومطابقة الصفوف لا تثبت استعادة أحدث البيانات أو تشغيل التطبيق، ولا تقيس RPO أو RTO زمنيًا.',
  },
] as const;

export const LAB_EVIDENCE_ROUNDS = rounds.map((round, index) => {
  const lab = LOCAL_LABS.find(item => item.slug === round.slug);
  if (!lab) throw new Error('Missing curated lab: ' + round.slug);
  return { ...round, anchor: lab.anchor, position: index + 1, onlineAnchor: "evidence-round-" + (index + 1), printAnchor: "round-" + (index + 1) };
});

export function labEvidenceRoundFor(slug: string | undefined, anchor: string) {
  return LAB_EVIDENCE_ROUNDS.find(round => round.slug === slug && round.anchor === anchor);
}

export const LAB_EVIDENCE_INTRO = 'ثلاث جولات للنقاش الجماعي أو للمراجعة الفردية. اقرأ الحالة التدريبية، وقدّم ادّعاءً واحدًا تدعمه المعلومة وحدًّا واحدًا لما لا تثبته. الأمثلة معطاة للسؤال، وليست نتائج تشغيلك.';
export const LAB_EVIDENCE_RULES = [
  '20 ثانية: كل ثنائي يعلن كم نقطة من 0 إلى 2 يتوقّع إنه يقدر يبرّرها؛ بدون مال أو رهانات.',
  '30 ثانية: اذكر الملاحظة المحدّدة وحدّ الدليل قبل فتح مفتاح الإجابة. للمراجعة الفردية، جاوب على ورقة أو بصمت.',
  'نقطة للملاحظة المدعومة ونقطة للحدّ الصحيح. التوقّع وحده ما عليه نقطة. حدّ أقصى 6 نقاط للتدريب، وليس علامة إكمال للمسار.',
  'إذا ما شغّلت المختبر بنفسك، قل إن تشغيلك الشخصي لم يُنفّذ. ممكن تناقش المعطيات المرفقة، لكن لا تسجّلها كمخرجاتك.',
] as const;
export const LAB_EVIDENCE_EXIT = 'اختياري وبشكل خاص: اكتب على ورقة مطوية (أو ملاحظة لنفسك) شي واحد ما بتعتبره دليلًا بعد اليوم، وأول فحص بدك تعمله بمشروعك. حدّد إذا أنت جاهز للفحص أو محتاج مساعدة. لا أسماء ولا تسليم ولا علامة على الجاهزية.';

export function hasLabEvidenceRounds(labs: readonly { slug: string; anchor: string }[]) {
  return LAB_EVIDENCE_ROUNDS.every(round => labs.some(lab => lab.slug === round.slug && lab.anchor === round.anchor));
}

export const LAB_EVIDENCE_HOST_TEXT = [
  '# مزاد الدليل — بطاقة المدرب (تشمل مفتاح الإجابة)',
  '', LAB_EVIDENCE_INTRO, '',
  '## طريقة الجولة',
  ...LAB_EVIDENCE_RULES.map(rule => '- ' + rule),
  '', '## الأسئلة (قبل كشف المفتاح)', '',
  ...LAB_EVIDENCE_ROUNDS.flatMap((round, index) => [
    `### ${index + 1}. ${round.title} — موضوع ${round.number}`, round.situation, round.question, '',
  ]),
  '## مفتاح المدرب (بعد الإجابات)', '',
  ...LAB_EVIDENCE_ROUNDS.flatMap((round, index) => [
    `### ${index + 1}. ${round.title}`, '- نقطة الملاحظة: ' + round.observation, '- نقطة الحدّ: ' + round.limitation, '',
  ]),
  '## ختام خاص غير مُقيّم', LAB_EVIDENCE_EXIT, '',
].join('\n');

// The learner's handout derives only questions and synthetic cases, never the
// observation/limitation key or any browser data.
export const LAB_EVIDENCE_STUDENT_TEXT = [
  '# مزاد الدليل — ورقة الطالب (بدون الإجابات)',
  '', LAB_EVIDENCE_INTRO, '',
  'استخدم نسخة من الملف لكل مراجعة. اكتب إجابتك قبل فتح مفتاح المدرب المنفصل. لا تكتب أسماء أو بيانات مشروع حساسة.',
  '', '## طريقة الجولة',
  ...LAB_EVIDENCE_RULES.map(rule => '- ' + rule),
  '', '## ورقة الجولات', '',
  ...LAB_EVIDENCE_ROUNDS.flatMap((round, index) => [
    `### ${index + 1}. ${round.title} — موضوع ${round.number}`, '', round.situation, '', round.question, '',
    '- توقّعي قبل النقاش (اختياري، من 0 إلى 2): [ ]',
    '- المعلومة المحددة من الحالة التي أستند إليها: [ ]',
    '- ادّعائي المدعوم: [ ]',
    '- حد الدليل: ما الذي لا أستطيع إثباته؟ [ ]',
    '- الفحص الإضافي المطلوب قبل ادّعاء أقوى: [ ]',
    '- هل شغّلت المختبر بنفسي؟ [نعم / لم يُنفّذ] (اختر بعد الفحص، لا تعتبر المعطيات نتائج تشغيلك).',
    '- بعد فتح المفتاح: ما الذي أحتاج تصحيحه في جوابي؟ [ ]', '',
  ]),
  '## ختام خاص غير مُقيّم (اختياري)', LAB_EVIDENCE_EXIT, '',
  '- شيء لن أعتبره دليلًا بعد اليوم: [ ]',
  '- أول فحص سأجهزه: [ ]',
  '- أحتاج مساعدة في: [ ]', '',
  'احتفظ بالورقة لنفسك؛ الموقع لا يقرأ الملف أو يجمع الإجابات أو يسجل نقاطه. الورقة ليست دليل نجاح مشروع أو إكمال المقرر.', '',
].join('\n');
