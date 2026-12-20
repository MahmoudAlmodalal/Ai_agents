'use client';

import { useEffect, useId, useState } from 'react';
import { BidiText } from '@/src/components/BidiText';
import { CopyPageLink } from '@/src/components/CopyPageLink';
import type { ReaderSection } from '@/src/lib/readerPlace';

export function CopyPublicSectionLink({ slug, sections, buttonClass }: {
  slug: string;
  sections: readonly ReaderSection[];
  buttonClass: string;
}) {
  const pickerId = useId();
  const pickerHelpId = useId();
  const previewId = useId();
  const [choices, setChoices] = useState<readonly ReaderSection[]>([]);
  const [selectedId, setSelectedId] = useState('');

  useEffect(() => {
    const present = sections.filter(([id]) => document.getElementById(id));
    setChoices(present);
    function sync() {
      const fragment = window.location.hash.slice(1);
      setSelectedId(present.some(([id]) => id === fragment) ? fragment : '');
    }
    sync();
    window.addEventListener('hashchange', sync);
    window.addEventListener('popstate', sync);
    return () => {
      window.removeEventListener('hashchange', sync);
      window.removeEventListener('popstate', sync);
    };
  }, [sections]);

  if (!choices.length) return null;
  const selected = choices.find(([id]) => id === selectedId);
  const controlsClass = 'rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]';

  return <div role="group" aria-label="مشاركة قسم من الدرس" className="basis-full min-w-0 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3">
    <label htmlFor={pickerId} className="block text-xs font-bold text-[var(--text-main)]">اختَر القسم للمشاركة</label>
    <p id={pickerHelpId} className="mt-1 text-xs leading-6 text-[var(--text-muted)]">
      اختيار القسم هون ما بينقلك إله ولا بيحفظ موضع قراءة. افتحه للمراجعة أو انسخ الرابط للمشاركة.
    </p>
    <select id={pickerId} aria-describedby={pickerHelpId}
      className={`my-2 min-h-[44px] w-full min-w-0 max-w-full border border-[var(--border-color)] bg-[var(--bg-surface)] px-2 text-sm text-[var(--text-main)] ${controlsClass}`}
      value={selectedId}
      onChange={event => {
        const id = event.target.value;
        setSelectedId(choices.some(([anchor]) => anchor === id) && document.getElementById(id) ? id : '');
      }}>
      <option value="">اختَر قسمًا من الدرس</option>
      {choices.map(([anchor, title]) => <option key={anchor} value={anchor} dir="auto">{title}</option>)}
    </select>
    {selected && <div className="flex min-w-0 flex-wrap items-center gap-2">
      <CopyPageLink key={selected[0]} path={`/learn/${encodeURIComponent(slug)}#${encodeURIComponent(selected[0])}`}
        label="رابط القسم" buttonClass={buttonClass} describedBy={previewId} />
      <a href={`#${encodeURIComponent(selected[0])}`} aria-describedby={previewId}
        onClick={() => {
          const target = document.getElementById(selected[0]);
          if (target?.matches('h3, h4') && !target.hasAttribute('tabindex')) target.tabIndex = -1;
        }}
        className={`inline-flex min-h-[44px] min-w-0 items-center px-2 text-sm font-bold text-[var(--primary)] underline underline-offset-4 ${controlsClass}`}>
        افتح القسم هون بدون نسخ
      </a>
      <p id={previewId} className="basis-full text-xs leading-6 text-[var(--text-muted)] [overflow-wrap:anywhere]">
        رابط القسم بيفتح عند: <strong className="text-[var(--text-main)]"><BidiText text={selected[1]} /></strong>.
        هذا رابط عام للقسم؛ نسخه ما بيغيّر موضع الرجوع المحفوظ ولا بينقله لحدا. نتائج الفحص وعلامات القائمة بتضلّ في متصفحك.
      </p>
    </div>}
  </div>;
}
