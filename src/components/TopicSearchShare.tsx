'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link2 } from 'lucide-react';
import { parseCatalogLessonAddress } from '@/src/utils/searchUtils';
import { TOPIC_SHARE_QUERY_LIMIT, topicSearchFragment, type SharedTopicSearch } from '@/src/lib/topicSearchLink';

export function TopicSearchShare({ state }: { state: SharedTopicSearch }) {
  const fragment = topicSearchFragment(state);
  const pastedAddress = parseCatalogLessonAddress(state.query);
  // A filter revision keeps an older completion stale even if the user
  // goes from A to B and back to A while the clipboard is still pending.
  const revision = useMemo(() => ({ fragment }), [fragment]);
  const [feedback, setFeedback] = useState<{ revision: typeof revision; url: string; copied: boolean; manual: boolean } | null>(null);
  const [selectionFailed, setSelectionFailed] = useState(false);
  const [pending, setPending] = useState(false);
  const inFlight = useRef(false);
  const copyRequest = useRef(0);
  const copyButton = useRef<HTMLButtonElement>(null);
  const fallback = useRef<HTMLInputElement>(null);
  const result = feedback?.revision === revision ? feedback : null;
  const fallbackUrl = result?.manual ? result.url : null;

  const selectFallback = useCallback(() => {
    const field = fallback.current;
    if (!field) return;
    try {
      field.focus();
      field.select();
      setSelectionFailed(document.activeElement !== field || field.selectionStart !== 0 || field.selectionEnd !== field.value.length);
    } catch {
      setSelectionFailed(true);
    }
  }, []);

  function dismissFallback() {
    // Closing the field cancels its pending feedback, not the browser clipboard request.
    copyRequest.current += 1;
    setFeedback(null);
    setSelectionFailed(false);
    copyButton.current?.focus();
  }

  useEffect(() => {
    // Don't interrupt someone who moved on to edit their search.
    if (!fallbackUrl || document.activeElement !== copyButton.current) return;
    selectFallback();
  }, [fallbackUrl, selectFallback]);

  async function copySearch() {
    if (!fragment || inFlight.current) return;
    inFlight.current = true;
    setPending(true);
    const request = ++copyRequest.current;
    if (!fallbackUrl) {
      setFeedback(null);
      setSelectionFailed(false);
    }
    // The search lives in the fragment, not a server query parameter.
    const url = new URL('/', window.location.origin);
    url.hash = fragment;
    try {
      await navigator.clipboard.writeText(url.href);
      if (copyRequest.current === request) setFeedback({ revision, url: url.href, copied: true, manual: Boolean(fallbackUrl) });
    } catch {
      if (copyRequest.current === request) setFeedback({ revision, url: url.href, copied: false, manual: true });
    } finally {
      inFlight.current = false;
      setPending(false);
    }
  }

  return (
    <>
      <button ref={copyButton} type="button" onClick={() => void copySearch()} disabled={!fragment} aria-disabled={pending || undefined} aria-describedby="share-topic-search-hint"
        onKeyDown={event => {
          // A completed clipboard request must not turn a held Enter into another copy.
          if (event.key === 'Enter' && event.repeat) event.preventDefault();
        }}
        className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-[var(--border-color)] bg-[var(--bg-surface)] px-3 py-2 text-xs font-bold text-[var(--primary)] hover:border-[var(--primary)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)] disabled:opacity-60 aria-disabled:opacity-60">
        <Link2 className="h-4 w-4" aria-hidden="true" /> نسخ رابط نتائج البحث
      </button>
      <p id="share-topic-search-hint" className="w-full text-xs leading-5 text-[var(--text-muted)]">
        {fragment ? (pastedAddress ? 'رابط البحث يضم مسار الدرس المحلي والفلاتر فقط، بدون عنوان الموقع السابق أو تفاصيل الرابط الملصق.' : 'الرابط يحتوي كلمات البحث والفلاتر الظاهرة فقط، ولا يتضمن مفضلاتك أو سجلات تعلّمك.') : `قصّر البحث إلى ${TOPIC_SHARE_QUERY_LIMIT} حرفًا أو أقل لإنشاء رابط.`}
      </p>
      <p role="status" aria-live="polite" className={result || pending ? 'w-full text-xs font-bold text-[var(--text-main)]' : 'sr-only'}>
        {pending ? 'جارٍ نسخ الرابط…' : result?.copied ? 'تم نسخ رابط النتائج.' : result
          ? selectionFailed
            ? 'تعذّر تحديد الرابط تلقائيًا. حدّد النص بنفسك داخل الحقل وانسخه.'
            : 'تعذر النسخ التلقائي. الرابط متاح للنسخ اليدوي.'
          : ''}
      </p>
      {fallbackUrl && (
        <div className="grid w-full min-w-0 gap-2 sm:grid-cols-[minmax(0,1fr)_auto]"
          onKeyDown={event => {
            if (event.key !== 'Escape' || event.nativeEvent.isComposing || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
            event.preventDefault();
            event.stopPropagation();
            dismissFallback();
          }}>
          <input ref={fallback} aria-label="رابط نتائج البحث للنسخ اليدوي" type="text" inputMode="url" readOnly dir="ltr" value={fallbackUrl}
            className="min-h-[44px] w-full min-w-0 rounded-lg border border-[var(--border-color)] bg-[var(--bg-surface)] px-2 text-xs text-[var(--text-main)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]" />
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={selectFallback}
              className="min-h-[44px] rounded-lg border border-[var(--border-color)] px-3 text-xs font-bold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">تحديد الرابط للنسخ</button>
            <button type="button" onClick={dismissFallback}
              className="min-h-[44px] rounded-lg border border-[var(--border-color)] px-3 text-xs font-bold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">إغلاق النسخ اليدوي</button>
          </div>
        </div>
      )}
    </>
  );
}
