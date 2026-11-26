import React from 'react';

interface TocItem {
  id: string;
  title: string;
  level?: 2 | 3;
}

/** Collapsible contents panel shown before the article on small screens,
 *  where the sticky aside (and its contents nav) only appears after the
 *  whole lesson. Hidden from lg up, where the aside nav takes over. */
export function MobileTocDisclosure({ items, label }: { items: readonly TocItem[]; label: string }) {
  return (
    <details className="no-print mt-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-4 lg:hidden">
      <summary className="cursor-pointer select-none text-sm font-black text-[var(--text-main)]">
        {label} ({items.length})
      </summary>
      <ol className="mt-3 space-y-1.5 text-xs leading-6">
        {items.map((item, index) => (
          <li key={item.id} style={item.level === 3 ? { paddingInlineStart: '1.5rem' } : undefined}>
            <a
              href={`#${item.id}`}
              className="flex items-start gap-2 rounded-lg px-2 py-1 text-[var(--text-muted)] hover:bg-[var(--bg-card-subtle)] hover:text-[var(--primary)]"
            >
              <span className="font-mono font-bold text-[var(--text-faint)]">{String(index + 1).padStart(2, '0')}</span>
              <span>{item.title}</span>
            </a>
          </li>
        ))}
      </ol>
    </details>
  );
}
