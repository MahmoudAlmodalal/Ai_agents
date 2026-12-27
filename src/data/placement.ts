type Scenario = {
  id: string;
  stage: string;
  question: string;
  choices: [string, string, string];
  correct: 0 | 1 | 2;
  explanation: string;
};

export const PLACEMENT: Scenario[] = [
  {
    id: 'scope', stage: '01', question: 'ينسى الطلاب مواعيد تسليم واجباتهم. ماذا تضع في النسخة الأولى لتختبر الفكرة؟',
    choices: ['متجرًا للمذكرات', 'قائمة واجبات مرتّبة حسب موعد التسليم', 'شبكة للتواصل بين الكليات'],
    correct: 1, explanation: 'ترتيب الواجبات حسب موعد التسليم يختبر حاجة الطلاب مباشرة.',
  },
  {
    id: 'requirement', stage: '01', question: 'أي متطلب يستطيع زميلك التحقق منه عند حفظ الواجب؟',
    choices: ['يُرفض العنوان الفارغ وتظهر رسالة عند حقل العنوان', 'يعمل الحفظ بشكل ممتاز', 'تكون التجربة مريحة'],
    correct: 0, explanation: 'المتطلب القابل للاختبار يصف المدخل والنتيجة التي يمكن ملاحظتها.',
  },
  {
    id: 'flow', stage: '02', question: 'حاول طالب حجز موعد مشغول. ماذا تضيف إلى مخطط مسار الحجز؟',
    choices: ['ألوان التقويم', 'أسماء جداول البيانات', 'فرعًا يعيده لاختيار موعد متاح'],
    correct: 2, explanation: 'يوضح مسار المستخدم أثر عدم التوفر والخطوة التالية الممكنة.',
  },
  {
    id: 'states', stage: '02', question: 'تريد توضيح متى ينتقل الطلب من قيد المراجعة إلى مقبول أو مرفوض. ماذا ترسم؟',
    choices: ['مخطط حالات الطلب وأحداث الانتقال', 'خريطة ألوان الشاشات', 'مخطط توزيع الخوادم'],
    correct: 0, explanation: 'يربط مخطط الحالات كل انتقال بالحدث الذي يسمح به.',
  },
  {
    id: 'relation', stage: '03', question: 'لكل مساق واجبات كثيرة، وكل واجب يتبع مساقًا واحدًا. أين تضع مفتاح الربط؟',
    choices: ['قائمة أرقام الواجبات في اسم المساق', 'معرّف المساق كمفتاح أجنبي في كل واجب', 'اسم المدرّس في كل واجب'],
    correct: 1, explanation: 'في علاقة واحد إلى متعدد، يشير كل سجل في جانب المتعدد إلى سجل واحد في الجانب الآخر.',
  },
  {
    id: 'unique', stage: '03', question: 'وصل طلبا تسجيل في اللحظة نفسها للطالب والمساق نفسيهما. كيف تمنع التكرار في قاعدة البيانات؟',
    choices: ['أغيّر لون الزر', 'أرتّب السجلات حسب الوقت', 'أفرض قيد تفرّد على زوج معرّف الطالب ومعرّف المساق'],
    correct: 2, explanation: 'يحمي قيد التفرّد الزوج من التكرار حتى عند تزامن الكتابة.',
  },
  {
    id: 'roles', stage: '04', question: 'أخفيت زر تعديل العلامات عن الطالب. ما الذي يحمي العلامات عند إرسال طلب مباشر؟',
    choices: ['فحص صلاحية المستخدم على الخادم لكل طلب', 'تغيير اسم الرابط', 'تصغير حجم الزر'],
    correct: 0, explanation: 'يمكن تجاوز الواجهة، لذلك يتحقّق الخادم من الصلاحيات قبل التعديل.',
  },
  {
    id: 'request', stage: '04', question: 'ضغطت زر الحفظ وما زال طلب الخادم قيد التنفيذ. ماذا تعرض الواجهة؟',
    choices: ['تم الحفظ', 'جارٍ الحفظ مع منع تكرار الإرسال', 'نموذجًا فارغًا بعد مسح المدخلات'],
    correct: 1, explanation: 'تظل المدخلات متاحة إلى أن يؤكد الخادم نجاح العملية أو يطلب تصحيحها.',
  },
  {
    id: 'journey', stage: '05', question: 'ما التجربة التي تفحص بقاء الواجب بعد الحفظ؟',
    choices: ['أتأكد من وجود الزر', 'أراجع لون رسالة النجاح', 'أضيف واجبًا فريدًا وأعيد التحميل وأبحث عنه'],
    correct: 2, explanation: 'إعادة القراءة بعد التحميل تفحص بقاء البيانات خارج الحالة المؤقتة للواجهة.',
  },
  {
    id: 'failure', stage: '05', question: 'كيف تفحص سلوك الحفظ عند انقطاع الشبكة؟',
    choices: ['أقطع الاتصال ثم أتأكد من بقاء النص وإتاحة إعادة المحاولة', 'أفحص الحفظ مع اتصال سريع', 'أعدّ الشاشات'],
    correct: 0, explanation: 'يتطلب فحص الفشل إحداثه والتحقق من سلامة بيانات الطالب وإمكانية التعافي.',
  },
  {
    id: 'handoff', stage: '06', question: 'اشتغل التطبيق على جهازك. كيف تختبر دليل التشغيل قبل التسليم؟',
    choices: ['أرسل صورة للشاشة', 'أجرّب خطواته من نسخة نظيفة في بيئة جديدة', 'أعيد فتح التبويب نفسه'],
    correct: 1, explanation: 'التشغيل من نسخة نظيفة يكشف الإعدادات والخطوات غير الموثّقة.',
  },
  {
    id: 'release', stage: '06', question: 'توقّف تسجيل الدخول بعد النشر. أي إجراء يناسب دليل التراجع المجرّب؟',
    choices: ['أعلن نجاح الإصدار', 'أحذف بيانات المستخدمين', 'أعيد الإصدار المتوافق السابق وأفحص تسجيل الدخول'],
    correct: 2, explanation: 'بعد التراجع إلى إصدار متوافق يجب إعادة فحص المسار الذي تعطّل.',
  },
];

export type Start = { stage: string; title: string; href: string };
export type Answers = Record<string, number>;
export const UNKNOWN = 3;

export function recommendStart(answers: Answers, starts: Start[]) {
  const results = PLACEMENT.map(item => {
    const answer = answers[item.id];
    const status = !Number.isInteger(answer) || answer < 0 || answer >= item.choices.length
      ? 'unknown' : answer === item.correct ? 'correct' : 'incorrect';
    return { ...item, status };
  });
  const firstGap = results.find(item => item.status !== 'correct');
  const start = starts.find(item => item.stage === (firstGap?.stage ?? 'production'));
  if (!start) throw new Error('نقطة البداية غير متاحة. افتح مسار التعلّم واختر درسًا.');
  return {
    start, results,
    missing: results.filter(item => item.status === 'unknown').length,
    wrong: results.filter(item => item.status === 'incorrect').length,
  };
}
