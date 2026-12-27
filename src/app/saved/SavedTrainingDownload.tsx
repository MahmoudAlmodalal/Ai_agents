'use client';

import { useLayoutEffect, useRef, useState } from 'react';
import { readSavedTrainingDownload, type SavedTopicMetadata } from '@/src/lib/offlineStorage';
import type { SavedTrainingFile } from '@/src/lib/savedTrainingFiles';

export function SavedTrainingDownload({ item, file }: { item: SavedTopicMetadata; file: SavedTrainingFile }) {
  const buttonRef = useRef<HTMLButtonElement>(null);
  const cancelRef = useRef<HTMLButtonElement>(null);
  const operation = useRef(0);
  const pending = useRef(false);
  const [status, setStatus] = useState<'idle' | 'checking' | 'requested' | 'unavailable' | 'cancelled'>('idle');
  const statusId = 'saved-training-download-status-' + item.slug;
  useLayoutEffect(() => () => {
    operation.current += 1;
    pending.current = false;
  }, []);

  const cancel = () => {
    if (!pending.current) return;
    operation.current += 1;
    pending.current = false;
    buttonRef.current?.focus();
    setStatus('cancelled');
  };

  const requestDownload = async () => {
    if (pending.current) return;
    pending.current = true;
    const id = ++operation.current;
    const isCurrent = () => operation.current === id && buttonRef.current?.isConnected === true;
    setStatus('checking');
    const finish = (next: 'requested' | 'unavailable') => {
      if (!isCurrent()) return;
      if (cancelRef.current && document.activeElement === cancelRef.current) buttonRef.current?.focus();
      setStatus(next);
    };
    try {
      // Only the current deliberate request can start a download. A cancelled
      // or unmounted result cannot click a link even if its read finishes later.
      const dataUrl = await readSavedTrainingDownload(item, file);
      if (!isCurrent()) return;
      if (!dataUrl) {
        finish('unavailable');
        return;
      }
      const link = document.createElement('a');
      link.href = dataUrl;
      link.download = file.filename;
      link.hidden = true;
      document.body.append(link);
      try { link.click(); } finally { link.remove(); }
      finish('requested');
    } catch {
      finish('unavailable');
    } finally {
      if (isCurrent()) pending.current = false;
    }
  };

  return <div className="basis-full min-w-0 space-y-1 rounded-xl border border-[var(--border-color)] p-2">
    <button ref={buttonRef} type="button" data-saved-training-download="" aria-describedby={statusId} aria-disabled={status === 'checking'}
      onClick={() => void requestDownload()} onKeyDown={event => { if (event.key === 'Enter' && event.repeat) event.preventDefault(); }}
      className="inline-flex min-h-[44px] max-w-full min-w-[44px] items-center rounded-lg px-2 text-start text-sm font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)] aria-disabled:opacity-60">
      <span className="min-w-0 [overflow-wrap:anywhere]">{file.kind === 'rubric-print' ? 'نزّل نسخة الطباعة من النسخة المحفوظة:' : file.kind === 'rubric' ? 'نزّل ورقة الدليل من النسخة المحفوظة:' : file.kind === 'supplemental-example' ? 'نزّل مصدر المثال الإضافي من النسخة المحفوظة:' : 'نزّل الملف من النسخة المحفوظة:'} <bdi dir="ltr" className={(file.kind === 'rubric' || file.kind === 'rubric-print') ? 'block text-left font-mono text-xs leading-6' : undefined}>{file.filename}</bdi></span>
    </button>
    {status === 'checking' && <button ref={cancelRef} type="button" onClick={cancel}
      onKeyDown={event => { if (event.key === 'Enter' && event.repeat) event.preventDefault(); }}
      className="inline-flex min-h-[44px] min-w-[44px] max-w-full items-center rounded-lg border border-[var(--border-color)] px-3 text-sm font-bold text-[var(--text-main)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">
      إلغاء طلب تجهيز الملف
    </button>}
    <p id={statusId} role="status" className="text-xs leading-6 text-[var(--text-muted)]">
      {status === 'checking' ? 'جارٍ التحقّق من نفس النسخة المحفوظة…'
        : status === 'requested' ? (file.kind === 'rubric-print' ? 'طُلب تنزيل نسخة HTML للطباعة من نفس الحفظ. راجع تنزيلات المتصفح؛ ما تغيّر تقييمك.' : file.kind === 'rubric' ? 'طُلب تنزيل ورقة الدليل من النسخة المحفوظة. راجع تنزيلات المتصفح؛ ما تغيّر تقييمك.' : 'طُلب تنزيل الملف من النسخة المحفوظة. راجع تنزيلات المتصفح للتأكد من حفظه؛ ما انشغّل الكود.')
        : status === 'cancelled' ? 'أُلغي تجهيز الملف قبل طلب التنزيل. لم نغيّر النسخة المحفوظة.'
        : status === 'unavailable' ? 'تعذّر التحقّق من نفس النسخة والملف. لم نطلب تنزيلًا. أعد المحاولة أو افحص المحفوظات من جديد؛ لم نغيّر نسختك.'
        : file.kind === 'supplemental-example' ? 'يفحص رابط المصدر ومطابقته للكود المعروض في نفس النسخة المحفوظة دون فتح الموقع أو تشغيله.'
        : file.kind === 'rubric-print' ? 'يقرأ نسخة الطباعة الفارغة من نفس الحفظ. لا يفتح الموقع أو يطبع تلقائيًا ولا يغيّر تقييمك.' : file.kind === 'rubric' ? 'يقرأ الورقة من نفس النسخة المحفوظة، حتى مع وجود اتصال، دون فتح نسخة الموقع أو تغيير تقييمك.' : 'يقرأ رابط الملف من نفس النسخة المحفوظة، حتى مع وجود اتصال، دون فتح نسخة الموقع أو تشغيل الكود.'}
    </p>
  </div>;
}
