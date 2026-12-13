/** Offer visual wrapping only where authored code needs horizontal scrolling. */
export function attachAuthoredCodeWrap(root: HTMLElement, idPrefix: string) {
  const doc = root.ownerDocument;
  const entries = [...root.querySelectorAll<HTMLElement>('.code-container')].flatMap((block, index) => {
    const header = block.querySelector<HTMLElement>(':scope > .code-header');
    const source = block.querySelector<HTMLPreElement>(':scope > pre.code-content');
    if (!header || !source?.querySelector('code')) return [];
    const pre = source;

    const originalId = pre.id;
    if (!originalId) pre.id = `${idPrefix}-code-wrap-${index}`;
    const label = header.querySelector('.code-lang')?.textContent?.trim();
    const toggle = doc.createElement('button');
    toggle.type = 'button';
    toggle.className = 'code-wrap-toggle no-print';
    toggle.textContent = 'لفّ السطور';
    toggle.setAttribute('aria-label', label ? `لفّ السطور: ${label}` : 'لفّ سطور الكود');
    toggle.setAttribute('aria-controls', pre.id);
    toggle.setAttribute('aria-pressed', 'false');
    toggle.hidden = true;
    header.append(toggle);

    let wrapped = false;
    let previousScrollLeft = 0;
    function update() {
      const overflowing = pre.clientWidth > 0 && pre.scrollWidth > pre.clientWidth + 1;
      toggle.hidden = !wrapped && !overflowing && doc.activeElement !== toggle;
    }
    function onClick() {
      if (!wrapped) previousScrollLeft = pre.scrollLeft;
      wrapped = !wrapped;
      pre.classList.toggle('code-lines-wrapped', wrapped);
      toggle.setAttribute('aria-pressed', String(wrapped));
      if (!wrapped) pre.scrollLeft = previousScrollLeft;
      update();
    }
    toggle.addEventListener('click', onClick);
    toggle.addEventListener('blur', update);
    update();
    return [{ pre, update, remove() {
      toggle.removeEventListener('click', onClick);
      toggle.removeEventListener('blur', update);
      toggle.remove();
      pre.classList.remove('code-lines-wrapped');
      if (!originalId) pre.removeAttribute('id');
    } }];
  });
  if (!entries.length) return;

  let live = true;
  const sync = () => { if (live) entries.forEach(entry => entry.update()); };
  const resize = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(sync);
  entries.forEach(({ pre }) => resize?.observe(pre));
  if (!resize) doc.defaultView?.addEventListener('resize', sync);
  void doc.fonts?.ready.then(sync).catch(() => {});
  return () => {
    live = false;
    resize?.disconnect();
    doc.defaultView?.removeEventListener('resize', sync);
    entries.forEach(entry => entry.remove());
  };
}
