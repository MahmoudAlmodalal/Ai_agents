'use client';

import { useEffect, useState } from 'react';
import { Printer } from 'lucide-react';

export function PrintLessonControl() {
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);

  return <>
    {ready ? (
      <button type="button" onClick={() => window.print()} className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] px-3 text-xs font-bold text-[var(--text-main)] hover:border-[var(--primary)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">
        <Printer className="h-4 w-4" aria-hidden="true" /> طباعة كملف PDF
      </button>
    ) : <p className="px-1 text-sm leading-7 text-[var(--text-muted)]">لطباعة هذا الدرس أو حفظه كملف PDF، استخدم خيار الطباعة من قائمة المتصفح.</p>}
    <p className="mt-1 px-1 text-xs leading-6 text-[var(--text-muted)]">الطباعة بتشمل أسئلة الفحص وتستثني النتائج الشخصية وسجل المحاولات. علامات قائمة التطبيق، إذا وُجدت، بتظل ظاهرة.</p>
  </>;
}
