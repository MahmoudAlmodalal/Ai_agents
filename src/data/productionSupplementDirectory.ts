import { PRODUCTION_SUPPLEMENT_CATALOG } from './productionSupplement';

// Server-side presentation metadata only. The executable sources stay in
// the corresponding lesson and archive, not in the directory or its links.
const descriptions = {
  14: {
    title: 'إصدار السجل',
    question: 'ليش محاولة تعديل قديمة لازم تنرفض؟',
    activity: 'نفّذ SQL على سجل واحد واشهد أثر رفض الإصدار القديم.',
    limit: 'قاعدة SQLite بالذاكرة؛ لا API ولا طلبان متزامنان.',
    library: 'sqlite3',
    templateId: 'production-supplement-lab',
    templateTitleId: 'production-supplement-title',
  },
  15: {
    title: 'وصول التحقّق',
    question: 'هل اختبار أخضر وصل للشرط المطلوب؟',
    activity: 'شغّل أربع حالات unittest، بينها فشلان مقصودان، وقارن عدّادات الوصول للشرط.',
    limit: 'قراءات اصطناعية؛ لا متصفح أو حفظ فعلي للمشروع.',
    library: 'unittest',
    templateId: 'production-assertion-lab-card',
    templateTitleId: 'production-assertion-lab-card-title',
  },
  16: {
    title: 'عقد المسودة والمصدر',
    question: 'JSON صحيح. هل الموعد مدعوم بالمصدر؟',
    activity: 'افحص 12 مسودة وميّز القراءة والعقد ودعم المعلومة.',
    limit: 'حقائق تدريبية مراجَعة مسبقًا، لا نموذج أو API.',
    library: 'json + datetime',
    templateId: 'production-draft-lab-card',
    templateTitleId: 'production-draft-lab-card-title',
  },
  17: {
    title: 'دليل التشغيل',
    question: 'رجع التطبيق يشتغل. هل الدليل لحاله كفى؟',
    activity: 'قارن تشغيلًا مساعدًا بإعادة دليل مصحّح من مجلد نظيف مع حفظ وقراءة.',
    limit: 'مجلدان مؤقتان وتطبيق طرفية؛ لا خادم ولا تثبيت حزم أو فحص فهم زميل.',
    library: 'tempfile + subprocess',
    templateId: 'production-clean-guide-lab-card',
    templateTitleId: 'production-clean-guide-lab-card-title',
  },
  18: {
    title: 'توافق الرجوع',
    question: 'هل رجوع الكود يحافظ على آخر قيمة؟',
    activity: 'قارن قارئًا قديمًا مكسورًا وقيمة متقادمة ومسار تعديل متوافق.',
    limit: 'ثلاث قواعد SQLite بالذاكرة؛ لا نشر أو استعادة.',
    library: 'sqlite3',
    templateId: 'production-rollback-lab-card',
    templateTitleId: 'production-rollback-lab-card-title',
  },
  19: {
    title: 'تغطية القياس',
    question: 'صفر فشل من نتائج ناقصة؛ شو نقدر نستنتج؟',
    activity: 'طابق نتائج سبع حالات ومعرّفات دخولها وافصل المحاولات عن العمليات.',
    limit: 'سجلات اصطناعية؛ لا مراقبة حيّة أو إغلاق حادث.',
    library: 'collections',
    templateId: 'production-incident-lab-card',
    templateTitleId: 'production-incident-lab-card-title',
  },
  20: {
    title: 'دليل حزمة الإنجاز',
    question: 'هل الملف المسلّم من الحالة والنسخة المطلوبتين؟',
    activity: 'اقرأ سبع حزم ZIP وقارن البصمة ومرجع الدليل والنتيجة المدوّنة.',
    limit: 'حزم اصطناعية بالذاكرة؛ لا اختبار مشروع أو قبول تسليم.',
    library: 'zipfile + hashlib',
    templateId: 'production-handoff-lab-card',
    templateTitleId: 'production-handoff-lab-card-title',
  },
} as const;

export const PRODUCTION_SUPPLEMENT_DIRECTORY_ENTRIES = PRODUCTION_SUPPLEMENT_CATALOG.map(entry => ({
  ...entry,
  ...descriptions[entry.resource.lesson],
  directoryCardId: `production-supplement-${entry.resource.lesson}`,
}));
