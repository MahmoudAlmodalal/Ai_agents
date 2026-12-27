import type { Hosting } from '@/src/data/launchPrompts';

export const stackQuestions = {
  persist: 'هل يجب أن تبقى البيانات بعد إغلاق الصفحة؟',
  shared: 'هل يتشارك أشخاص أو أجهزة مختلفة البيانات نفسها؟',
  accounts: 'هل يحتاج المستخدمون إلى حسابات خاصة؟',
  secrets: 'هل يتطلب التشغيل مفتاحًا سريًا؟',
  runtime: 'هل تجب معالجة طلبات الزوّار بكود على الخادم؟',
};

export type StackAnswers = Partial<Record<keyof typeof stackQuestions, boolean>>;
export type StackAdvice = {
  hosting: Hosting;
  reasons: string[];
  limit: string;
  question: string | null;
  conflict: string | null;
};

// The selected path is the learner's preference, never evidence of a requirement.
export function recommendStack({ hosting = 'undecided', ...answers }: StackAnswers & { hosting?: Hosting }): StackAdvice {
  const reasons: string[] = [];
  if (answers.shared) reasons.push('مشاركة البيانات تحتاج نقطة مشتركة، فكل متصفح يحتفظ بنسخته الخاصة.');
  if (answers.accounts) reasons.push('تحتاج الحسابات الخاصة إلى جهة موثوقة تتحقّق من الهوية والصلاحيات.');
  if (answers.secrets) reasons.push('يمكن للزوّار قراءة كود المتصفح. احتفظ بالمفتاح السري على الخادم.');
  if (answers.runtime) reasons.push('الملفات الثابتة وحدها لا تشغّل كودًا على الخادم عند وصول طلب.');
  const conflict = hosting === 'static' && reasons.length
    ? 'اختيار المتصفح وحده لا يلبّي متطلباتك. ' + reasons[0]
    : null;
  for (const key of Object.keys(stackQuestions) as (keyof typeof stackQuestions)[]) {
    if (typeof answers[key] !== 'boolean') {
      return { hosting: 'undecided', reasons, question: stackQuestions[key], limit: '', conflict };
    }
  }
  if (reasons.length) {
    return {
      hosting: 'server', reasons, question: null, conflict,
      limit: 'تأكّد أن الاستضافة تشغّل كود الخادم. جرّب ببيانات وهمية قبل استخدام أي بيانات حقيقية.',
    };
  }
  return {
    hosting: 'static', question: null, conflict: null,
    reasons: [answers.persist
      ? 'يكفي حفظ البيانات في متصفح واحد. وجود نموذج لإدخالها لا يفرض قاعدة بيانات على خادم.'
      : 'يمكن عرض الصفحة ومعالجة الإدخال في المتصفح دون حفظ دائم.'],
    limit: answers.persist
      ? 'مسح بيانات المتصفح قد يحذف العمل. وفّر تنزيل نسخة احتياطية إذا كان مهمًا.'
      : 'ما يُكتب في الذاكرة يضيع عند تحديث الصفحة.',
  };
}
