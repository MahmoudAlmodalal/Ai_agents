/** Add navigation cues only to authored tables with clipped columns. */
export function attachAuthoredTableScroll(root: HTMLElement, idPrefix: string) {
  const elements = [...root.querySelectorAll<HTMLElement>('.table-container')].flatMap((box, index) => {
    const table = box.querySelector('table');
    if (!table || box.hasAttribute('tabindex') || box.hasAttribute('role') ||
      box.hasAttribute('aria-label') || box.hasAttribute('aria-labelledby') ||
      box.hasAttribute('aria-describedby')) return [];

    const heading = box.closest('.content-block')?.querySelector('h2, h3, h4, h5');
    const label = table.caption?.textContent?.trim() || heading?.textContent?.trim();
    const hint = root.ownerDocument.createElement('p');
    hint.id = `${idPrefix}-table-scroll-${index}`;
    hint.className = 'no-print authored-table-scroll-hint';
    hint.textContent = 'أعمدة إضافية: اسحب الجدول جانبيًا، أو استخدم سهمَي اليمين واليسار بعد التركيز عليه.';
    hint.hidden = true;
    box.before(hint);

    function sync() {
      const overflow = box.clientWidth > 0 && box.scrollWidth > box.clientWidth + 1;
      hint.hidden = !overflow;
      if (overflow) {
        box.setAttribute('tabindex', '0');
        box.setAttribute('role', 'region');
        box.setAttribute('aria-label', label ? `جدول: ${label}` : `جدول ${index + 1}`);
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
    return [{ box, table, hint, sync, reset }];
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
    for (const { hint, reset } of elements) {
      hint.remove();
      reset();
    }
  };
}
