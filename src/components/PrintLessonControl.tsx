'use client';

import { useEffect, useState } from 'react';
import { READER_ANCHORS } from '@/src/lib/readerAnchors';
import { Printer } from 'lucide-react';

export function PrintLessonControl({ hasChecklist }: { hasChecklist: boolean }) {
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);

  return <>
    {ready ? (
      <button type="button" onClick={() => window.print()} className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] px-3 text-xs font-bold text-[var(--text-main)] hover:border-[var(--primary)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">
        <Printer className="h-4 w-4" aria-hidden="true" /> طباعة كملف PDF
      </button>
    ) : <p className="px-1 text-sm leading-7 text-[var(--text-muted)]">لطباعة هذا الدرس أو حفظه كملف PDF، استخدم خيار الطباعة من قائمة المتصفح.</p>}
    <p className="mt-1 px-1 text-xs leading-6 text-[var(--text-muted)]">إذا في أسئلة فحص، بتظهر بالطباعة بدون الإجابات اللي اخترتها أو النتائج وسجل المحاولات. ملف PDF للقراءة، مش نسخة بتسترجع منها محاولاتك أو موضع القراءة.</p>
    {hasChecklist && <div className="mt-2 px-1">
      <p id="reader-print-checklist-help" className="text-xs leading-6 text-[var(--text-muted)]">علامات قائمة التطبيق الحالية بتظل ظاهرة في الطباعة. راجعها قبل مشاركة الملف؛ هي تقييم ذاتي، مش دليل إنك نفّذت البنود.</p>
      <a href={`#${READER_ANCHORS.checklist}`} aria-describedby="reader-print-checklist-help" className="inline-flex min-h-[44px] items-center rounded-lg px-2 text-xs font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">راجع علامات القائمة قبل الطباعة</a>
    </div>}
  </>;
}
