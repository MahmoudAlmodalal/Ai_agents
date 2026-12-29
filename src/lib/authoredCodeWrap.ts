/** Offer visual wrapping only where authored code needs horizontal scrolling. */
export function attachAuthoredCodeWrap(root: HTMLElement, idPrefix: string) {
  const doc = root.ownerDocument;
  const blocks = [...root.querySelectorAll<HTMLElement>('.code-container')];
  const labels = blocks.map(block => block.querySelector(':scope > .code-header .code-lang')?.textContent?.trim());
  const counts = new Map<string, number>();
  labels.forEach(label => { if (label) counts.set(label, (counts.get(label) ?? 0) + 1); });
  const entries = blocks.flatMap((block, index) => {
    const header = block.querySelector<HTMLElement>(':scope > .code-header');
    const source = block.querySelector<HTMLPreElement>(':scope > pre.code-content');
    if (!header || !source?.querySelector('code')) return [];
    const pre = source;

    const originalId = pre.id;
    if (!originalId) pre.id = `${idPrefix}-code-wrap-${index}`;
    const language = labels[index];
    const heading = block.parentElement?.querySelector(':scope > h2, :scope > h3, :scope > h4, :scope > h5')?.textContent?.trim();
    const position = `المقطع ${index + 1}`;
    const label = language && counts.get(language) === 1
      ? language
      : [language, heading, position].filter(Boolean).join(' — ');
    const toggle = doc.createElement('button');
    toggle.type = 'button';
    toggle.className = 'code-wrap-toggle no-print';
    toggle.textContent = 'لفّ السطور';
    toggle.setAttribute('aria-label', `لفّ السطور: ${label}`);
    toggle.setAttribute('aria-controls', pre.id);
    toggle.setAttribute('aria-pressed', 'false');
    toggle.hidden = true;
    header.append(toggle);
    const managesScroll = !['tabindex', 'role', 'aria-label', 'aria-labelledby', 'aria-describedby'].some(attr => pre.hasAttribute(attr));
    const hint = doc.createElement('p');
    hint.id = pre.id + '-scroll-help';
    hint.className = 'no-print authored-code-scroll-hint';
    hint.dir = 'rtl';
    hint.textContent = 'لسّه في جزء من السطر: مرّر الكود جانبيًا أو استخدم الأسهم بعد التركيز عليه.';
    hint.hidden = true;
    if (managesScroll) pre.before(hint);

    function resetScroll() {
      if (!managesScroll) return;
      for (const attr of ['tabindex', 'role', 'aria-label', 'aria-describedby', 'data-code-overflow', 'data-code-reading-focus']) pre.removeAttribute(attr);
    }

    let wrapped = false;
    let previousScrollLeft = 0;
    function update() {
      const overflowing = pre.clientWidth > 0 && pre.scrollWidth > pre.clientWidth + 1;
      toggle.hidden = !wrapped && !overflowing && doc.activeElement !== toggle;
      if (managesScroll) {
        hint.hidden = !overflowing;
        if (overflowing) {
          pre.tabIndex = 0;
          pre.setAttribute('role', 'region');
          pre.setAttribute('aria-label', `كود قابل للتمرير: ${label}`);
          pre.setAttribute('aria-describedby', hint.id);
          pre.setAttribute('data-code-overflow', '');
          pre.removeAttribute('data-code-reading-focus');
        } else if (doc.activeElement === pre) {
          // A resize or font change can make a focused scroll region fit.
          // Removing tabindex altogether here blurs it in Chromium and can
          // turn the learner's next arrow key into preview navigation.
          // Keep programmatic focus, but do not add a new sequential tab stop
          // or describe the now-unneeded horizontal scrolling.
          pre.tabIndex = -1;
          pre.setAttribute('role', 'region');
          pre.setAttribute('aria-label', `كود: ${label}`);
          pre.removeAttribute('aria-describedby');
          pre.removeAttribute('data-code-overflow');
          pre.setAttribute('data-code-reading-focus', '');
        } else resetScroll();
      }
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
    pre.addEventListener('blur', update);
    update();
    return [{ pre, update, remove() {
      toggle.removeEventListener('click', onClick);
      toggle.removeEventListener('blur', update);
      pre.removeEventListener('blur', update);
      toggle.remove();
      hint.remove();
      resetScroll();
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
