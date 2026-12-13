'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Search } from 'lucide-react';
import { matchRecoveryTopics, type RecoveryTopic } from '@/src/lib/topicRecovery';

const MAX_SHOWN = 5;
const focusRing = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]';

export function TopicRecoverySearch({ topics }: { topics: RecoveryTopic[] }) {
  const [query, setQuery] = useState('');
  const results = matchRecoveryTopics(query, topics);
  const status = !query.trim()
    ? 'ابحث بجزء من عنوان الدرس، أو رقمه، أو رابط الدرس.'
    : results.length > MAX_SHOWN
      ? `وجدنا ${results.length} درسًا؛ نعرض أول ${MAX_SHOWN}. أضف كلمة لتضييق النتائج.`
      : results.length
        ? `عدد الدروس المطابقة: ${results.length}.`
        : 'لم نجد درسًا مطابقًا. جرّب كلمة من العنوان أو افتح فهرس الموضوعات أدناه.';

  return <section aria-labelledby="recovery-search-title" className="min-w-0 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-4 sm:p-5">
    <h2 id="recovery-search-title" className="text-lg font-black text-[var(--text-main)]">دور على الدرس اللي كنت بدك تفتحه</h2>
    <div role="search" aria-label="استعادة رابط درس" className="mt-3">
      <label htmlFor="recovery-query" className="mb-2 block text-sm font-bold text-[var(--text-main)]">اسم الدرس أو رقمه</label>
      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--primary)]" aria-hidden="true" />
        <input id="recovery-query" type="search" dir="auto" autoComplete="off" maxLength={240} value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="مثال: PRD أو «درس ٣١»"
          className={`min-h-[44px] w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] py-2 pl-9 pr-3 text-sm text-[var(--text-main)] ${focusRing}`} />
      </div>
      <p role="status" aria-live="polite" className="mt-2 text-xs leading-6 text-[var(--text-muted)]">{status}</p>
    </div>
    {results.length > 0 && <ul className="mt-3 space-y-2" aria-label="الدروس المطابقة">
      {results.slice(0, MAX_SHOWN).map((topic) => <li key={topic.slug}>
        <Link href={`/learn/${topic.slug}`} className={`flex min-h-[44px] items-center gap-2 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3 text-sm font-bold text-[var(--primary)] hover:underline ${focusRing}`}>
          <span dir="ltr" className="shrink-0 font-mono text-xs text-[var(--text-muted)]">{topic.number}</span>
          <span dir="auto" className="min-w-0 break-words">{topic.title}</span>
        </Link>
      </li>)}
    </ul>}
  </section>;
}
