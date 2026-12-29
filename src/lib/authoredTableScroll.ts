const OWNED_ATTRIBUTES = ['tabindex', 'role', 'aria-label', 'aria-describedby', 'data-overflow-x', 'data-table-reading-focus'] as const;
const escapeAttribute = (value: string) => value.replace(/&/g, '&amp;').replace(/"/g, '&quot;')
  .replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/'/g, '&#39;');
const plainHeader = (value: string | undefined) => value?.replace(/<[^>]*>/g, '')
  .replace(/&(amp|lt|gt|quot|apos|nbsp|#39);/g, (_, name: string) =>
    (({amp:'&',lt:'<',gt:'>',quot:'"',apos:"'",nbsp:' ', '#39':"'"}) as Record<string,string>)[name] ?? '')
  .replace(/\s+/g, ' ').trim();

/** Native initial state for known authored direct-table wrappers, before
 * JavaScript can measure widths. The cue is conditional: no overflow claim
 * is made until the live enhancer measures the table. Never rewrite an
 * explicitly authored region/name/tab order or an encoded code snippet. */
export function prepareAuthoredTableFallback(html: string, idPrefix: string) {
  let index = 0;
  return html.replace(/(<div\b[^<>]*\bclass=(["'])([^"'<>]*\btable-container\b[^"'<>]*)\2[^<>]*>)(\s*(?:<h[2-5]\b[^<>]*>[\s\S]*?<\/h[2-5]>\s*)?(?:<p\b[^<>]*>[\s\S]*?<\/p>\s*)?)(<table\b[^<>]*>[\s\S]*?<\/table>)/gi,
    (original, wrapper: string, _quote: string, classes: string, beforeTable: string, table: string) => {
      if (!classes.split(/\s+/).includes('table-container')) return original;
      const position = ++index;
      if (/\s(?:tabindex|role|aria-label|aria-labelledby|aria-describedby|data-authored-table-fallback)(?:\s*=|\s|>)/i.test(wrapper)) return original;
      const caption = plainHeader(table.match(/<caption\b[^>]*>([\s\S]*?)<\/caption>/i)?.[1]);
      const localHeading = plainHeader(beforeTable.match(/<h[2-5]\b[^>]*>([\s\S]*?)<\/h[2-5]>/i)?.[1]);
      const firstRow = table.match(/<thead\b[^>]*>[\s\S]*?<tr\b[^>]*>([\s\S]*?)<\/tr>/i)?.[1] ?? '';
      const columns = [...firstRow.matchAll(/<th\b[^>]*>([\s\S]*?)<\/th>/gi)].map(match => plainHeader(match[1])).filter(Boolean).slice(0, 2);
      const label = 'جدول: ' + [caption || localHeading, columns.join(' · '), 'جدول '+position].filter(Boolean).join(' — ');
      const id = idPrefix + '-native-table-' + position;
      const hint = '<p id="' + escapeAttribute(id) + '" class="no-print authored-table-scroll-hint">إذا لم تظهر كل الأعمدة، اسحب الجدول جانبيًا، أو ركّز عليه واستخدم سهمَي اليمين واليسار.</p>';
      const region = wrapper.slice(0,-1) + ' data-authored-table-fallback="" tabindex="0" role="region" aria-label="' + escapeAttribute(label) + '" aria-describedby="' + escapeAttribute(id) + '">';
      const tableOpening = table.match(/^<table\b[^>]*>/i)?.[0] ?? '';
      const nativeTable = !caption && !/\saria-(?:label|labelledby)\s*=/i.test(tableOpening)
        ? table.replace(/^<table\b[^>]*>/i, opening => opening.slice(0,-1) + ' data-authored-table-fallback-label="" aria-label="' + escapeAttribute(label) + '">')
        : table;
      return hint + region + beforeTable + nativeTable;
    });
}

/** Add navigation cues only to authored tables with clipped columns. */
export function attachAuthoredTableScroll(root: HTMLElement, idPrefix: string) {
  const elements = [...root.querySelectorAll<HTMLElement>('.table-container')].flatMap((box, index) => {
    const table = box.querySelector('table');
    const fallback = box.hasAttribute('data-authored-table-fallback');
    if (!table || (!fallback && (box.hasAttribute('tabindex') || box.hasAttribute('role') ||
      box.hasAttribute('aria-label') || box.hasAttribute('aria-labelledby') ||
      box.hasAttribute('aria-describedby')))) return [];
    const originalAttributes = fallback ? OWNED_ATTRIBUTES.map(attribute => [attribute, box.getAttribute(attribute)] as const) : [];
    const originalTableLabel = table.getAttribute('aria-label');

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
    const ownTableLabel = !caption && !table.hasAttribute('aria-labelledby') &&
      (!table.hasAttribute('aria-label') || table.hasAttribute('data-authored-table-fallback-label'));
    if (ownTableLabel) table.setAttribute('aria-label', label);
    const candidate = fallback ? box.previousElementSibling : null;
    const initialHint = candidate instanceof HTMLParagraphElement && candidate.id === box.getAttribute('aria-describedby')
      && candidate.classList.contains('authored-table-scroll-hint') ? candidate : null;
    const hint = initialHint ?? root.ownerDocument.createElement('p');
    const initialText = initialHint?.textContent ?? '';
    if (!initialHint) {
      hint.id = `${idPrefix}-table-scroll-${index}`;
      hint.className = 'no-print authored-table-scroll-hint';
      box.before(hint);
    }
    hint.textContent = `أعمدة إضافية: ${context}. اسحب الجدول جانبيًا، أو استخدم سهمَي اليمين واليسار بعد التركيز عليه.`;
    hint.hidden = true;

    function sync() {
      const overflow = box.clientWidth > 0 && box.scrollWidth > box.clientWidth + 1;
      hint.hidden = !overflow;
      if (overflow) {
        box.setAttribute('tabindex', '0');
        box.setAttribute('role', 'region');
        box.setAttribute('aria-label', label);
        box.setAttribute('aria-describedby', hint.id);
        box.setAttribute('data-overflow-x', '');
        box.removeAttribute('data-table-reading-focus');
      } else if (box.ownerDocument.activeElement === box) {
        // Keep a focused table readable through reflow or delayed hydration,
        // without introducing a sequential tab stop or a stale scroll hint.
        box.tabIndex = -1;
        box.setAttribute('role', 'region');
        box.setAttribute('aria-label', label);
        box.removeAttribute('aria-describedby');
        box.removeAttribute('data-overflow-x');
        box.setAttribute('data-table-reading-focus', '');
      } else {
        reset();
      }
    }

    function reset() {
      for (const attribute of OWNED_ATTRIBUTES) box.removeAttribute(attribute);
    }

    box.addEventListener('blur', sync);
    sync();
    function cleanup() {
      box.removeEventListener('blur', sync);
      reset();
      for (const [attribute, value] of originalAttributes) if (value !== null) box.setAttribute(attribute, value);
      if (initialHint) {
        hint.textContent = initialText;
        hint.hidden = false;
      } else hint.remove();
      if (ownTableLabel) {
        if (originalTableLabel === null) table.removeAttribute('aria-label');
        else table.setAttribute('aria-label', originalTableLabel);
      }
    }
    return [{ box, table, sync, cleanup }];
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
    for (const { cleanup } of elements) cleanup();
  };
}
