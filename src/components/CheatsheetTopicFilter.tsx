'use client';

import { useEffect, useId, useMemo, useRef, useState, useSyncExternalStore, type MouseEvent, type ReactNode } from 'react';
import { Search } from 'lucide-react';
import { buildCheatsheetTopicIndex, findCheatsheetTopics, type CheatsheetTopicSearchEntry } from '@/src/lib/cheatsheetTopicSearch';
import { createHistoryScopedNavigationReturn, internalSameTabLink, restoreResultFocus } from '@/src/lib/localNavigationReturn';

type Entry = CheatsheetTopicSearchEntry & { content: ReactNode };
type ReturnTarget = { topic: string; reference: string };
const cheatsheetReturn = createHistoryScopedNavigationReturn<ReturnTarget & { query: string; previous: string | null }>();
const subscribe = () => () => {};
const onClient = () => true;
const onServer = () => false;
const recoveryQueries = ['درس ٣١', 'docs/SRS.md', 'خطة تنفيذ الواجهة على مراحل'] as const;
const focusRing = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]';

function focusCheatsheetDestination(target:HTMLElement|null|undefined) {
  if (!target) return;
  target.focus({ preventScroll: true });
  target.scrollIntoView({ behavior: 'instant', block: 'center' });
  // Filtering hides other cards and can shift the active result after the
  // key event. At enlarged text, keep the focused control in view once
  // layout settles, without overriding a subsequent focus decision.
  requestAnimationFrame(() => {
    if (!target.isConnected || document.activeElement !== target) return;
    const rect = target.getBoundingClientRect();
    const hit = document.elementFromPoint(rect.x + rect.width / 2, rect.y + rect.height / 2);
    if (rect.top < 0 || rect.bottom > window.innerHeight || !target.contains(hit)) {
      target.scrollIntoView({ behavior: 'instant', block: 'center' });
    }
  });
}

export function CheatsheetTopicFilter({ entries }: { entries: readonly Entry[] }) {
  const id = useId();
  const input = useRef<HTMLInputElement>(null);
  const firstSuggestion = useRef<HTMLButtonElement>(null);
  const directory = useRef<HTMLDivElement>(null);
  const [returnTarget, setReturnTarget] = useState<(ReturnTarget & { from: string }) | null>(null);
  const [ready, setReady] = useState(false);
  const interactive = useSyncExternalStore(subscribe, onClient, onServer);
  const [query, setQuery] = useState('');
  const [previousQuery, setPreviousQuery] = useState<string | null>(null);
  const index = useMemo(() => buildCheatsheetTopicIndex(entries), [entries]);
  const hits = useMemo(() => new Set(findCheatsheetTopics(query, index)), [index, query]);
  const suggestions = useMemo(() => recoveryQueries.filter(value => findCheatsheetTopics(value, index).length > 0), [index]);

  function focusSearch() {
    focusCheatsheetDestination(input.current);
  }
  function replaceQuery(next: string, previous: string | null = null) {
    setQuery(next);
    setPreviousQuery(previous);
    setReturnTarget(null);
    focusSearch();
  }

  function clear() {
    replaceQuery('');
  }

  useEffect(() => {
    if (!interactive) return;
    const from = window.location.href;
    return cheatsheetReturn.takeAfterTraversal(from, previous => {
      if (!directory.current?.isConnected) return;
      if (previous && window.location.href === from) {
        setQuery(previous.query);
        setPreviousQuery(previous.previous);
        setReturnTarget({ topic: previous.topic, reference: previous.reference, from });
      }
      setReady(true);
    });
  }, [interactive]);

  useEffect(() => {
    if (!returnTarget) return;
    const frame = window.requestAnimationFrame(() => {
      if (window.location.href !== returnTarget.from || !directory.current?.isConnected) { setReturnTarget(null); return; }
      const card = Array.from(directory.current?.querySelectorAll<HTMLDetailsElement>('details[data-cheatsheet-topic]') ?? [])
        .find(item => item.dataset.cheatsheetTopic === returnTarget.topic);
      const link = Array.from(card?.querySelectorAll<HTMLAnchorElement>('a[data-cheatsheet-reference]') ?? [])
        .find(item => item.dataset.cheatsheetReference === returnTarget.reference);
      if (card?.isConnected && link?.isConnected && hits.has(returnTarget.topic)) {
        card.open = true;
        // On fragment history traversal Next can focus the directory heading.
        const restoredHeading = window.location.hash === '#cheatsheet-topics' ? document.getElementById('cheatsheet-topics') : null;
        restoreResultFocus(link, restoredHeading);
      }
      setReturnTarget(null);
    });
    return () => window.cancelAnimationFrame(frame);
  }, [returnTarget, hits]);

  function handleDirectoryLink(event: MouseEvent<HTMLDivElement>) {
    const link = internalSameTabLink(event);
    if (link?.hasAttribute('data-cheatsheet-return-to-finder') && input.current) {
      event.preventDefault();
      input.current.focus({ preventScroll: true });
      input.current.scrollIntoView({ behavior: 'instant', block: 'center' });
      return;
    }
    const reference = link?.dataset.cheatsheetReference;
    const topic = link?.closest<HTMLElement>('details[data-cheatsheet-topic]')?.dataset.cheatsheetTopic;
    if (reference && topic) cheatsheetReturn.remember(window.location.href, { topic, reference, query, previous: previousQuery });
  }

  return (
    <div ref={directory} onClickCapture={handleDirectoryLink} className="mt-5 space-y-3">
      {interactive && ready && (
        <div role="search" aria-label="البحث في مخرجات الدروس" className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-4">
          <label htmlFor={id} className="flex items-center gap-2 text-sm font-bold text-[var(--text-main)]">
            <Search className="h-4 w-4 text-[var(--primary)]" aria-hidden="true" />
            ابحث عن مخرج درس
          </label>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <input
              id={id}
              ref={input}
              type="search"
              dir="auto"
              value={query}
              placeholder="مثل: ٠٤، SRS، أو docs/SRS.md"
              aria-describedby={`${id}-hint`}
              aria-keyshortcuts="Enter Escape"
              onChange={(event) => { setQuery(event.currentTarget.value); setPreviousQuery(null); setReturnTarget(null); }}
              onKeyDown={(event) => {
                if (event.nativeEvent.isComposing || event.nativeEvent.keyCode === 229 || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey || !query) return;
                if (event.key === 'Escape') {
                  event.preventDefault();
                  if (!event.repeat) clear();
                } else if (event.key === 'Enter' && query.trim()) {
                  const destination = directory.current?.querySelector<HTMLElement>('[data-cheatsheet-result]:not([hidden]) summary')
                    ?? firstSuggestion.current;
                  if (!destination) return;
                  event.preventDefault();
                  focusCheatsheetDestination(destination);
                }
              }}
              className={`min-h-[44px] min-w-0 flex-1 basis-44 rounded-lg border border-[var(--border-color)] bg-[var(--bg-surface)] px-3 text-sm text-[var(--text-main)] [&::-webkit-search-cancel-button]:appearance-none ${focusRing}`}
            />
            {query && <button type="button" onClick={clear} className={`min-h-[44px] rounded-lg border border-[var(--border-color)] px-3 text-sm font-bold text-[var(--primary)] ${focusRing}`}>مسح البحث</button>}
          </div>
          {previousQuery !== null && <div className="mt-2 flex min-w-0 flex-wrap items-center gap-2">
            <button type="button" onClick={() => replaceQuery(previousQuery)}
              onKeyDown={event => {
                if (event.nativeEvent.isComposing || event.nativeEvent.keyCode === 229 || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
                if (event.key === 'Enter' && event.repeat) event.preventDefault();
                if (event.key === 'Escape') { event.preventDefault(); if (!event.repeat) focusSearch(); }
              }}
              aria-describedby={`${id}-undo-hint`}
              className={`min-h-[44px] max-w-full rounded-lg border border-[var(--border-color)] bg-[var(--bg-surface)] px-3 text-start text-sm font-bold text-[var(--primary)] [overflow-wrap:anywhere] ${focusRing}`}>ارجع لعبارة البحث السابقة</button>
            <p id={`${id}-undo-hint`} className="min-w-0 text-xs leading-6 text-[var(--text-muted)]">يرجع البحث الأصلي بدون تغيير البطاقات المفتوحة؛ ما بينحفظ في الرابط أو سجلاتك.</p>
          </div>}
          <p id={`${id}-hint`} className="mt-2 text-xs leading-6 text-[var(--text-muted)]">اكتب اسم الدرس، أو رقمه مثل «درس ٣١»، أو اسم ملف المخرج أو المسودة أو البرومبت المرتبط. <kbd dir="ltr">Enter</kbd> ينقلك لأول بطاقة مطابقة بدون فتحها، أو لأول اقتراح إذا ما في نتائج. الاقتراح ما بيتطبّق لحد ما تختاره. بعد اختياره فيك ترجع لعبارة البحث السابقة، أو تعدّل البحث من جديد. زرّ الرجوع بالمتصفح بيستعيد البحث عند الرجوع من مرجع، أما فتح الفهرس من قائمة التنقل من جديد فبيبدأ بدون بحث. <kbd dir="ltr">Escape</kbd> من عنوان البطاقة المطابقة أو الاقتراح بيرجعك للبحث بدون مسح النص أو تغيير حالة البطاقة، ومن الخانة بيمسحه.</p>
          <p role="status" className="text-xs leading-6 text-[var(--text-muted)]">
            {hits.size === 0 ? 'ما لقينا درس مطابق.' : `المعروض: ${hits.size} من ${entries.length} درسًا`}
          </p>
          {hits.size === 0 && suggestions.length > 0 && <section aria-labelledby={`${id}-examples`} className="mt-3" onKeyDown={event => {
            if (event.nativeEvent.isComposing || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
            // A held Enter that moved focus here is not consent to use the suggestion.
            if (event.key === 'Enter' && event.repeat) event.preventDefault();
            if (event.key === 'Escape') {
              event.preventDefault();
              event.stopPropagation();
              if (event.repeat) return;
              input.current?.focus({ preventScroll: true });
              input.current?.scrollIntoView({ behavior: 'instant', block: 'center' });
            }
          }}>
            <h3 id={`${id}-examples`} className="text-sm font-bold">جرّب البحث برقم أو ملف أو اسم برومبت</h3>
            <div className="mt-2 flex flex-wrap gap-2">
              {suggestions.map((value, position) => <button key={value} ref={position === 0 ? firstSuggestion : undefined} type="button" dir="auto" onClick={() => replaceQuery(value, query.trim() ? query : null)}
                className={`min-h-[44px] max-w-full rounded-lg border border-[var(--border-color)] bg-[var(--bg-surface)] px-3 text-start text-sm font-bold text-[var(--primary)] [overflow-wrap:anywhere] ${focusRing}`}>
                {value}
              </button>)}
            </div>
          </section>}
        </div>
      )}
      {(!interactive || !ready) && <p className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 text-sm leading-7 text-[var(--text-muted)]">
        إذا البحث مش متاح، كل الدروس موجودة بالقائمة أدناه. افتح عنوان الدرس لتشوف ملف المخرج والبرومبت المرتبط إذا وُجد.
      </p>}
      {entries.map(({ slug, content }) => <div key={slug} data-cheatsheet-result hidden={!hits.has(slug)}
        onKeyDownCapture={interactive ? event => {
          if (event.defaultPrevented || event.nativeEvent.isComposing || event.nativeEvent.keyCode === 229 ||
              event.altKey || event.ctrlKey || event.metaKey || event.shiftKey ||
              !(event.target instanceof HTMLElement)) return;
          // A held Enter can move from the finder to the native disclosure.
          // Only a fresh press should open or close that result.
          if (event.key === 'Enter' && event.repeat && event.target.closest('summary')) event.preventDefault();
          // Return from the result's own heading without touching any nested
          // editor, prompt controls, or the open/closed state of the card.
          if (event.key === 'Escape' && query.trim() && hits.has(slug) &&
              event.target.matches('details[data-cheatsheet-topic] > summary')) {
            event.preventDefault();
            event.stopPropagation();
            if (!event.repeat) focusSearch();
          }
        } : undefined}>{content}</div>)}
    </div>
  );
}
