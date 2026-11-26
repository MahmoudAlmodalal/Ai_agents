'use client';

import { useEffect, useState } from 'react';
import { ListChecks } from 'lucide-react';

interface TocItem {
  id: string;
  title: string;
  level?: 2 | 3;
}

/** Session table of contents with scroll-spy: the entry whose section is
 *  at or above the reading line is marked aria-current="location". */
export function SessionTocNav({ items, title = 'محتويات الجلسة', ariaLabel = 'محتويات الجلسة' }: { items: readonly TocItem[]; title?: string; ariaLabel?: string }) {
  const [activeId, setActiveId] = useState<string | null>(null);

  useEffect(() => {
    const update = () => {
      let current: string | null = null;
      for (const item of items) {
        const element = document.getElementById(item.id);
        if (element && element.getBoundingClientRect().top <= 120) current = item.id;
      }
      setActiveId(current);
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, [items]);

  return (
    <nav
      aria-label={ariaLabel}
      className="no-print rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-5"
    >
      <h2 className="mb-3 flex items-center gap-2 text-base font-black text-[var(--text-main)]">
        <ListChecks className="h-4 w-4 text-emerald-600" aria-hidden="true" />
        {title}
      </h2>
      <ol className="space-y-1.5 text-xs leading-6">
        {items.map((item, index) => {
          const active = item.id === activeId;
          return (
            <li key={item.id}>
              <a
                href={`#${item.id}`}
                style={item.level === 3 ? { paddingInlineStart: '1.5rem' } : undefined}
                aria-current={active ? 'location' : undefined}
                className={`flex items-start gap-2 rounded-lg px-2 py-1 hover:bg-[var(--bg-card-subtle)] hover:text-[var(--primary)] ${
                  active
                    ? 'bg-emerald-50 font-bold text-emerald-800 ring-1 ring-emerald-300 dark:bg-emerald-900/50 dark:text-emerald-200 dark:ring-emerald-700'
                    : 'text-[var(--text-muted)]'
                }`}
              >
                <span className="font-mono font-bold text-[var(--text-faint)]">{String(index + 1).padStart(2, '0')}</span>
                <span>{item.title}</span>
              </a>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
