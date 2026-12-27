'use client';

import dynamic from 'next/dynamic';
import { useEffect, useRef, useState } from 'react';
import type { ReaderSection } from '@/src/lib/readerPlace';

const NotesDialog = dynamic(() => import('./ReaderNotesDialog'), {
  ssr: false,
  loading: () => <span role="status">جارٍ فتح الملاحظات…</span>,
});

export function ReaderNotes({ slug, sections }: {slug: string; sections: readonly ReaderSection[]}) {
  const [start, setStart] = useState<{section: string; quote: string}>();
  const [selected, setSelected] = useState(false);
  const selection = useRef<{section: string; quote: string}>(undefined);

  useEffect(() => {
    function capture() {
      if (start) return;
      const text = window.getSelection();
      const range = text?.rangeCount ? text.getRangeAt(0) : null;
      const shell = document.querySelector('.reader-page-shell');
      if (!range || !shell?.contains(range.commonAncestorContainer) || range.collapsed) {
        setSelected(false);
        return;
      }
      const preceding = sections.map(([id]) => document.getElementById(id)).filter(
        section => section && (section.contains(range.startContainer) ||
          !!(section.compareDocumentPosition(range.startContainer) & Node.DOCUMENT_POSITION_FOLLOWING)),
      );
      const section = preceding.sort((a, b) => a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1).at(-1);
      selection.current = { section: section?.id ?? 'reader-explanation', quote: text.toString().trim() };
      setSelected(true);
    }
    function shortcut(event: KeyboardEvent) {
      if (start || event.defaultPrevented || event.isComposing || event.repeat || document.querySelector('dialog[open]')) return;
      if (!event.altKey || !event.shiftKey || event.code !== 'KeyN') return;
      event.preventDefault();
      const id = document.activeElement?.id;
      const section = sections.find(([key]) => key === id)?.[0] ?? 'reader-explanation';
      setStart(selected ? selection.current : { section, quote: '' });
    }
    document.addEventListener('selectionchange', capture);
    window.addEventListener('keydown', shortcut);
    return () => {
      document.removeEventListener('selectionchange', capture);
      window.removeEventListener('keydown', shortcut);
    };
  }, [start, sections, selected]);

  return <div className="no-print mb-3 text-sm">
    <button type="button" aria-haspopup="dialog" aria-keyshortcuts="Alt+Shift+N"
      className="min-h-11 rounded-lg border border-[var(--border-color)] bg-[var(--bg-surface)] px-3 font-bold text-[var(--primary)]"
      onClick={() => setStart({ section: sections.find(([id]) => location.hash === '#' + id)?.[0] ?? 'reader-explanation', quote: '' })}>
      ملاحظاتي الخاصة
    </button>
    <span className="mx-2 text-[var(--text-muted)]">حدّد نصًا أو اضغط <kbd dir="ltr">Alt + Shift + N</kbd> من عنوان القسم.</span>
    {selected && !start && <button type="button"
      className="fixed inset-s-4 z-40 min-h-11 rounded-lg bg-[var(--action-bg)] px-3 font-bold text-[var(--action-text)]"
      style={{ bottom: 'calc(var(--dock-size) + 1rem)' }}
      onMouseDown={event => event.preventDefault()} onClick={() => setStart(selection.current)}>
      اقتبس التحديد
    </button>}
    {start && <NotesDialog slug={slug} sections={sections} start={start} close={() => {
      setSelected(false);
      setStart(undefined);
    }} />}
  </div>;
}
