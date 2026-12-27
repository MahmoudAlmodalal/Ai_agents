export const UNKNOWN = 'لا أعرف';
export const PRODUCTION = 'production';

export interface PlacementQuestion {
  id: string;
  stage: string;
  prompt: string;
  options: [string, string, string];
  answer: number;
  why: string;
}

export const PLACEMENT: readonly PlacementQuestion[] = [
  {
    id: 'scope', stage: '01',
    prompt: 'طلاب ينسون تسليم واجباتهم. ماذا تختبر في النسخة الأولى؟',
    options: ['إضافة واجب وموعده وعرض أقرب موعد', 'دردشة ومجموعات لكل مدرسة', 'تصميم شعار وشاشة ترحيب'],
    answer: 0, why: 'إظهار أقرب موعد يختبر حاجة الطالب مباشرة ويمكن تجربته مع عدد قليل من الطلاب.',
  },
  {
    id: 'acceptance', stage: '01',
    prompt: 'طلب المعلّم أن يكون إدخال الواجب واضحًا. أي شرط يستطيع الفريق اختباره؟',
    options: ['تبدو الشاشة جميلة', 'عند ترك العنوان فارغًا تظهر رسالة ولا يُحفظ الواجب', 'يشعر الجميع بالراحة'],
    answer: 1, why: 'الشرط يحدّد المدخل والنتيجة المرئية وما يجب أن يحدث للبيانات.',
  },
  {
    id: 'flow', stage: '02',
    prompt: 'رسمت مسار الحفظ من الضغط على الزر إلى ظهور الواجب. كيف تمثّل انقطاع الاتصال؟',
    options: ['أغيّر لون زر الحفظ', 'أضيف جدولًا للطلاب', 'أرسم فرع فشل يحفظ المسودة ويتيح إعادة المحاولة'],
    answer: 2, why: 'فرع الفشل يوضح ما يراه الطالب وكيف يكمل المهمة بعد المشكلة.',
  },
  {
    id: 'states', stage: '02',
    prompt: 'متى يجوز نقل الواجب من «مسلّم» إلى «قيد التعديل»؟ أي مخطط يوضح الانتقالات المسموحة؟',
    options: ['مخطط الحالات', 'خريطة التنقّل بين الصفحات', 'مخطط جداول البيانات'],
    answer: 0, why: 'يوضح مخطط الحالات الحدث والشرط اللذين يسمحان بتغيير حالة الواجب.',
  },
  {
    id: 'relation', stage: '03',
    prompt: 'لكل طالب واجبات كثيرة وكل واجب يخص طالبًا واحدًا. كيف نمثّل العلاقة؟',
    options: ['نضع أسماء الواجبات في حقل واحد', 'نحفظ معرّف الطالب كمفتاح أجنبي في سجل الواجب', 'نكتفي بكتابة اسم الطالب على الشاشة'],
    answer: 1, why: 'المفتاح الأجنبي يربط كل واجب بطالب موجود ويسمح بتعدد واجباته.',
  },
  {
    id: 'identity', stage: '03',
    prompt: 'أضاف طالبان واجبًا بالعنوان نفسه. ما الذي يحدّد السجل المطلوب تعديله؟',
    options: ['العنوان', 'موعد التسليم', 'معرّف فريد وثابت للواجب'],
    answer: 2, why: 'قد يتطابق العنوان أو الموعد بين سجلين. يظل المفتاح الأساسي فريدًا حتى عند تغيير التفاصيل.',
  },
  {
    id: 'feedback', stage: '04',
    prompt: 'أرسل الطالب واجبًا والخادم يتأخر في الرد. ماذا تعرض الواجهة؟',
    options: ['رسالة نجاح فورًا', 'حالة انتظار تمنع التكرار ثم النتيجة الفعلية', 'قائمة فارغة حتى يصل الرد'],
    answer: 1, why: 'حالة الانتظار تفسّر التأخير وتمنع الضغط المتكرر قبل معرفة نتيجة الحفظ.',
  },
  {
    id: 'permission', stage: '04',
    prompt: 'يجب أن يعدّل الطالب واجباته وحده. أين يُحسم السماح بالتعديل؟',
    options: ['في لون الزر', 'في إخفاء رابط التعديل فقط', 'في الخادم بمطابقة المالك مع هوية المستخدم عند كل طلب'],
    answer: 2, why: 'قد تصل طلبات دون المرور بالشاشة. على الخادم التحقق من ملكية السجل قبل تعديل البيانات.',
  },
  {
    id: 'persistence', stage: '05',
    prompt: 'بعد إصلاح مشكلة اختفاء الواجب عند إعادة فتح الصفحة، كيف تختبر الإصلاح؟',
    options: ['أضيف واجبًا وأعيد تحميل الصفحة وأتحقق من بقائه مرة واحدة', 'أتحقق من وجود زر الحفظ', 'أجرّب تغيير حجم الشاشة'],
    answer: 0, why: 'إعادة التحميل واختبار النتيجة يكرران خطوات العطل ويكشفان عودته.',
  },
  {
    id: 'integration', stage: '05',
    prompt: 'حفظ الخادم الواجب لكن القائمة بقيت فارغة. أين تبدأ تتبّع الخلل؟',
    options: ['أعيد تصميم الصفحة', 'أقارن بيانات الاستجابة بما يقرأه مكوّن القائمة', 'أغيّر شعار الموقع'],
    answer: 1, why: 'مطابقة أسماء الحقول وبنية البيانات بين الطرفين تكشف مشكلات التكامل.',
  },
  {
    id: 'deployment', stage: '06',
    prompt: 'تعمل النسخة محليًا. ما الدليل الأنسب قبل مشاركة رابطها العام؟',
    options: ['فتح الرابط في نافذة خاصة وتجربة إضافة واجب ورفض إدخال فارغ', 'صورة للشاشة المحلية', 'ظهور رسالة نجاح البناء وحدها'],
    answer: 0, why: 'اختبار الرابط خارج جلسة المطور يكشف مشكلات الوصول وسلوك النسخة المنشورة.',
  },
  {
    id: 'recovery', stage: '06',
    prompt: 'توقّف الحفظ مباشرة بعد نشر إصدار. ما الذي يساعد الفريق على استعادة الخدمة بأمان؟',
    options: ['حذف كل البيانات وإعادة التجربة', 'نشر التغيير نفسه مرة أخرى', 'دليل رجوع مُجرّب إلى إصدار متوافق مع البيانات ثم فحص الحفظ'],
    answer: 2, why: 'يحدّد دليل التشغيل إصدارًا سليمًا وطريقة آمنة للرجوع والتحقق من عودة الخدمة.',
  },
];

export interface StartOption {
  stage: string;
  label: string;
  href: string;
  title: string;
}

export type Answers = Partial<Record<string, number>>;

/** Only an explicit, known choice counts as evidence. */
export function recommendStart(answers: Answers, starts: readonly StartOption[]) {
  const review = PLACEMENT.map(question => {
    const choice = answers[question.id];
    const missing = !Number.isInteger(choice) || choice < 0 || choice >= question.options.length;
    const result = missing ? 'missing' : choice === question.answer ? 'correct' : 'incorrect';
    return { question, result };
  });
  const firstGap = review.find(item => item.result !== 'correct');
  const start = starts.find(option => option.stage === (firstGap?.question.stage ?? PRODUCTION));
  if (!start) throw new Error('Missing placement destination');
  return {
    start, review,
    missing: review.filter(item => item.result === 'missing').length,
    incorrect: review.filter(item => item.result === 'incorrect').length,
    needsEvidence: review.some(item => item.question.stage === start.stage && item.result === 'missing'),
  };
}
