'use client';

import { useEffect, useState } from 'react';
import { READER_ANCHORS } from '@/src/lib/readerAnchors';
import { Printer } from 'lucide-react';

export function PrintLessonControl({ hasChecklist }: { hasChecklist: boolean }) {
  const [ready, setReady] = useState(false);
  const [printBlankChecklist, setPrintBlankChecklist] = useState(false);
  useEffect(() => setReady(true), []);

  useEffect(() => {
    const hash = `#${READER_ANCHORS.print}`;
    if (!ready || window.location.hash !== hash) return;
    // A client-side link scrolls to the fragment but may not focus it.
    const frame = window.requestAnimationFrame(() => {
      if (window.location.hash !== hash) return;
      const target = document.getElementById(READER_ANCHORS.print);
      const active = document.activeElement;
      if (!target || (active !== document.body && active?.id !== 'main-content')) return;
      target.focus({ preventScroll: true });
      target.scrollIntoView({ behavior: 'instant', block: 'start' });
    });
    return () => window.cancelAnimationFrame(frame);
  }, [ready]);

  return <>
    {ready ? (
      <button type="button" onClick={() => window.print()} className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] px-3 text-xs font-bold text-[var(--text-main)] hover:border-[var(--primary)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">
        <Printer className="h-4 w-4" aria-hidden="true" /> طباعة كملف PDF
      </button>
    ) : <p className="px-1 text-sm leading-7 text-[var(--text-muted)]">لطباعة هذا الدرس أو حفظه كملف PDF، استخدم خيار الطباعة من قائمة المتصفح.</p>}
    <p className="mt-1 px-1 text-xs leading-6 text-[var(--text-muted)]">إذا في أسئلة فحص، بتظهر بالطباعة بدون الإجابات اللي اخترتها أو النتائج وسجل المحاولات. ملف PDF للقراءة، مش نسخة بتسترجع منها محاولاتك أو موضع القراءة.</p>
    {hasChecklist && <div className="mt-2 px-1">
      <p id="reader-print-checklist-help" className="text-xs leading-6 text-[var(--text-muted)]">
        {!ready
          ? 'العلامات المحفوظة مش محمّلة. إذا طبعت هسّا، الخانات بتطلع فارغة من غير ما تنمسح اختياراتك.'
          : printBlankChecklist
            ? 'قائمة التطبيق رح تطلع بخانات فارغة في الطباعة، مع توضيح إنها ورقة للتعبئة. علاماتك وعددها ما رح يظهروا فيها، وعلاماتك بتضلّ في المتصفح.'
            : 'علامات قائمة التطبيق الظاهرة هسّا بتظل ظاهرة في الطباعة. راجعها قبل مشاركة الملف؛ هي تقييم ذاتي، مش دليل إنك نفّذت البنود.'}
      </p>
      {ready && <>
        <label className="mt-1 flex min-h-[44px] w-fit max-w-full cursor-pointer items-center gap-2 rounded-lg px-2 text-xs font-bold text-[var(--text-main)]">
          <input type="checkbox" data-print-blank-application-checklist="" checked={printBlankChecklist}
            onChange={event => setPrintBlankChecklist(event.target.checked)} aria-describedby="reader-print-checklist-scope"
            className="h-4 w-4 shrink-0 accent-[var(--primary)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]" />
          اطبع قائمة التطبيق بدون علاماتي
        </label>
        <p id="reader-print-checklist-scope" className="text-xs leading-6 text-[var(--text-muted)]">الخيار بيغيّر طباعة قائمة التطبيق بس؛ ما بمسح اختياراتك. راجع باقي الصفحات في معاينة الطباعة قبل مشاركة الملف.</p>
      </>}
      <a href={`#${READER_ANCHORS.checklist}`} aria-describedby="reader-print-checklist-help" className="inline-flex min-h-[44px] items-center rounded-lg px-2 text-xs font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">{ready ? 'راجع علامات القائمة قبل الطباعة' : 'راجع بنود القائمة قبل الطباعة'}</a>
    </div>}
  </>;
}
