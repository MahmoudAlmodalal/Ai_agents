import { launchSteps, type Hosting } from '@/src/data/launchPrompts';

export const LAUNCH_KEY = 'ai-agents:launch-guide:v1';
export const NOTE_LIMIT = 480;
export const PROJECT_LIMIT = 320;
export const launchCount = launchSteps('static').length;
export const designIndex = launchSteps('static').findIndex(step => step.id === 'design');

export interface LaunchDraft {
  idea: string;
  hosting: Hosting;
  // A contiguous prefix of learner-confirmed observations, never generated examples.
  results: string[];
  note: string;
  url: string;
}

export const emptyLaunch: LaunchDraft = { idea: '', hosting: 'undecided', results: [], note: '', url: '' };
export const hostingLabels = {
  undecided: 'لم نحدّد طريقة الاستضافة بعد',
  static: 'موقع ثابت، يعمل في المتصفح دون خادم تطبيقي',
  server: 'تطبيق يحتاج تشغيل خادم أو بيانات مشتركة',
};

// Format check only. Never send the learner's URL to a server or fetch it here.
export function publicAddress(input: string) {
  if (!/^https:\/\//i.test(input.trim()) || /[\s?#\\]/.test(input.trim())) return null;
  try {
    const url = new URL(input.trim());
    const host = url.hostname.replace(/\.$/, '');
    if (url.username || url.password || !host.includes('.') || host.startsWith('[') ||
      /^\d+\.\d+\.\d+\.\d+$/.test(host) || /\.(localhost|local|test|invalid|example|internal|lan)$/.test(host) ||
      host.split('.').some(part => !/^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/.test(part))) return null;
    return url.href;
  } catch { return null; }
}

export function readLaunch(raw: string): LaunchDraft | null {
  try {
    const data = JSON.parse(raw);
    const field = (value: unknown, limit: number) => typeof value === 'string' && value.length <= limit;
    if (!data || !field(data.idea, PROJECT_LIMIT) || !field(data.note, NOTE_LIMIT) || !field(data.url, 500) ||
      !['undecided', 'server', 'static'].includes(data.hosting) || !Array.isArray(data.results) ||
      data.results.length > launchCount || data.results.some((result: string) => !field(result, NOTE_LIMIT) || !result.trim()) ||
      (data.results.length && !data.idea.trim()) ||
      (data.results.length > designIndex && data.hosting === 'undecided') ||
      (data.results.length === launchCount && !publicAddress(data.url))) return null;
    const { idea, results, note, url, hosting } = data;
    return { idea, results, note, url, hosting };
  } catch { return null; }
}

export function resumeFrom(draft: LaunchDraft, index: number): LaunchDraft {
  if (index < 0 || index >= draft.results.length) return draft;
  return {
    idea: draft.idea,
    hosting: index < designIndex ? 'undecided' : draft.hosting,
    results: draft.results.slice(0, index),
    note: draft.results[index],
    url: index === launchCount - 1 ? draft.url : '',
  };
}

export function projectSummary(draft: LaunchDraft) {
  const steps = launchSteps(draft.hosting);
  return [
    'فكرتي: ' + (draft.idea.trim() || 'ساعدني أختار فكرة من مشكلة أواجهها.'),
    'المسار: ' + hostingLabels[draft.hosting],
    ...draft.results.map((result, i) => (i + 1) + '. ' + steps[i].title + ' — ' + result),
  ].join('\n');
}

export function launchPrompt(draft: LaunchDraft, obstacle?: string) {
  const index = draft.results.length;
  const step = launchSteps(draft.hosting)[index];
  if (!step) return '';
  return [
    'أنت مدرّس برمجة يساعدني على إنجاز مشروعي. خاطبني بالعربية واشرح كل مصطلح جديد بكلمات بسيطة.',
    'هذه ملاحظاتي عن المشروع. استعملها كسياق، وتحقّق من أي تعارض بسؤال واحد.',
    projectSummary(draft),
    '',
    'الخطوة ' + (index + 1) + ' من ' + launchCount + ' — ' + step.title,
    (obstacle === undefined ? 'المطلوب: ' : 'سياق الخطوة فقط، لا تنفّذها الآن: ') + step.instruction,
    'المخرج: ' + step.output,
    'كيف أتحقق: ' + step.check,
    '',
    ...(obstacle === undefined ? [
      'ابدأ بسؤال أو إجراء واحد فقط. قل لي أين أنفّذه، ولماذا، وماذا أتوقع أن أرى، ثم انتظر ردي. إن احتجت أمرًا، اسأل عن نظام التشغيل واعرض أمرًا واحدًا ومجلده.',
      'عند نهاية الخطوة أعطني سطرًا قصيرًا أنقله للخطوة التالية فيه القرار أو النتيجة التي شاهدتها وما بقي دون فحص. لا تنتقل تلقائيًا.',
    ] : [
      'توقّف عن تنفيذ المهمة. ساعدني في فهم هذا العائق داخل الخطوة نفسها.',
      'ملاحظتي: ' + (obstacle.trim() || 'اسألني ماذا توقعت وماذا ظهر وأين توقفت.'),
      'افصل بين الملاحظة والسبب المحتمل. اطلب فحصًا واحدًا للقراءة فقط ثم انتظر نتيجتي. اقترح أصغر إصلاح قابل للتراجع وأعد الاختبار نفسه دون تغيير معيار النجاح.',
    ]),
    'لا تخترع ملفات أو نتائج أو رابطًا. لا تطلب أسرارًا أو بيانات شخصية. اشرح الأثر وانتظر موافقتي قبل التغيير أو التثبيت. أحتاج موافقة مستقلة على أي تكلفة أو رفع أو نشر. أُدخل بيانات الحساب بنفسي.',
  ].join('\n');
}

export function launchReport(draft: LaunchDraft) {
  const next = launchSteps(draft.hosting)[draft.results.length];
  return [
    'رحلة مشروعي — سجل شخصي كتبتُه بنفسي',
    projectSummary(draft),
    next ? 'الخطوة التالية: ' + next.title : 'أكملت الفحص بنفسي. لم يفحص الموقع الرابط آليًا.',
    ...(next && draft.note.trim() ? ['مسودة غير مؤكّدة: ' + draft.note.trim()] : []),
    ...(!next && publicAddress(draft.url) ? ['رابط المشروع: ' + publicAddress(draft.url)] : []),
  ].join('\n');
}
