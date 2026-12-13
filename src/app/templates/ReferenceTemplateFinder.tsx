'use client';

import { useEffect, useRef, useState } from 'react';
import { findReferenceTemplates, referenceCardId } from '@/src/lib/templateStages';

const focusRing = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]';
const exampleQueries = ['جرد الشاشات', 'DESIGN.md', 'رحلة المستخدم'] as const;

export function ReferenceTemplateFinder() {
  const [ready, setReady] = useState(false);
  const [query, setQuery] = useState('');
  const field = useRef<HTMLInputElement>(null);
  const resultsList = useRef<HTMLUListElement>(null);
  useEffect(() => setReady(true), []);
  if (!ready) return null;

  const results = findReferenceTemplates(query);
  function chooseQuery(value: string) {
    setQuery(value);
    field.current?.focus();
  }

  return <div role="search" aria-label="بحث القوالب المرجعية" className="mt-3">
    <label htmlFor="reference-template-query" className="block text-sm font-bold">ابحث باسم المرجع أو اختصاره</label>
    <div className="mt-2 flex flex-wrap gap-2">
      <input ref={field} type="search" id="reference-template-query" value={query} dir="auto"
        aria-describedby="reference-template-keys" aria-keyshortcuts="Enter Escape"
        onChange={event => setQuery(event.target.value)} onKeyDown={event => {
          if (event.nativeEvent.isComposing || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
          if (event.key === 'Escape' && query) { event.preventDefault(); chooseQuery(''); }
          if (event.key === 'Enter') {
            const first = resultsList.current?.querySelector('a');
            if (!first) return;
            event.preventDefault();
            first.focus({ preventScroll: true });
            first.scrollIntoView({ behavior: 'instant', block: 'center' });
          }
        }} placeholder="مثال: جرد الشاشات أو DESIGN.md"
        className={`min-h-[44px] min-w-0 grow basis-48 rounded-xl border border-[var(--border-color)] bg-[var(--bg-body)] px-3 text-sm ${focusRing}`} />
      {query && <button type="button" onClick={() => chooseQuery('')} className={`min-h-[44px] rounded-xl border border-[var(--border-color)] px-3 text-sm font-bold ${focusRing}`}>امسح البحث</button>}
    </div>
    <p id="reference-template-keys" className="mt-2 text-xs leading-6 text-[var(--text-muted)]"><bdi dir="ltr">Enter</bdi> ينقلك لأول نتيجة، و<bdi dir="ltr">Escape</bdi> يمسح النص.</p>
    <p role="status" className="mt-2 text-sm text-[var(--text-muted)]">
      {query.trim() ? (results.length ? `${results.length} مرجع مطابق` : 'ما لقينا مرجع مطابق. جرّب اسم الملف أو كلمة أقصر.') : ''}
    </p>
    {query.trim() && results.length === 0 && <div role="group" aria-label="جرّب بحثًا عن مرجع معروف" className="mt-2 flex flex-wrap gap-2">
      {exampleQueries.map(example => <button key={example} dir="auto" type="button" onClick={() => chooseQuery(example)}
        className={`min-h-[44px] rounded-xl border border-[var(--border-color)] px-3 text-sm font-bold text-[var(--primary)] ${focusRing}`}>{example}</button>)}
    </div>}
    {results.length > 0 && <ul ref={resultsList} className="mt-2 grid gap-2 sm:grid-cols-2" aria-label="نتائج بحث القوالب">
      {results.map(result => <li key={result.id}>
        <a href={`#${referenceCardId(result.id)}`} className={`flex min-h-[44px] flex-wrap items-center justify-between gap-x-3 rounded-xl border border-[var(--border-color)] px-3 py-2 text-sm font-bold ${focusRing}`}>
          <bdi dir="auto" className="break-words text-[var(--primary)]">{result.name}</bdi>
          <span className="text-xs text-[var(--text-muted)]">{result.stage}</span>
        </a>
      </li>)}
    </ul>}
  </div>;
}
