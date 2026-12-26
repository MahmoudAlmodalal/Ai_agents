import {LOCAL_LAB_LOG, LOCAL_LAB_LOG_FILENAME} from '@/src/data/localLabs';
import {LOCAL_LAB_LOG_RESOURCE} from '@/src/data/sharedTrainingResources';
import {exampleIndexHints} from './exampleIndexHints';
import type {ReaderSection} from './readerPlace';

function escape(value: string) {
  return value.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')
    .replace(/"/g,'&quot;').replace(/'/g,'&#39;');
}
export const supplementalTrainingLogId = (id: string, mode: 'reader' | 'archive') => mode + '-supplemental-training-log-' + id;

// Same shared blank file; no fabricated results or per-example learner data.
// Opt in only when a unique authored example includes a bounded copy snippet.
export function supplementalTrainingLogSections(html: string, sections: readonly ReaderSection[], coreAnchor?: string) {
  const hints = exampleIndexHints(html, sections, [], new Set());
  return sections.filter(([id]) => id !== coreAnchor && hints.get(id)?.includes('copy'));
}

export function addSupplementalTrainingLogs(
  markup: string,
  selected: readonly ReaderSection[],
  mode: 'reader' | 'archive',
) {
  const returns = new Map<string,string>();
  const action = mode === 'reader'
    ? 'inline-flex min-h-[44px] min-w-[44px] max-w-full items-center rounded-lg px-2 text-sm font-bold underline text-[var(--primary)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)] [overflow-wrap:anywhere]'
    : 'archive-example-return';
  for (const [id, label] of selected) {
    if (!/^[a-z][a-z0-9_-]*$/.test(id)) continue;
    const heading = new RegExp(`(<h[34]\\b[^>]*\\sid=(["'])${id}\\2[^>]*>[\\s\\S]*?<\\/h[34]>)`);
    const target = supplementalTrainingLogId(id,mode);
    const attrs = mode === 'reader'
      ? 'class="no-print my-3 scroll-mt-28 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3 text-sm leading-7 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]"'
      : 'class="archive-extra-training-log"';
    const href = mode === 'reader' ? 'data:text/plain;charset=utf-8,' + encodeURIComponent(LOCAL_LAB_LOG)
      : '../../../' + LOCAL_LAB_LOG_RESOURCE.path;
    const download = mode === 'reader' ? ' download="' + LOCAL_LAB_LOG_FILENAME + '"' : '';
    const guide = '<aside id="' + target + '" tabindex="-1" ' + attrs + ' data-supplemental-training-log="' + id + '" aria-label="سجل التدريب للمثال: ' + escape(label) + '">' +
      '<strong>قبل تجربة المثال أو مراجعته</strong><p>إذا اخترت فحص المقطع، اكتب توقعك وطريقة الفحص في نسخة مستقلة من سجل التدريب. عند عدم التشغيل، اترك «لم يُنفّذ». لا تنقل النتائج المكتوبة إلى خانة المرصود، ولا تخلط هذا السجل مع دليل مشروعك.</p>' +
      '<p>معرّف المثال للسجل: <bdi dir="ltr"><code>' + id + '</code></bdi>.</p>' +
      '<a href="' + escape(href) + '"' + download + ' class="' + action + '" aria-label="' + (mode === 'reader' ? 'نزّل' : 'افتح') + ' سجل التدريب الفارغ للمثال: ' + escape(label) + '">' + (mode === 'reader' ? 'نزّل' : 'افتح') + ' سجل التدريب الفارغ</a></aside>';
    const next = markup.replace(heading, (_, original: string) => original + guide);
    if (next === markup) continue;
    markup = next;
    returns.set(id, '<div class="' + (mode === 'reader' ? 'no-print mt-2 rounded-lg border border-[var(--border-color)] p-2 text-sm leading-7' : 'archive-extra-training-log') + '" data-supplemental-training-return="' + id + '">' +
      '<p>بعد الفحص، كمّل نفس سجل التدريب بالمشاهدات الفعلية والفرق وحدود الدليل؛ إذا لم تفحصه لا تسجّل نتيجة نجاح. ورقة دليل المشروع منفصلة.</p>' +
      '<a href="#' + target + '" class="' + action + '">ارجع لسجل التدريب الفارغ لهذا المثال</a></div>');
  }
  return {markup,returns};
}
