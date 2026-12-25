'use client';

import { useEffect, useRef, useState } from 'react';
import { readSavedTrainingDownload, type SavedTopicMetadata } from '@/src/lib/offlineStorage';
import type { SavedTrainingFile } from '@/src/lib/savedTrainingFiles';

export function SavedTrainingDownload({ item, file }: { item: SavedTopicMetadata; file: SavedTrainingFile }) {
  const active = useRef(true);
  const pending = useRef(false);
  const [status, setStatus] = useState<'idle' | 'checking' | 'requested' | 'unavailable'>('idle');
  const statusId = 'saved-training-download-status-' + item.slug;
  useEffect(() => {
    active.current = true;
    return () => { active.current = false; };
  }, []);

  const requestDownload = async () => {
    if (pending.current) return;
    pending.current = true;
    setStatus('checking');
    try {
      // Read and check the same active copy. If the student changes the
      // search or the card disappears during the read, don't start a download.
      const dataUrl = await readSavedTrainingDownload(item, file);
      if (!active.current) return;
      if (!dataUrl) {
        setStatus('unavailable');
        return;
      }
      const link = document.createElement('a');
      link.href = dataUrl;
      link.download = file.filename;
      link.hidden = true;
      document.body.append(link);
      try { link.click(); } finally { link.remove(); }
      setStatus('requested');
    } catch {
      if (active.current) setStatus('unavailable');
    } finally {
      pending.current = false;
    }
  };

  return <div className="basis-full min-w-0 space-y-1 rounded-xl border border-[var(--border-color)] p-2">
    <button type="button" data-saved-training-download="" aria-describedby={statusId} aria-disabled={status === 'checking'}
      onClick={() => void requestDownload()} onKeyDown={event => { if (event.key === 'Enter' && event.repeat) event.preventDefault(); }}
      className="inline-flex min-h-[44px] max-w-full min-w-[44px] items-center rounded-lg px-2 text-start text-sm font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)] aria-disabled:opacity-60">
      <span className="min-w-0 [overflow-wrap:anywhere]">نزّل الملف من النسخة المحفوظة: <bdi dir="ltr">{file.filename}</bdi></span>
    </button>
    <p id={statusId} role="status" className="text-xs leading-6 text-[var(--text-muted)]">
      {status === 'checking' ? 'جارٍ التحقّق من نفس النسخة المحفوظة…'
        : status === 'requested' ? 'طُلب تنزيل الملف من النسخة المحفوظة. راجع تنزيلات المتصفح للتأكد من حفظه؛ ما انشغّل الكود.'
        : status === 'unavailable' ? 'تعذّر التحقّق من نفس النسخة والملف. لم نطلب تنزيلًا. أعد المحاولة أو افحص المحفوظات من جديد؛ لم نغيّر نسختك.'
        : 'يقرأ رابط الملف من نفس النسخة المحفوظة، حتى مع وجود اتصال، دون فتح نسخة الموقع أو تشغيل الكود.'}
    </p>
  </div>;
}
