'use client';

import React from 'react';
import { TopicItem } from '@/src/types/topic';
import {
  applicationChecklistItemKey,
  EMPTY_APPLICATION_CHECKLIST,
  getApplicationChecklistSnapshot,
  retryApplicationChecklistStorage,
  subscribeApplicationChecklist,
  toggleApplicationChecklistItem,
  type ApplicationChecklistSnapshot,
} from '@/src/lib/applicationChecklist';

const storageMessages = {
  'read-error': 'تعذر قراءة الاختيارات المحفوظة. اختياراتك الحالية متاحة خلال هذه الجلسة؛ قد تفقدها عند إعادة تحميل الصفحة.',
  'write-error': 'تعذر حفظ الاختيارات على هذا الجهاز. اختياراتك الحالية متاحة خلال هذه الجلسة؛ قد تفقدها عند إعادة تحميل الصفحة.',
  invalid: 'بيانات القائمة المحفوظة غير صالحة؛ تُركت دون تغيير. اختياراتك الحالية متاحة خلال هذه الجلسة؛ قد تفقدها عند إعادة تحميل الصفحة.',
};

const checklistNumber = new Intl.NumberFormat('ar-PS');

function sessionCopyChanges(snapshot: ApplicationChecklistSnapshot, items: string[]) {
  const pending = new Map(snapshot.sessionOnlyChanges.map(change => [change.itemKey, change.checked]));
  return items.flatMap(item => {
    const checked = pending.get(applicationChecklistItemKey(item));
    return checked === undefined ? [] : [{ item, checked }];
  });
}

function canDownloadSession(snapshot: ApplicationChecklistSnapshot, items: string[]) {
  return Object.hasOwn(storageMessages, snapshot.storageStatus) && (
    items.some(item => snapshot.selected.has(applicationChecklistItemKey(item))) ||
    sessionCopyChanges(snapshot, items).length > 0
  );
}

export function ApplicationChecklist({ topic, items, evidenceHref }: { topic: TopicItem; items: string[]; evidenceHref?: string }) {
  const helpId = React.useId();
  const evidenceHelpId = React.useId();
  const progressRef = React.useRef<HTMLParagraphElement>(null);
  const checklistRef = React.useRef<HTMLDivElement>(null);
  const retryRef = React.useRef<HTMLButtonElement>(null);
  const evidenceRef = React.useRef<HTMLAnchorElement>(null);
  const sessionExportRef = React.useRef<HTMLAnchorElement>(null);
  const [ready, setReady] = React.useState(false);
  React.useEffect(() => setReady(true), []);
  const getSnapshot = React.useCallback(() => getApplicationChecklistSnapshot(topic.slug), [topic.slug]);
  const subscribe = React.useCallback((listener: () => void) => subscribeApplicationChecklist(topic.slug, () => {
    const next = getSnapshot();
    const { selected, storageStatus } = next;
    const active = document.activeElement;
    const retryDisappears = active === retryRef.current && storageStatus !== 'read-error' && storageStatus !== 'write-error';
    // A change in another tab can remove this link while it has keyboard focus.
    const evidenceDisappears = active === evidenceRef.current && items.some(item => !selected.has(applicationChecklistItemKey(item)));
    const sessionExportDisappears = active === sessionExportRef.current && !canDownloadSession(next, items);
    if (active && (retryDisappears || evidenceDisappears || sessionExportDisappears)) {
      progressRef.current?.focus();
    }
    listener();
  }), [topic.slug, getSnapshot, items]);
  const snapshot = React.useSyncExternalStore(subscribe, getSnapshot, () => EMPTY_APPLICATION_CHECKLIST);
  const { selected, storageStatus } = snapshot;
  const message = storageStatus in storageMessages ? storageMessages[storageStatus as keyof typeof storageMessages] : null;
  const selectedItems = items.filter(item => selected.has(applicationChecklistItemKey(item)));
  const selectedCount = selectedItems.length;
  const allSelected = ready && items.length > 0 && selectedCount === items.length;
  const pendingChanges = sessionCopyChanges(snapshot, items);
  const sessionCopy = ready && canDownloadSession(snapshot, items)
    ? [
      'اختيارات قائمة التطبيق: ' + topic.title, '',
      'هذه الاختيارات الظاهرة في الجلسة فقط، ولا تثبت إنجاز التمرين ولا تؤكّد حالة التخزين. الملف للرجوع إليه يدويًا، وليس للاستيراد.', '',
      'البنود المحدّدة في الجلسة الحالية:',
      ...(selectedCount > 0 ? selectedItems.map(item => '- ' + item) : ['لا توجد بنود محدّدة في الجلسة الحالية.']),
      '',
      ...(pendingChanges.length > 0 ? [
        'تغييرات محلية لم يُؤكّد حفظها:',
        ...pendingChanges.map(({ item, checked }) => '- ' + (checked ? 'تحديد لم يُؤكّد حفظه: ' : 'إلغاء تحديد لم يُؤكّد حفظه: ') + item),
        '',
      ] : []),
    ].join('\n')
    : null;
  const canRetry = storageStatus === 'read-error' || storageStatus === 'write-error';

  return (
    <div ref={checklistRef} role="group" aria-label="قائمة تحقق التطبيق" aria-describedby={helpId} className="space-y-2.5">
      <p id={helpId} className="text-xs leading-6 text-[var(--text-muted)]">
        هذه قائمة تقييم ذاتي لتطبيقك، مستقلة عن قراءة المواضيع أو تقدم التصفح. علامة الاختيار تذكير إلك، مش دليل إنك نفّذت البند. تُحفظ الاختيارات محلياً في هذا المتصفح على هذا الجهاز فقط، وتُفقد عند مسح بيانات المتصفح ولا تنتقل إلى متصفح آخر.
      </p>
      <p ref={progressRef} data-application-checklist-selection-count="" tabIndex={-1} hidden={storageStatus === 'loading'} className="rounded-sm text-xs font-bold leading-6 text-[var(--text-main)] focus-visible:outline-2 focus-visible:outline-offset-2">
        البنود المحدّدة: {checklistNumber.format(selectedCount)} من {checklistNumber.format(items.length)}
      </p>
      {!ready && <p className="text-xs leading-6 text-[var(--text-muted)] print:hidden">يمكنك قراءة البنود، لكن تحديدها وحفظها يحتاج إلى تفعيل JavaScript.</p>}
      <p data-application-checklist-blank-handout="" className="hidden text-xs font-bold leading-6">
        ورقة تطبيق فارغة: الخانات جاهزة للتعبئة، وما بتعرض اختيارات أي طالب.
      </p>
      {(!ready || storageStatus === 'loading') && <p data-application-checklist-print-limitation="" className="hidden text-xs leading-6 print:block">خانات الطباعة فارغة لأن العلامات المحفوظة مش محمّلة، مش لأنها ممسوحة.</p>}
      {ready && message && <p data-application-checklist-print-limitation="" className="hidden text-xs leading-6 print:block">
        الطباعة بتعرض حالة القائمة في الجلسة الحالية. ما بتأكد إن العلامات المحفوظة انقرأت أو إن التعديلات انحفظت.
      </p>}
      {ready && items.length > 0 && <button type="button" aria-disabled={allSelected} onClick={() => {
        const firstUnselected = checklistRef.current?.querySelector<HTMLInputElement>('input[type="checkbox"]:not(:disabled):not(:checked)');
        if (!firstUnselected) return;
        firstUnselected.focus({ preventScroll: true });
        firstUnselected.scrollIntoView({ block: 'center', behavior: 'instant' });
      }} className="no-print inline-flex min-h-[44px] items-center rounded-lg border border-[var(--border-color)] px-2 text-xs font-bold text-[var(--primary)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)] aria-disabled:cursor-default aria-disabled:opacity-60">
        روح لأول بند مش محدّد
      </button>}
      {items.map((item) => {
        const key = applicationChecklistItemKey(item);
        return (
          <label key={key} className="application-checklist-row flex min-h-[44px] items-start gap-2.5 py-2 text-xs sm:text-sm text-[var(--text-muted)] cursor-pointer">
            <input
              type="checkbox"
              disabled={!ready}
              checked={selected.has(key)}
              onChange={(event) => toggleApplicationChecklistItem(topic.slug, item, event.target.checked)}
              className="mt-0.5 h-4 w-4 accent-emerald-600 shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600"
            />
            <span className="print-checklist-mark" aria-hidden="true" />
            <span className="leading-5">{item}</span>
          </label>
        );
      })}
      <div aria-live="polite" className={allSelected ? 'no-print rounded-lg border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-2 text-xs leading-6 text-[var(--text-muted)]' : 'no-print sr-only'}>
        {allSelected && <p><strong className="text-[var(--text-main)]">حدّدت كل البنود.</strong> قبل التسليم، اختَر بندًا واحدًا واربطه بملف أو نتيجة شفتها فعلاً. لو ما عندك دليل، اكتب شو لسه بدّه فحص.</p>}
      </div>
      {allSelected && evidenceHref && <div className="no-print">
        <a ref={evidenceRef} href={evidenceHref} aria-describedby={evidenceHelpId}
          className="inline-flex min-h-[44px] items-center rounded-md px-2 text-xs font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">
          افتح معايير مراجعة دليلك
        </a>
        <p id={evidenceHelpId} className="text-xs leading-6 text-[var(--text-muted)]">الرابط بيفتح معايير نفس الدرس. ما بيسجّل حكمًا وما بيغيّر علاماتك.</p>
      </div>}
      {message && <p role="status" className="no-print text-xs leading-6 text-amber-700 dark:text-amber-300">{message}</p>}
      {sessionCopy && (
        <div className="print:hidden">
          <p className="text-xs leading-6 text-[var(--text-muted)]">قبل ما تعيد تحميل الصفحة، نزّل نسخة من اختيارات الجلسة الحالية وتغييراتها اللي ما تأكّد حفظها، بما فيها إلغاء التحديد، إذا بدك ترجع إلها يدويًا.</p>
          <a ref={sessionExportRef} href={`data:text/plain;charset=utf-8,${encodeURIComponent(sessionCopy)}`} download={`${topic.slug}-checklist.txt`}
            className="inline-flex min-h-[44px] items-center rounded-lg px-2 text-xs font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2">
            نزّل اختيارات الجلسة
          </a>
        </div>
      )}
      {canRetry && (
        <button ref={retryRef} type="button" onClick={retryApplicationChecklistStorage}
          className="min-h-[44px] rounded-lg border border-amber-300 px-3 text-xs font-bold text-amber-800 hover:bg-amber-100 focus-visible:outline-2 focus-visible:outline-offset-2 dark:border-amber-800 dark:text-amber-200 dark:hover:bg-amber-950 print:hidden">
          {storageStatus === 'read-error' ? 'إعادة محاولة القراءة' : 'إعادة محاولة الحفظ'}
        </button>
      )}
    </div>
  );
}
