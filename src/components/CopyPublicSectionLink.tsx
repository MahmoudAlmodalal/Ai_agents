'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { BidiText } from '@/src/components/BidiText';
import { CopyPageLink } from '@/src/components/CopyPageLink';
import type { ReaderSection } from '@/src/lib/readerPlace';
import { internalSameTabLink } from '@/src/lib/localNavigationReturn';
import { READER_ANCHORS, readerExampleReturnLinkIds } from '@/src/lib/readerAnchors';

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
  const review = useRef<{ from: string; to: string; section: string } | null>(null);

  useEffect(() => {
    const present = sections.filter(([id]) => document.getElementById(id));
    setChoices(present);
    function sync() {
      const current = window.location.href;
      const preview = review.current;
      if (preview?.from === current && present.some(([id]) => id === preview.section) && document.getElementById(preview.section)) {
        setSelectedId(preview.section);
        return;
      }
      if (preview?.to !== current) review.current = null;
      const fragment = window.location.hash.slice(1);
      if (present.some(([id]) => id === fragment) && document.getElementById(fragment)) {
        setSelectedId(fragment);
        return;
      }
      // The older summary is still a valid navigation target; sharing the
      // public index uses its expanded destination. Index and authored guide
      // return links map only to a present heading through an exact native link.
      if (fragment === READER_ANCHORS.exampleIndex && document.getElementById(fragment) &&
          present.some(([id]) => id === READER_ANCHORS.exampleIndexOpen) && document.getElementById(READER_ANCHORS.exampleIndexOpen)) {
        setSelectedId(READER_ANCHORS.exampleIndexOpen);
        return;
      }
      const entry = document.getElementById(fragment);
      const example = entry instanceof HTMLAnchorElement
        ? present.find(([id]) => readerExampleReturnLinkIds(id).includes(fragment) && entry.getAttribute('href') === '#' + id && document.getElementById(id))
        : undefined;
      setSelectedId(example?.[0] ?? '');
    }
    function resetOnOtherSection(event: MouseEvent) {
      if (!review.current || event.defaultPrevented || event.button !== 0 ||
          event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
      const anchor = event.target instanceof Element ? event.target.closest('a[href^="#"]') : null;
      if (anchor instanceof HTMLAnchorElement && !anchor.hasAttribute('data-share-section-preview')) {
        review.current = null;
        if (anchor.href === window.location.href) sync();
      }
    }
    sync();
    window.addEventListener('hashchange', sync);
    window.addEventListener('popstate', sync);
    document.addEventListener('click', resetOnOtherSection);
    return () => {
      window.removeEventListener('hashchange', sync);
      window.removeEventListener('popstate', sync);
      document.removeEventListener('click', resetOnOtherSection);
    };
  }, [sections]);

  if (!choices.length) return null;
  const selected = choices.find(([id]) => id === selectedId);
  const controlsClass = 'rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]';

  return <div role="group" aria-label="مشاركة قسم من الدرس" className="basis-full min-w-0 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3">
    <label htmlFor={pickerId} className="block text-xs font-bold text-[var(--text-main)]">اختَر القسم للمشاركة</label>
    <p id={pickerHelpId} className="mt-1 text-xs leading-6 text-[var(--text-muted)]">
      اختيار القسم هون ما بينقلك إله ولا بيحفظ موضع قراءة. إذا فتحته للمراجعة ورجعت بزرّ الرجوع، بيضلّ مختار للنسخ في نفس التبويب. عند الرجوع لسطر مثال في الفهرس أو دليل الاختيار، رابط المشاركة يشير لعنوان المثال نفسه. كمان ممكن تختار الفهرس المفتوح كاملًا.
    </p>
    <select id={pickerId} aria-describedby={pickerHelpId}
      className={`my-2 min-h-[44px] w-full min-w-0 max-w-full border border-[var(--border-color)] bg-[var(--bg-surface)] px-2 text-sm text-[var(--text-main)] ${controlsClass}`}
      value={selectedId}
      onChange={event => {
        const id = event.target.value;
        review.current = null;
        setSelectedId(choices.some(([anchor]) => anchor === id) && document.getElementById(id) ? id : '');
      }}>
      <option value="">اختَر قسمًا من الدرس</option>
      {choices.map(([anchor, title]) => <option key={anchor} value={anchor} dir="auto">{title}</option>)}
    </select>
    {selected && <div className="flex min-w-0 flex-wrap items-center gap-2">
      <CopyPageLink key={selected[0]} path={`/learn/${encodeURIComponent(slug)}#${encodeURIComponent(selected[0])}`}
        label="رابط القسم" buttonClass={buttonClass} describedBy={previewId} />
      <a href={`#${encodeURIComponent(selected[0])}`} aria-describedby={previewId} data-share-section-preview
        onClick={event => {
          const link = internalSameTabLink(event);
          if (!link) return;
          const from = window.location.href;
          if (link.href !== from) review.current = { from, to: link.href, section: selected[0] };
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
