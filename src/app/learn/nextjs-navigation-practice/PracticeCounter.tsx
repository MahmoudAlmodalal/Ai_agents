'use client';

import { useEffect, useState } from 'react';

const button = 'inline-flex min-h-[44px] items-center rounded-lg border border-[var(--border-color)] bg-[var(--bg-surface)] px-3 py-2 text-sm font-bold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)] disabled:opacity-50';

export function PracticeCounter({ scope }: { scope: 'layout' | 'page' }) {
  const [ready, setReady] = useState(false);
  const [count, setCount] = useState(0);
  useEffect(() => setReady(true), []);
  const label = scope === 'layout' ? 'التخطيط' : 'الصفحة';
  const title = scope === 'layout' ? 'حالة محلية في التخطيط المشترك' : 'حالة محلية داخل الصفحة';
  return <section aria-label={title} className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
    <h3 className="font-bold">{title}</h3>
    <p className="mt-1 text-sm leading-6" role="status" aria-label={`عداد ${label}`}>العدد: <bdi dir="ltr">{count}</bdi></p>
    <button type="button" className={`mt-2 ${button}`} disabled={!ready} onClick={() => setCount(value => value + 1)}>زِد عداد {label}</button>
    {!ready && <p className="mt-1 text-xs leading-6 text-[var(--text-muted)]">العداد التفاعلي يحتاج JavaScript؛ الرابط العادي يظل متاحًا.</p>}
  </section>;
}
