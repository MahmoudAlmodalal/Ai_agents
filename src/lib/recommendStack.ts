import type { Hosting } from '@/src/data/launchPrompts';

export const questions = {
  keep: 'هل تريد بقاء البيانات بعد إغلاق الصفحة؟',
  shared: 'هل تشترك عدة أجهزة أو أشخاص في البيانات؟',
  accounts: 'هل يلزم تسجيل دخول خاص؟',
  secrets: 'هل تحتاج العملية إلى مفتاح سري؟',
  runtime: 'هل تتطلب الاستضافة تشغيل كود على خادم؟',
};

export type StackAnswers = Partial<Record<keyof typeof questions, boolean>>;

export function recommendStack(answers: StackAnswers, selected: Hosting = 'undecided') {
  const reasons = [
    answers.shared && 'تحتاج البيانات المشتركة إلى مصدر موحّد.',
    answers.accounts && 'يجب التحقق من الهوية والصلاحيات خارج المتصفح.',
    answers.secrets && 'المفتاح السري ينكشف إذا أرسلته إلى المتصفح.',
    answers.runtime && 'تنفيذ كود الخادم يتطلّب بيئة تشغيل.',
  ].filter((reason): reason is string => Boolean(reason));
  const unanswered = Object.entries(questions).find(([key]) => typeof answers[key as keyof StackAnswers] !== 'boolean');
  const question = unanswered?.[1];
  const hosting: Hosting = question ? 'undecided' : reasons.length ? 'server' : 'static';
  if (hosting === 'static') reasons.push(answers.keep
    ? 'يكفي تخزين محلي بإذن المستخدم لحفظ بياناته على هذا الجهاز.'
    : 'تكفي صفحة ثابتة وذاكرة مؤقتة، حتى مع وجود نموذج إدخال.');
  const conflict = selected === 'static' && reasons.length && hosting !== 'static'
    ? 'الموقع الثابت وحده لا يفي بالشروط. ' + reasons[0] : '';
  const limit = hosting === 'undecided' ? 'أكمل الإجابات قبل اعتماد الاقتراح.'
    : hosting === 'server' ? 'شغّل خدمة خلفية أو استخدم خدمة مُدارة بصلاحيات مضبوطة. لا يلزم تخزين دائم لكل طلب.'
    : 'لا مزامنة بين الأجهزة. قد تُفقد البيانات عند مسح تخزين المتصفح.';
  return { hosting, reasons, limit, question, conflict };
}
