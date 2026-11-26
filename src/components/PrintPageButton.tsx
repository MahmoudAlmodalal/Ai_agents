'use client';

import React from 'react';
import { Printer } from 'lucide-react';

/** Print/export affordance matching the topic reader tools styling.
 *  Hidden from print output itself via the caller's no-print wrapper. */
export function PrintPageButton() {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] px-3 text-xs font-bold text-[var(--text-main)] transition-colors hover:border-[var(--brand-primary)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-primary)] cursor-pointer"
    >
      <Printer className="h-4 w-4" aria-hidden="true" /> طباعة كملف PDF
    </button>
  );
}
