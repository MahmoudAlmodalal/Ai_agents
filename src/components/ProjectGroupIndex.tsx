'use client';

import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { BidiText } from '@/src/components/BidiText';
import { normalizeTopicNumber, parseTopicNumberQuery } from '@/src/utils/searchUtils';
import { findProjectGroups, projectGroupIndex, projectLessonAnchor, type ProjectGroupLink } from '@/src/lib/projectGroupFinder';

const focus = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]';

function focusInView(target: HTMLElement | null | undefined) {
  target?.focus({ preventScroll: true });
  target?.scrollIntoView({ behavior: 'instant', block: 'center' });
}

function isPlainKey(event: KeyboardEvent) {
  return !event.nativeEvent.isComposing && !event.altKey && !event.ctrlKey &&
    !event.metaKey && !event.shiftKey;
}

export function ProjectGroupIndex({ groups }: { groups: readonly ProjectGroupLink[] }) {
  const [ready, setReady] = useState(false);
  const [query, setQuery] = useState('');
  const field = useRef<HTMLInputElement>(null);
  const resultList = useRef<HTMLUListElement>(null);
  const suggestion = useRef<HTMLButtonElement>(null);
  const index = useMemo(() => projectGroupIndex(groups), [groups]);
  const results = query.trim() ? findProjectGroups(query, index) : groups;
  const exactLessonNumber = parseTopicNumberQuery(query);
  const bareNumber = results.length === 0 ? normalizeTopicNumber(query.trim()) : null;
  const lessonSuggestion = bareNumber !== null && index.some(({ numbers }) => numbers.has(bareNumber))
    ? `درس ${query.trim()}`
    : null;
  useEffect(() => setReady(true), []);

  function clearQuery() {
    setQuery('');
    focusInView(field.current);
  }

  function handleResultKey(event: KeyboardEvent<HTMLAnchorElement>) {
    if (!isPlainKey(event)) return;
    if (event.key === 'Enter' && event.repeat) event.preventDefault();
    if (event.key === 'Escape' && field.current) {
      event.preventDefault();
      focusInView(field.current);
    }
  }

  return <nav aria-label="فهرس مجموعات خارطة المشروع" className="border-t border-[var(--border-color)] p-3 sm:p-4">
    <h3 id="project-group-index-results" tabIndex={-1} className={`mb-2 scroll-mt-28 rounded-md text-sm font-black text-[var(--text-main)] ${focus}`}>اختَر مجموعة من الخارطة</h3>
    {ready && <div role="search" aria-label="البحث في مجموعات المسار" className="mb-3">
      <label htmlFor="project-group-query" className="block text-sm font-bold text-[var(--text-main)]">ابحث عن مجموعة في المسار</label>
      <div className="mt-1 flex flex-wrap gap-2">
        <input id="project-group-query" type="search" dir="auto" ref={field} value={query}
          onChange={event => setQuery(event.currentTarget.value)} onKeyDown={event => {
            if (!isPlainKey(event) || !query.trim()) return;
            if (event.key === 'Escape') {
              event.preventDefault();
              clearQuery();
            } else if (event.key === 'Enter') {
              if (event.repeat) {
                event.preventDefault();
                return;
              }
              const firstResult = resultList.current?.querySelector<HTMLAnchorElement>('a[href]') ?? suggestion.current;
              if (!firstResult) return;
              event.preventDefault();
              focusInView(firstResult);
            }
          }} autoComplete="off"
          placeholder="مثال: المخططات أو درس ٣١"
          aria-describedby="project-group-query-hint" aria-keyshortcuts="Enter Escape"
          className={`min-h-[44px] min-w-0 flex-1 basis-40 rounded-lg border border-[var(--border-color)] bg-[var(--bg-card-subtle)] px-3 text-sm [&::-webkit-search-cancel-button]:appearance-none ${focus}`} />
        {query && <button type="button" onClick={clearQuery}
          className={`min-h-[44px] rounded-lg border border-[var(--border-color)] px-3 text-sm font-bold text-[var(--primary)] ${focus}`}>مسح بحث المجموعات</button>}
      </div>
      <p id="project-group-query-hint" className="mt-1 text-xs leading-5 text-[var(--text-muted)]">رقم وحده يعني مجموعة. اكتب «درس ٣١» لتجد مجموعته. <bdi dir="ltr">Enter</bdi> بينقلك لأول نتيجة أو للاقتراح بدون ما يفعّله. من النتيجة أو الاقتراح، <bdi dir="ltr">Escape</bdi> بيرجعك لخانة البحث.</p>
      <p role="status" className="mt-1 text-xs leading-5 text-[var(--text-muted)]">
        {results.length ? `المعروض: ${results.length} من ${groups.length} مجموعة.`
          : lessonSuggestion ? 'ما لقينا مجموعة بهالرقم، بس في درس بنفس الرقم.'
          : 'ما لقينا مجموعة مطابقة. جرّب كلمة ثانية؛ تفاصيل المسار ما زالت كاملة أدناه.'}
      </p>
      {lessonSuggestion && <button ref={suggestion} type="button" onKeyDown={event => {
        if (!isPlainKey(event)) return;
        // Holding Enter in the search box must not activate the newly focused suggestion.
        if (event.key === 'Enter' && event.repeat) event.preventDefault();
        if (event.key === 'Escape') {
          event.preventDefault();
          focusInView(field.current);
        }
      }} onClick={() => {
        setQuery(lessonSuggestion);
        focusInView(field.current);
      }} className={`mt-2 min-h-[44px] rounded-lg border border-[var(--border-color)] px-3 text-sm font-bold text-[var(--primary)] ${focus}`}>
        ابحث بصيغة «<BidiText text={lessonSuggestion} />»
      </button>}
    </div>}
    <ul ref={resultList} className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
      {results.map(group => {
        const lesson = exactLessonNumber === null ? undefined :
          group.lessons.find(item => normalizeTopicNumber(item.number) === exactLessonNumber);
        return <li key={group.anchor} className="min-w-0">
          <a href={`#${group.anchor}`} onKeyDown={handleResultKey}
            className={`flex min-h-[44px] ${lesson ? '' : 'h-full'} items-center gap-2 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] px-3 py-2 text-sm font-semibold leading-6 text-[var(--text-main)] hover:underline ${focus}`}>
            <span className="shrink-0 rounded-md bg-[var(--bg-surface)] px-2 font-mono text-xs font-bold text-[var(--primary)]"><bdi dir="ltr">{group.number}</bdi></span>
            <BidiText text={group.title} className="min-w-0 break-words" />
          </a>
          {lesson && <a href={`#${projectLessonAnchor(group.anchor, lesson.slug)}`} onKeyDown={handleResultKey}
            className={`mt-1 flex min-h-[44px] min-w-0 flex-wrap items-center gap-x-1 rounded-lg px-2 py-1 text-sm font-bold leading-6 text-[var(--primary)] underline underline-offset-4 ${focus}`}>
            <span>اذهب لبطاقة درس <bdi dir="ltr">{lesson.number}</bdi>:</span>
            <BidiText text={lesson.title} className="min-w-0 break-words" />
          </a>}
        </li>;
      })}
    </ul>
  </nav>;
}
