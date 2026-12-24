/** Add navigation cues only to authored tables with clipped columns. */
export function attachAuthoredTableScroll(root: HTMLElement, idPrefix: string) {
  const elements = [...root.querySelectorAll<HTMLElement>('.table-container')].flatMap((box, index) => {
    const table = box.querySelector('table');
    if (!table || box.hasAttribute('tabindex') || box.hasAttribute('role') ||
      box.hasAttribute('aria-label') || box.hasAttribute('aria-labelledby') ||
      box.hasAttribute('aria-describedby')) return [];

    const text = (node: Element | null | undefined) => node?.textContent?.trim().replace(/\s+/g, ' ');
    // An explicit heading within a table wrapper is more specific than the
    // section heading shared by several tables. Number even repeated titles.
    const heading = box.querySelector(':scope > h2, :scope > h3, :scope > h4, :scope > h5')
      ?? box.closest('.content-block')?.querySelector('h2, h3, h4, h5');
    const caption = text(table.caption);
    const headingText = text(heading);
    const columns = Array.from(table.tHead?.rows[0]?.cells ?? [])
      .filter(cell => cell.tagName === 'TH').map(text).filter(Boolean).slice(0, 2);
    const context = [caption || headingText, columns.join(' · '), `جدول ${index + 1}`].filter(Boolean).join(' — ');
    const label = `جدول: ${context}`;
    // Native table names remain useful even when the table fits and its wrapper
    // should not become another keyboard stop. Never override authored names.
    const ownTableLabel = !caption && !table.hasAttribute('aria-label') && !table.hasAttribute('aria-labelledby');
    if (ownTableLabel) table.setAttribute('aria-label', label);
    const hint = root.ownerDocument.createElement('p');
    hint.id = `${idPrefix}-table-scroll-${index}`;
    hint.className = 'no-print authored-table-scroll-hint';
    hint.textContent = `أعمدة إضافية: ${context}. اسحب الجدول جانبيًا، أو استخدم سهمَي اليمين واليسار بعد التركيز عليه.`;
    hint.hidden = true;
    box.before(hint);

    function sync() {
      const overflow = box.clientWidth > 0 && box.scrollWidth > box.clientWidth + 1;
      hint.hidden = !overflow;
      if (overflow) {
        box.setAttribute('tabindex', '0');
        box.setAttribute('role', 'region');
        box.setAttribute('aria-label', label);
        box.setAttribute('aria-describedby', hint.id);
        box.setAttribute('data-overflow-x', '');
      } else {
        reset();
      }
    }

    function reset() {
      for (const attribute of ['tabindex', 'role', 'aria-label', 'aria-describedby', 'data-overflow-x']) {
        box.removeAttribute(attribute);
      }
    }

    sync();
    return [{ box, table, hint, sync, reset, ownTableLabel }];
  });
  if (!elements.length) return;

  const syncAll = () => elements.forEach(({ sync }) => sync());
  // Observe both widths: a table can become wider without its wrapper resizing.
  const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(syncAll);
  if (observer) {
    for (const { box, table } of elements) {
      observer.observe(box);
      observer.observe(table);
    }
  } else {
    window.addEventListener('resize', syncAll);
  }

  return () => {
    observer?.disconnect();
    window.removeEventListener('resize', syncAll);
    for (const { hint, reset, table, ownTableLabel } of elements) {
      hint.remove();
      reset();
      if (ownTableLabel) table.removeAttribute('aria-label');
    }
  };
}
