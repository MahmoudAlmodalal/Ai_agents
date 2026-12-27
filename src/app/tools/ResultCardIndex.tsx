'use client';

import { useEffect, useRef } from 'react';

export const resultCardLinkClass = 'inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-md px-2 text-sm font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]';
export const resultCardFocusClass = 'scroll-mt-32 rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]';
export const resultCardIndexEntryId = (cardId: string) => 'tools-result-index-entry-' + cardId;

export function ResultCardIndex({ id, title, label, note, items, interactive }: {
  interactive: boolean;
  id: string;
  title: string;
  label: string;
  note: string;
  items: ReadonlyArray<{ id: string; name: string }>;
}) {
  const index = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    let frame = 0;
    function cancel() {
      window.cancelAnimationFrame(frame);
    }
    function followReturn() {
      cancel();
      const hash = window.location.hash;
      if (!hash.startsWith('#tools-result-index-entry-')) return;
      const entry = document.getElementById(hash.slice(1));
      if (!(entry instanceof HTMLAnchorElement) || !index.current?.contains(entry)) return;
      const until = performance.now() + 180;
      // Native fragment navigation owns focus. Correct only an out-of-view
      // focused return target while browser scroll restoration settles.
      function keepVisible(now: number) {
        if (window.location.hash !== hash || !entry?.isConnected || document.activeElement !== entry) return;
        const { top, bottom } = entry.getBoundingClientRect();
        const header = document.querySelector('.site-header-main')?.getBoundingClientRect().bottom ?? 0;
        if (top < header || bottom > window.innerHeight) entry.scrollIntoView({ behavior: 'instant', block: 'center' });
        if (now < until) frame = window.requestAnimationFrame(keepVisible);
      }
      frame = window.requestAnimationFrame(keepVisible);
    }
    const inputEvents = ['keydown', 'pointerdown', 'touchstart', 'wheel'] as const;
    for (const event of inputEvents) window.addEventListener(event, cancel, { capture: true, passive: true });
    window.addEventListener('hashchange', followReturn);
    return () => {
      cancel();
      window.removeEventListener('hashchange', followReturn);
      for (const event of inputEvents) window.removeEventListener(event, cancel, true);
    };
  }, []);
  if (items.length === 0) return null;

  return <details ref={index} className="my-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] px-3">
    <summary data-tools-search-return={interactive ? "" : undefined} aria-keyshortcuts={interactive ? "Escape" : undefined} id={id} className={`min-h-[44px] cursor-pointer py-2 font-bold ${resultCardFocusClass}`}>{title}</summary>
    <nav aria-label={label} className="pb-2">
      <p className="text-xs leading-6 text-[var(--text-muted)]">{note}</p>
      <ul className="mt-1 flex flex-wrap gap-x-2">
        {items.map(item => <li key={item.id} className="min-w-0">
          <a data-tools-search-return={interactive ? "" : undefined} aria-keyshortcuts={interactive ? "Escape" : undefined} id={resultCardIndexEntryId(item.id)} href={`#${item.id}`} className={`${resultCardLinkClass} scroll-mt-32`}><bdi dir="auto">{item.name}</bdi></a>
        </li>)}
      </ul>
    </nav>
  </details>;
}
