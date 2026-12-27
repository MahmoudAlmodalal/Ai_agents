'use client';

import type { RefObject } from 'react';

export function ToolsSearchReturn({ searchRef, resultList, edit = false }: {
  searchRef: RefObject<HTMLInputElement | null>;
  resultList: 'الأدوات' | 'الوكلاء';
  edit?: boolean;
}) {
  return <button type="button" data-tools-search-return="" aria-keyshortcuts="Escape" aria-controls="unified-tools-search"
    className="inline-flex min-h-[44px] w-fit items-center rounded-lg border border-[var(--border-color)] px-3 text-start text-sm font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]"
    onClick={() => {
      const input = searchRef.current;
      input?.focus({ preventScroll: true });
      input?.scrollIntoView({ behavior: 'instant', block: 'center' });
    }}>
    {edit ? 'عدّل عبارة البحث بدون مسحها' : <>ارجع لحقل البحث المشترك<span className="sr-only"> من نتائج {resultList}</span></>}
  </button>;
}
