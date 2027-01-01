'use client';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { CopyPageLink, CopyPageLinkScope } from '@/src/components/CopyPageLink';
import { COURSE_GLOSSARY, SUPPLEMENTAL_API_GLOSSARY, SUPPLEMENTAL_LESSON_TERMS } from '@/src/data/courseGlossary';
import { GLOSSARY_TOOLTIP_TERMS } from '@/src/data/glossaryTerms';
import { glossaryExactName, glossaryMatches } from '@/src/utils/glossarySearch';
import { createHistoryScopedNavigationReturn, internalSameTabLink, restoreResultFocus } from '@/src/lib/localNavigationReturn';

const additionalTerms = [
  {
    ...SUPPLEMENTAL_API_GLOSSARY,
    aliases: [],
    href: `/learn/${SUPPLEMENTAL_API_GLOSSARY.slug}`,
    cta: 'اقرأ شرح واجهة برمجة التطبيقات',
  },
  ...SUPPLEMENTAL_LESSON_TERMS,
];
const primaryFields = (item: typeof COURSE_GLOSSARY[number]) => [
  item.term, item.meaning, GLOSSARY_TOOLTIP_TERMS[item.term]?.label ?? '', item.example?.label ?? '',
];
const extraFields = (item: typeof additionalTerms[number]) => [item.term, item.label, ...item.aliases];
const fragmentFields = new Map<string, readonly string[]>([
  ...COURSE_GLOSSARY.map(item => [item.anchor, primaryFields(item)] as const),
  ...additionalTerms.map(item => [item.anchor, extraFields(item)] as const),
]);
const exampleQueries = ['PK/FK', 'توكن التصميم', 'سباق الردود'] as const;
type DisplacedLookup = { query: string; anchor: string };
const glossaryReturn = createHistoryScopedNavigationReturn<{ anchor: string; query: string; displaced: DisplacedLookup | null }>();
const copyDefinitionClass = 'inline-flex min-h-[44px] max-w-full items-center gap-1.5 rounded-md px-1 text-start text-sm font-bold text-[var(--primary)] [overflow-wrap:anywhere] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]';
const anchorClass = 'scroll-mt-24 target:rounded-sm target:outline-2 target:outline-offset-4 target:outline-[var(--focus-ring)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--focus-ring)]';

const glossaryIndexEntry = (anchor: string) => `glossary-index-entry-${anchor}`;

function BackToNamesIndex({ anchor, filtered }: { anchor: string; filtered: boolean }) {
  return <a href={`#${glossaryIndexEntry(anchor)}`}
    className="glossary-index-return no-print min-h-[44px] items-center rounded-md px-2 text-sm font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-[var(--focus-ring)]">
    {filtered ? 'ارجع لنفس النتيجة في الفهرس' : 'ارجع لنفس المصطلح في الفهرس'}
  </a>;
}

export default function GlossarySearch() {
  const [{ query, displaced }, setLookup] = useState<{ query: string; displaced: DisplacedLookup | null }>({ query: '', displaced: null });
  const [ready, setReady] = useState(false);
  const search = useRef<HTMLInputElement>(null);
  const firstSuggestion = useRef<HTMLButtonElement>(null);
  const section = useRef<HTMLElement>(null);
  const [returnAnchor, setReturnAnchor] = useState<string | null>(null);
  const visible = COURSE_GLOSSARY.filter(item => glossaryMatches(query, primaryFields(item)));
  const additionalResults = additionalTerms.filter(item => glossaryMatches(query, extraFields(item)));
  const primaryCount = visible.length ? `${visible.length} من ${COURSE_GLOSSARY.length} مصطلحًا` : '';
  const additionalCount = additionalResults.length === 1 ? 'تعريف إضافي واحد'
    : additionalResults.length > 1 ? `تعريفات إضافية: ${additionalResults.length}` : '';
  const resultLabel = [primaryCount, additionalCount].filter(Boolean).join(' · ') || 'لا توجد نتائج؛ جرّب كلمة أخرى.';
  const noMatches = query.trim().length > 0 && visible.length === 0 && additionalResults.length === 0;
  const filtered = query.trim().length > 0;
  const matches = [...visible, ...additionalResults];
  const exactNames = (item: typeof matches[number]) => {
    const labels = 'label' in item ? [item.label, ...item.aliases] : [GLOSSARY_TOOLTIP_TERMS[item.term]?.label ?? ''];
    return [item.term, ...labels, ...labels.map(label => label.replace(/\s*\([^)]*\)\s*$/, ''))];
  };
  const exact = filtered ? matches.filter(item => glossaryExactName(query, exactNames(item))) : [];
  const exactAnchors = new Set(exact.map(item => item.anchor));
  const indexTerms = exact.length ? [...exact, ...matches.filter(item => !exactAnchors.has(item.anchor))] : matches;
  const firstMatchAnchor = filtered ? indexTerms[0]?.anchor : undefined;
  const exactShortcut = exact.length === 1 && matches.length > 1 ? exact[0] : undefined;
  const showIndex = !filtered || indexTerms.length > 1;
  function changeLookup(value: string) {
    setLookup({ query: value, displaced: null });
    search.current?.focus();
  }

  function restoreDisplacedLookup() {
    if (!displaced) return;
    // Restoring the search may hide the definition. Remove only the fragment,
    // and keep the search in memory, not in the address or browser storage.
    const url = new URL(window.location.href);
    url.hash = '';
    window.history.replaceState(window.history.state, '', url);
    changeLookup(displaced.query);
    search.current?.scrollIntoView({ block: 'center', behavior: 'instant' });
  }

  useEffect(() => {
    let frame = 0;
    const focusDefinition = (fromHistory: boolean) => {
      window.cancelAnimationFrame(frame);
      const fragment = window.location.hash;
      const id = fragment.slice(1);
      const fields = fragmentFields.get(id);
      if (!fields) return;
      setLookup(previous => {
        if (!glossaryMatches(previous.query, fields)) return { query: '', displaced: { query: previous.query, anchor: id } };
        return previous.displaced && previous.displaced.anchor !== id
          ? { ...previous, displaced: { ...previous.displaced, anchor: id } }
          : previous;
      });
      // Native fragment navigation already focuses a visible heading. A delayed
      // second focus/scroll must not take the reader away from the next control
      // (for example, the button returning to the search input).
      const existingHeading = document.getElementById(id);
      const focusAtSchedule = document.activeElement;
      const bodyHasFocus = focusAtSchedule === document.body || focusAtSchedule === document.documentElement;
      if (fromHistory && existingHeading && !bodyHasFocus) return;
      // A filtered-out definition needs React to render before focus can move.
      // On first mount, hydration can also shift a deep link, so realign it
      // only while its heading (or the document body) still holds focus.
      frame = window.requestAnimationFrame(() => {
        frame = window.requestAnimationFrame(() => {
          if (window.location.hash !== fragment) return;
          const heading = document.getElementById(id);
          const active = document.activeElement;
          if (!heading) return;
          const bodyFocused = active === document.body || active === document.documentElement;
          if (active !== heading && !bodyFocused && (!fromHistory || active !== focusAtSchedule || existingHeading)) return;
          if (fromHistory && existingHeading && active === heading) return;
          heading.focus({ preventScroll: true });
          heading.scrollIntoView({ block: 'start', behavior: 'instant' });
        });
      });
    };
    const onHash = () => focusDefinition(true);
    const cancelReturn = glossaryReturn.takeAfterTraversal(window.location.href, previous => {
      if (previous) {
        // Only history traversal restores the search and displaced lookup.
        setLookup({ query: previous.query, displaced: previous.displaced });
        setReturnAnchor(previous.anchor);
      } else {
        focusDefinition(false);
      }
      setReady(true);
    });
    window.addEventListener('hashchange', onHash);
    return () => {
      cancelReturn();
      window.cancelAnimationFrame(frame);
      window.removeEventListener('hashchange', onHash);
    };
  }, []);

  useEffect(() => {
    if (!ready) return;
    // Native index navigation may happen before the interactive search mounts.
    // The new search area shifts the target; realign only that still-focused link.
    const id = window.location.hash.slice(1);
    if (id !== 'glossary-name-index' && !id.startsWith('glossary-index-entry-')) return;
    const frame = window.requestAnimationFrame(() => {
      if (window.location.hash.slice(1) !== id) return;
      const target = document.getElementById(id);
      if (!target || target !== document.activeElement || !section.current?.contains(target)) return;
      const bounds = target.getBoundingClientRect();
      const header = document.querySelector('.site-header-main')?.getBoundingClientRect().bottom ?? 0;
      if (bounds.top < header || bounds.bottom > window.innerHeight) {
        target.scrollIntoView({ block: 'start', behavior: 'instant' });
      }
    });
    return () => window.cancelAnimationFrame(frame);
  }, [ready]);

  useEffect(() => {
    if (!returnAnchor) return;
    const frame = window.requestAnimationFrame(() => {
      const links = section.current?.querySelectorAll<HTMLAnchorElement>('a[data-glossary-result]');
      const link = Array.from(links ?? []).find(item => item.dataset.glossaryResult === returnAnchor);
      if (link) restoreResultFocus(link);
      setReturnAnchor(null);
    });
    return () => window.cancelAnimationFrame(frame);
  }, [returnAnchor]);

  function renderDisplacedSearch(anchor: string) {
    if (displaced?.anchor !== anchor) return null;
    const noteId = anchor + '-displaced-search';
    return <div className="mt-2 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-2 text-sm leading-6 text-[var(--text-muted)]">
        <p id={noteId}>وقفنا الفلتر السابق عشان يفتح التعريف المطلوب. تقدر ترجع لنفس البحث.</p>
        <button type="button" aria-describedby={noteId} onClick={restoreDisplacedLookup}
          className="mt-1 inline-flex min-h-[44px] items-center rounded-md px-2 font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-[var(--focus-ring)]">ارجع للبحث السابق</button>
      </div>;
  }

  function renderEditSearch() {
    return <button type="button" onClick={() => {
      const input = search.current;
      input?.focus({ preventScroll: true });
      input?.scrollIntoView({ block: 'center', behavior: 'instant' });
    }} className="inline-flex min-h-[44px] items-center rounded-md px-2 text-sm font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-[var(--primary)]">
      ارجع لتعديل البحث
    </button>;
  }

  function rememberResult(event: React.MouseEvent<HTMLElement>) {
    const link = internalSameTabLink(event);
    if (link?.dataset.glossaryResult) glossaryReturn.remember(window.location.href, { anchor: link.dataset.glossaryResult, query, displaced });
  }

  return <CopyPageLinkScope><section ref={section} onClickCapture={rememberResult} className="mt-6" aria-label="مصطلحات المسار">
    {ready ? <div>
      <label htmlFor="glossary-search" className="block font-bold">ابحث في المصطلحات</label>
      <div className="mt-2 flex flex-wrap items-center gap-2">
        <input ref={search} id="glossary-search" type="search" dir="auto" value={query} aria-describedby="glossary-search-keys" aria-keyshortcuts="Enter Escape" onChange={event => setLookup({ query: event.target.value, displaced: null })} onKeyDown={event => {
          if (event.nativeEvent.isComposing || event.nativeEvent.keyCode === 229 || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
          if (event.key === 'Escape' && query) {
            event.preventDefault();
            if (!event.repeat) changeLookup('');
          }
          if (event.key === 'Enter' && query.trim()) {
            const target = firstMatchAnchor ? document.getElementById(firstMatchAnchor) : firstSuggestion.current;
            if (!target || !section.current?.contains(target)) return;
            event.preventDefault();
            if (event.repeat) return;
            target.focus({ preventScroll: true });
            target.scrollIntoView({ behavior: 'instant', block: 'center' });
          }
        }} className="min-h-12 min-w-0 grow basis-52 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3 text-[var(--text-main)] focus-visible:outline-2 focus-visible:outline-[var(--primary)]" placeholder="مثال: مفاتيح أو ERD" />
        {query && <button type="button" onClick={() => changeLookup('')} className="min-h-[44px] rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] px-3 text-sm font-bold text-[var(--text-main)] focus-visible:outline-2 focus-visible:outline-[var(--primary)]">امسح البحث</button>}
      </div>
      <p id="glossary-search-keys" className="mt-2 text-xs leading-6 text-[var(--text-muted)]"><bdi dir="ltr">Enter</bdi> ينقلك للاسم المطابق أولًا، أو لأول تعريف إذا ما في تطابق تام. إذا ما في نتائج، بينقلك لأول اقتراح بدون ما يطبّقه. و<bdi dir="ltr">Escape</bdi> من الاقتراح بيرجعك للبحث بدون مسح النص. من داخل الخانة بيمسح النص.</p>

    </div> : <p className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-4 text-sm leading-7 text-[var(--text-muted)]">
      التعريفات وروابط الدروس موجودة تحت. إذا البحث التفاعلي مش ظاهر، اختَر «بحث في الصفحة» من قائمة المتصفّح وابحث عن المصطلح بالعربي أو بالإنجليزي.
    </p>}
    {showIndex && <details className="mt-3 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] px-3">
      <summary id="glossary-name-index" className="scroll-mt-28 min-h-[44px] cursor-pointer rounded-md py-2.5 text-sm font-bold leading-6 text-[var(--text-main)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">{filtered ? 'افتح فهرس نتائج البحث' : 'افتح فهرس أسماء المصطلحات'}</summary>
      <nav aria-label={filtered ? 'روابط نتائج بحث القاموس' : 'روابط التعريفات في القاموس'} className="border-t border-[var(--border-color)] py-3">
        <ul className="grid grid-cols-2 gap-1 sm:grid-cols-3 lg:grid-cols-5">
          {indexTerms.map(item => (
            <li key={item.anchor} className="min-w-0">
              <a id={glossaryIndexEntry(item.anchor)} href={'#' + item.anchor} className="flex scroll-mt-28 min-h-[44px] items-center rounded-md px-2 py-1.5 text-sm font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">
                <bdi dir="auto" className="min-w-0 [overflow-wrap:anywhere]">{'label' in item ? item.label : item.term}</bdi>
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </details>}
    <p role="status" aria-label="نتائج بحث القاموس" className="my-4 text-sm text-[var(--text-muted)]">{resultLabel}</p>
    {exactShortcut && <a href={`#${exactShortcut.anchor}`} className={`mb-3 ${copyDefinitionClass} underline underline-offset-4`}>
      افتح تعريف الاسم المطابق: <bdi dir="auto">{exactShortcut.term}</bdi>
    </a>}
    {noMatches && <div className="mb-4 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3" role="group" aria-label="جرّب بحثًا جاهزًا">
      <p className="text-sm font-bold">جرّب واحد من هالأمثلة:</p>
      <div className="mt-2 flex flex-wrap gap-2">
        {exampleQueries.map((example, index) => <button key={example} ref={index === 0 ? firstSuggestion : undefined} type="button" dir="auto"
          onKeyDown={event => {
            if (event.nativeEvent.isComposing || event.nativeEvent.keyCode === 229 || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
            if (event.key === 'Enter' && event.repeat) event.preventDefault();
            if (event.key === 'Escape') {
              event.preventDefault();
              if (event.repeat) return;
              search.current?.focus({ preventScroll: true });
              search.current?.scrollIntoView({ behavior: 'instant', block: 'center' });
            }
          }}
          onClick={() => changeLookup(example)}
          className="min-h-[44px] min-w-[44px] rounded-lg border border-[var(--border-color)] bg-[var(--bg-surface)] px-3 py-1 text-sm font-bold text-[var(--primary)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">
          {example}
        </button>)}
      </div>
    </div>}

    <div className="grid gap-3 md:grid-cols-2">
      {visible.map((item) => (
        <article key={item.term} aria-labelledby={item.anchor} className="glossary-definition flex flex-col justify-between rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-4">
          <div>
            <h2 id={item.anchor} tabIndex={-1} className={`font-mono font-bold text-[var(--primary)] ${anchorClass}`} lang="en" dir="ltr">{item.term}</h2>
            <p className="mt-2 text-sm leading-7 text-[var(--text-muted)]">{item.meaning}</p>
            {renderDisplacedSearch(item.anchor)}
          </div>
          <div className="mt-4 flex flex-wrap gap-x-3 gap-y-1 border-t border-[var(--border-color)] pt-2">
            <Link
              href={`/learn/${item.slug}`}
              data-glossary-result={item.anchor}
              aria-labelledby={`${item.anchor}-read-label ${item.anchor}`}
              className="inline-flex min-h-[44px] items-center rounded-md px-1 text-sm font-bold text-[var(--primary)] focus-visible:outline-2 focus-visible:outline-[var(--primary)]"
            >
              <span id={`${item.anchor}-read-label`}>اقرأ الموضوع</span>
            </Link>
            {item.example && <Link
              href={`/learn/${item.slug}#${item.example.anchor}`}
              data-glossary-result={`${item.anchor}-example`}
              prefetch={false}
              className="inline-flex min-h-[44px] items-center rounded-md px-1 text-sm font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-[var(--primary)]"
            >
              {item.example.label}
            </Link>}
            {ready && <CopyPageLink path={`/glossary#${item.anchor}`} label={`رابط تعريف ${item.term}`} buttonClass={copyDefinitionClass} />}
            {filtered && renderEditSearch()}
            {showIndex && <BackToNamesIndex anchor={item.anchor} filtered={filtered} />}
          </div>
        </article>
      ))}
    </div>
    {additionalResults.length > 0 && (
      <section aria-label="تعريفات إضافية" className="mt-4 grid gap-3 md:grid-cols-2">
        {additionalResults.map((item) => (
          <aside key={item.anchor} aria-labelledby={item.anchor} className="glossary-definition min-w-0 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-4">
            <p className="mb-1 text-xs font-bold text-[var(--text-muted)]">تعريف إضافي من شروحات الدروس</p>
            <h2 id={item.anchor} tabIndex={-1} className={`font-bold text-[var(--primary)] ${anchorClass}`}>{item.label}</h2>
            <p className="mt-2 text-sm leading-7 text-[var(--text-muted)]">{item.meaning}</p>
            {renderDisplacedSearch(item.anchor)}
            <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1">
              <Link href={item.href} data-glossary-result={item.anchor} className="inline-flex min-h-[44px] items-center rounded-md px-1 text-sm font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">{item.cta}</Link>
              {ready && <CopyPageLink path={`/glossary#${item.anchor}`} label={`رابط تعريف ${item.label}`} buttonClass={copyDefinitionClass} />}
              {filtered && renderEditSearch()}
              {showIndex && <BackToNamesIndex anchor={item.anchor} filtered={filtered} />}
            </div>
          </aside>
        ))}
      </section>
    )}
  </section></CopyPageLinkScope>;
}
