'use client';

import { useCallback, useEffect, useMemo, useRef, useState, type MouseEvent } from 'react';
import Link from 'next/link';
import { ArrowDownLeft, ChevronDown, Link2 } from 'lucide-react';
import { CopyPageLink, CopyPageLinkScope } from '@/src/components/CopyPageLink';
import { BidiText } from '@/src/components/BidiText';
import { createHistoryScopedNavigationReturn, internalSameTabLink, restoreResultFocus } from '@/src/lib/localNavigationReturn';
import { FAQ_GROUPS, FAQ_QUESTION_COUNT as totalQuestions } from './faqContent';
import { faqMatches } from './faqSearch';

const faqReturn = createHistoryScopedNavigationReturn<{ source: string; query: string }>();
const emptyGlossaryLinkId = 'faq-no-results-glossary';
const faqStageEntryId = (id: string) => `faq-index-entry-${id}`;
const focusRing = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]';

export function FaqDirectory() {
  const [ready, setReady] = useState(false);
  const [{ query, displacedQuery }, setSearch] = useState<{ query: string; displacedQuery: string | null }>({ query: '', displacedQuery: null });
  const setQuery = useCallback((value: string) => setSearch({ query: value, displacedQuery: null }), []);
  const [returnSource, setReturnSource] = useState<{ source: string; from: string } | null>(null);
  const matches = useMemo(() => faqMatches(query), [query]);
  const inputRef = useRef<HTMLInputElement>(null);
  const firstSearchSuggestion = useRef<HTMLButtonElement>(null);
  const frame = useRef(0);
  function focusSearch() {
    const input = inputRef.current;
    if (!input) return;
    input.focus({ preventScroll: true });
    input.scrollIntoView({ behavior: 'instant', block: 'center' });
  }

  const clearSearch = () => {
    setQuery('');
    focusSearch();
  };

  const visitFragment = useCallback((honorExistingFocus: boolean) => {
    window.cancelAnimationFrame(frame.current);
    const id = window.location.hash.slice(1);
    const group = FAQ_GROUPS.find(item => item.id === id || item.questions.some(faq => id === `faq-question-${faq.id}`));
    if (!group) return;
    const isQuestion = id.startsWith('faq-question-');
    const matchingIds = isQuestion ? [id.slice('faq-question-'.length)] : group.questions.map(faq => faq.id);
    setSearch(previous => {
      if (!previous.query.trim()) return previous;
      const previousMatches = faqMatches(previous.query);
      return matchingIds.some(question => previousMatches.has(question))
        ? previous
        : { query: '', displacedQuery: previous.query };
    });

    // Filtering may have hidden the shared destination. Let React reveal it
    // before restoring the native disclosure and keyboard focus.
    frame.current = window.requestAnimationFrame(() => {
      frame.current = window.requestAnimationFrame(() => {
        if (window.location.hash !== `#${id}`) return;
        const target = document.getElementById(id);
        if (!target || (honorExistingFocus && document.activeElement !== document.body && document.activeElement !== target)) return;
        if (isQuestion) {
          const details = target.closest('details');
          if (details) details.open = true;
        }
        target.focus({ preventScroll: true });
        target.scrollIntoView({ block: 'start', behavior: 'instant' });
      });
    });
  }, []);

  useEffect(() => {
    const sourceUrl = window.location.href;
    const onHash = () => visitFragment(false);
    // Resolve browser history before exposing search controls: a fresh
    // global navigation must not inherit a filter from a different entry.
    const cancelReturn = faqReturn.takeAfterTraversal(sourceUrl, previous => {
      if (previous && window.location.href === sourceUrl) {
        setQuery(previous.query);
        setReturnSource({ source: previous.source, from: sourceUrl });
      } else {
        visitFragment(true);
      }
      setReady(true);
    });
    window.addEventListener('hashchange', onHash);
    return () => {
      cancelReturn();
      window.cancelAnimationFrame(frame.current);
      window.removeEventListener('hashchange', onHash);
    };
  }, [visitFragment, setQuery]);

  useEffect(() => {
    if (!returnSource) return;
    const restoreFrame = window.requestAnimationFrame(() => {
      if (window.location.href !== returnSource.from) {
        setReturnSource(null);
        return;
      }
      const target = document.getElementById(returnSource.source);
      if (returnSource.source === emptyGlossaryLinkId) {
        if (target) restoreResultFocus(target);
      } else {
        const question = target?.closest('details');
        const link = question?.querySelector<HTMLAnchorElement>('a[data-faq-reference]');
        if (question && link) {
          question.open = true;
          restoreResultFocus(link);
        }
      }
      setReturnSource(null);
    });
    return () => window.cancelAnimationFrame(restoreFrame);
  }, [returnSource]);

  function rememberReference(event: MouseEvent<HTMLAnchorElement>, source: string) {
    if (internalSameTabLink(event)) faqReturn.remember(window.location.href, { source, query });
  }

  function revisitCurrentFragment(event: MouseEvent<HTMLAnchorElement>) {
    if (event.defaultPrevented || event.button !== 0 || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey ||
        event.currentTarget.hash !== window.location.hash) return;
    // Selecting the same native hash does not fire hashchange. Restore a
    // filtered-out destination without creating a duplicate Back entry.
    event.preventDefault();
    visitFragment(false);
  }

  return <CopyPageLinkScope>
      {ready && <div role="search" aria-label="الأسئلة الشائعة" className="mt-5 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-4">
        <label htmlFor="faq-search" className="block text-sm font-black">ابحث في الأسئلة الشائعة</label>
        <div className="mt-2 flex flex-wrap gap-2">
          <input ref={inputRef} id="faq-search" type="search" dir="auto" value={query}
            aria-describedby="faq-search-keys" aria-keyshortcuts="Enter Escape"
            onChange={event => setQuery(event.target.value)} onKeyDown={event => {
              if (event.nativeEvent.isComposing || event.nativeEvent.keyCode === 229 || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
              if (event.key === 'Escape' && query) {
                event.preventDefault();
                if (!event.repeat) clearSearch();
              }
              if (event.key === 'Enter' && query.trim()) {
                const id = matches.values().next().value;
                const destination = (id && document.getElementById(`faq-question-${id}`)) || firstSearchSuggestion.current;
                if (!destination) return;
                event.preventDefault();
                if (event.repeat) return;
                destination.focus({ preventScroll: true });
                destination.scrollIntoView({ behavior: 'instant', block: 'center' });
              }
            }} placeholder="مثال: متابعة القراءة أو API Key"
            className={`min-h-[44px] min-w-0 grow basis-48 rounded-xl border border-[var(--border-color)] bg-[var(--bg-body)] px-3 py-2 text-sm ${focusRing}`} />
          {query && <button type="button" onClick={clearSearch} className={`min-h-[44px] rounded-xl border border-[var(--border-color)] px-3 text-sm font-bold ${focusRing}`}>امسح البحث</button>}
        </div>
        {displacedQuery !== null && <div className="mt-2 flex flex-wrap items-center gap-x-2 text-xs leading-6 text-[var(--text-muted)]">
          <p id="faq-restore-search-help">انشالت عبارة البحث مؤقتًا عشان تفتح الوجهة اللي اخترتها.</p>
          <button type="button" aria-describedby="faq-restore-search-help" onClick={() => {
            setQuery(displacedQuery);
            focusSearch();
          }} className={`min-h-[44px] rounded-lg border border-[var(--border-color)] px-3 font-bold text-[var(--primary)] ${focusRing}`}>
            استرجع البحث السابق
          </button>
        </div>}
        <p id="faq-search-keys" className="mt-2 text-xs leading-6 text-[var(--text-muted)]"><bdi dir="ltr">Enter</bdi> ينقلك لأول سؤال مطابق أو لأول اقتراح بدون تفعيله. اضغط مرة جديدة للفتح أو التطبيق. و<bdi dir="ltr">Escape</bdi> من الاقتراح بيرجعك للبحث بدون مسح النص، ومن داخل الخانة بيمسح النص.</p>
        <p role="status" className="mt-2 text-sm text-[var(--text-muted)]">
          {query.trim() ? (matches.size ? `${matches.size} من ${totalQuestions} سؤالًا` : 'ما لقينا سؤال مطابق.') : `${totalQuestions} سؤالًا في أربع مجموعات.`}
        </p>
      </div>}
      <nav aria-labelledby="faq-stages-title" className="my-6">
        <h2 id="faq-stages-title" tabIndex={-1} className={`scroll-mt-28 rounded-md text-lg font-black ${focusRing}`}>اختَر المرحلة اللي أنت فيها</h2>
        {!ready && <p className="mt-1 text-sm leading-7 text-[var(--text-muted)]">إذا البحث مش متاح، اختَر مرحلة وافتح السؤال من القائمة. تقدر ترجع للمراحل من أي إجابة.</p>}
        <ul className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {FAQ_GROUPS.map((group) => {
            const count = group.questions.filter(faq => matches.has(faq.id)).length;
            return <li key={group.id} className="min-w-0">
              <a id={faqStageEntryId(group.id)} href={`#${group.id}`} onClick={revisitCurrentFragment} className={`flex h-full min-h-[44px] scroll-mt-28 flex-col gap-2 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-4 hover:border-[var(--primary)] ${focusRing}`}>
                <span className="flex items-start justify-between gap-2 text-sm font-black"><span>{group.title}</span><ArrowDownLeft className="h-4 w-4 shrink-0 text-[var(--primary)]" aria-hidden="true" /></span>
                <span className="text-xs leading-6 text-[var(--text-muted)]">{group.cue}</span>
                {ready && query.trim() && <span className="mt-auto text-xs font-semibold leading-6 text-[var(--text-main)]">
                  {count > 0 ? <>الأسئلة المطابقة: <bdi>{count}</bdi> من <bdi>{group.questions.length}</bdi></> : 'ما في نتائج هون. فتح المرحلة يشيل عبارة البحث مؤقتًا.'}
                </span>}
              </a>
            </li>;
          })}
        </ul>
      </nav>

      <nav aria-labelledby="faq-practical-shortcuts" className="my-5 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-4">
        <h2 id="faq-practical-shortcuts" className="text-sm font-black">اختصارات لأسئلة عملية</h2>
        <ul className="mt-2 flex flex-wrap gap-2">
          {([
            ['project-draft-file', 'وين أنزّل مسودة المشروع؟'],
            ['offline-preflight', 'كيف أفحص الدرس قبل ما أفصل النت؟'],
            ['branch-preview', 'رفعت التعديل بس المعاينة ما ظهرت'],
          ] as const).map(([id, label]) => <li key={id}>
            <a href={`#faq-question-${id}`} onClick={revisitCurrentFragment}
              className={`inline-flex min-h-[44px] items-center rounded-lg border border-[var(--border-color)] px-3 text-sm font-bold text-[var(--primary)] underline underline-offset-4 ${focusRing}`}>{label}</a>
          </li>)}
        </ul>
      </nav>

      {ready && matches.size === 0 && <section className="my-5 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-4 text-sm leading-7" aria-labelledby="faq-search-suggestions"
        onKeyDown={event => {
          if (event.nativeEvent.isComposing || event.nativeEvent.keyCode === 229 || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
          if (event.key === 'Enter' && event.repeat) event.preventDefault();
          if (event.key === 'Escape') {
            event.preventDefault();
            if (!event.repeat) focusSearch();
          }
        }}>
        <h2 id="faq-search-suggestions" className="font-black">جرّب عبارة أقصر</h2>
        <div className="mt-2 flex flex-wrap gap-2">
          {['حفظ بدون نت', 'متابعة القراءة', 'API Key'].map((suggestion, index) => <button key={suggestion} ref={index === 0 ? firstSearchSuggestion : undefined} type="button" dir="auto"
            onClick={() => { setQuery(suggestion); inputRef.current?.focus(); }}
            className={`min-h-[44px] rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] px-3 font-bold text-[var(--primary)] ${focusRing}`}>
            {suggestion}
          </button>)}
        </div>
        <p className="mt-2">إذا كنت تبحث عن تعريف لمصطلح، <Link href="/glossary" id={emptyGlossaryLinkId} onClick={event => rememberReference(event, emptyGlossaryLinkId)} className={`inline-flex min-h-[44px] items-center rounded-md px-1 font-bold underline underline-offset-4 ${focusRing}`}>ابحث في القاموس</Link>.</p>
      </section>}
      <div className="space-y-6">
        {FAQ_GROUPS.map((group) => <section key={group.id} hidden={!group.questions.some(faq => matches.has(faq.id))} aria-labelledby={group.id} className="rounded-3xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-4 sm:p-6">
          <h2 id={group.id} tabIndex={-1} className={`scroll-mt-28 text-xl font-black ${focusRing}`}>{group.title}</h2>
          <div className="mt-3 space-y-2">
            {group.questions.map((faq) => {
              const questionId = `faq-question-${faq.id}`;
              return <details hidden={!matches.has(faq.id)} key={faq.id} className="group rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] open:border-[var(--primary)]">
                <summary id={questionId} onKeyDown={event => {
                  // Moving focus from the search does not activate the answer.
                  if (event.key === 'Enter' && event.repeat) event.preventDefault();
                }} className={`flex min-h-[44px] scroll-mt-28 cursor-pointer list-none items-center justify-between gap-3 rounded-2xl px-4 py-3 text-sm font-bold leading-7 text-[var(--text-main)] [&::-webkit-details-marker]:hidden ${focusRing}`}>
                  <span className="min-w-0"><BidiText text={faq.question} /></span>
                  <ChevronDown className="h-4 w-4 shrink-0 text-[var(--primary)] group-open:rotate-180" aria-hidden="true" />
                </summary>
                <div className="mx-4 border-t border-[var(--border-color)] pb-2 pt-3">
                  <p className="max-w-3xl text-sm leading-7 text-[var(--text-muted)]"><BidiText text={faq.answer} /></p>
                  <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
                    <Link href={faq.href} data-faq-reference onClick={event => rememberReference(event, questionId)} className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-lg text-sm font-bold text-[var(--primary)] underline-offset-4 hover:underline ${focusRing}`}><span><BidiText text={faq.label} /></span><span aria-hidden="true">←</span></Link>
                    <a href={`#${questionId}`} onClick={revisitCurrentFragment} aria-describedby={questionId} className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-lg text-xs font-bold text-[var(--text-muted)] underline-offset-4 hover:underline ${focusRing}`}><Link2 className="h-4 w-4" aria-hidden="true" /> رابط هذا السؤال</a>
                    {ready && matches.has(faq.id) && <CopyPageLink
                      path={`/faq#${questionId}`}
                      label="رابط السؤال"
                      describedBy={questionId}
                      buttonClass={`inline-flex min-h-[44px] items-center gap-1.5 rounded-lg px-2 text-xs font-bold text-[var(--primary)] underline-offset-4 hover:underline ${focusRing}`}
                    />}
                    <a href={'#' + group.id} onClick={revisitCurrentFragment} className={`inline-flex min-h-[44px] items-center rounded-lg px-2 text-xs font-bold text-[var(--primary)] underline underline-offset-4 ${focusRing}`}>
                      <span>أسئلة مرحلة: <BidiText text={group.title} /></span>
                    </a>
                    <a href={`#${faqStageEntryId(group.id)}`} className={`inline-flex min-h-[44px] items-center rounded-lg px-2 text-xs font-bold text-[var(--primary)] underline underline-offset-4 ${focusRing}`}>ارجع لنفس المرحلة في الفهرس</a>
                    {ready && matches.has(faq.id) && <button type="button" onClick={focusSearch}
                      className={`inline-flex min-h-[44px] items-center rounded-lg px-2 text-xs font-bold text-[var(--primary)] underline-offset-4 hover:underline ${focusRing}`}>
                      ارجع للبحث
                    </button>}
                  </div>
                </div>
              </details>;
            })}
          </div>
        </section>)}
      </div>
  </CopyPageLinkScope>;
}
