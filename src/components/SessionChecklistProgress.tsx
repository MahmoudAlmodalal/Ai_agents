'use client';

import { useEffect, useState } from 'react';
import { countCheckedSessionItems } from '@/src/lib/sessionChecklistProgress';

/** Shows the visitor's saved checklist progress for a guided session.
 *  Renders nothing until storage is read, and nothing when no item is
 *  checked yet — the card stays identical for first-time visitors. */
export function SessionChecklistProgress({ slug, items, wording = 'achieved', emptyLabel }: { slug: string; items: readonly string[]; wording?: 'achieved' | 'self-reported'; emptyLabel?: string }) {
  const [checked, setChecked] = useState<number | null>(null);

  useEffect(() => {
    const compute = () => setChecked(countCheckedSessionItems(window.localStorage, slug, items));
    compute();
    const onStorage = (event: StorageEvent) => {
      if (event.key === null || event.key.startsWith('application-html-checklist-v1:')) compute();
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, [slug, items]);

  if (checked === null) return null;
  if (checked === 0) {
    return emptyLabel ? <p className="mt-2 text-xs text-[var(--text-muted)]">{emptyLabel}</p> : null;
  }
  const percent = Math.round((checked / items.length) * 100);

  return (
    <div className="mt-3" aria-label="تقدمك في قائمة الجلسة">
      <div className="flex items-center justify-between text-[11px] font-bold text-emerald-800 dark:text-emerald-300">
        <span>{wording === 'self-reported' ? `حددت ${checked} من ${items.length} بندًا ذاتيًا` : `أنجزت ${checked} من ${items.length} بندًا`}</span>
        <span>{percent}%</span>
      </div>
      <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-emerald-200/70 dark:bg-emerald-900/60">
        <div className="h-full rounded-full bg-emerald-500 dark:bg-emerald-400" style={{ width: `${percent}%` }} />
      </div>
    </div>
  );
}
