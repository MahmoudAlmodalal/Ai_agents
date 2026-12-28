// These pages are extracted from ZIPs and must work as local files without the app.
export const standaloneLessonCss = `
  :root {
    color-scheme: light dark;
    --paper: #f5f7fb; --surface: #fff; --text: #172234; --muted: #42516a;
    --line: #a5b0c3; --accent: #16439d; --soft: #e8efff;
  }
  @media (prefers-color-scheme: dark) {
    :root {
      --paper: #101725; --surface: #1b2436; --text: #f0f4fc; --muted: #c1cde2;
      --line: #677994; --accent: #abc6ff; --soft: #27385e;
    }
  }
  * { box-sizing: border-box; }
  body { margin: 0; background: var(--paper); color: var(--text); font: 1rem/1.85 system-ui, sans-serif; }
  main { max-inline-size: 54rem; margin-inline: auto; padding: clamp(.875rem, 4vw, 2.5rem); }
  h1, h2, h3, h4 { line-height: 1.45; overflow-wrap: anywhere; }
  h1 { font-size: clamp(1.65rem, 5vw, 2.5rem); margin-block: .25em .4em; }
  h2 { font-size: clamp(1.3rem, 4vw, 1.75rem); }
  p, li, dd, summary { overflow-wrap: anywhere; }
  a { color: var(--accent); text-underline-offset: .2em; overflow-wrap: anywhere; }
  :focus-visible { outline: 2px solid var(--accent); outline-offset: .2rem; }
  .archive-online-reference small { color: var(--muted); overflow-wrap: anywhere; }
  .archive-lesson-header, article, aside {
    background: var(--surface); border: 1px solid var(--line); border-radius: .85rem;
    padding: clamp(.75rem, 3vw, 1.5rem); margin-block-end: 1rem; min-inline-size: 0;
  }
  .archive-adjacent { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 16rem), 1fr)); gap: .75rem; }
  .archive-adjacent a { display: block; min-block-size: 44px; padding: .65rem .75rem; border: 1px solid var(--line); border-radius: .6rem; background: var(--surface); }
  .archive-group-return { margin-block-start: .75rem; }
  .archive-prerequisite-rows { padding-inline-start: 1.15rem; margin-block: .5rem; }
  .archive-prerequisite-rows > li { min-inline-size: 0; }
  .archive-output-use-links, .archive-prerequisite-rows .archive-adjacent { list-style: none; padding: 0; margin-block: .4rem .8rem; gap: .4rem; }
  .archive-output-use-links a, .archive-prerequisite-rows .archive-adjacent a { padding: .5rem .6rem; }

  article a[data-archive-source] { display: inline-flex; flex-wrap: wrap; align-items: center; gap: .5rem; min-block-size: 44px; padding: .35rem .65rem; border: 1px solid var(--line); border-radius: .5rem; }
  article a[data-training-file-return] { box-sizing: border-box; display: inline-flex; flex-wrap: wrap; align-items: center; min-block-size: 44px; min-inline-size: 44px; max-inline-size: 100%; padding: .35rem .65rem; margin: .2rem .15rem; border: 1px solid var(--line); border-radius: .5rem; overflow-wrap: anywhere; }
  /* These authored shortcut links retain their semantic control treatment
     without Tailwind. Ordinary inline text references remain inline. */
  @media screen {
    article a.inline-flex {
      display: inline-flex; align-items: center; flex-wrap: wrap;
      min-block-size: 44px; min-inline-size: 44px; max-inline-size: 100%;
      overflow-wrap: anywhere;
    }
  }
  .archive-example-return { display: inline-flex; align-items: center; min-block-size: 44px; padding: .25rem .5rem; }
  .archive-example-neighbors { margin-block: .6rem; }
  .archive-example-neighbors p { color: var(--muted); font-size: .9rem; margin-block: .45rem; }
  .archive-example-entry { min-inline-size: 0; }
  .archive-example-hints { font-size: .8rem; line-height: 1.5; margin: .25rem .5rem; color: var(--muted); }
  .archive-example-hints span { display: inline; }
  .archive-example-hints .archive-example-code-label { display: block; min-width: 0; margin-block-start: .25rem; }
  .archive-example-code-label bdi { display: block; font-family: ui-monospace, monospace; overflow-wrap: anywhere; }
  .archive-example-index :is(a, h2):target { outline: 2px solid var(--accent); outline-offset: .2rem; }

  .archive-adjacent span { display: block; font-size: .85rem; color: var(--muted); }
  .archive-lesson-header p, .archive-copy-note { color: var(--muted); }
  .archive-label, .stage-tag, .step-pill {
    display: inline-block; border-radius: .4rem; padding-inline: .5em; color: var(--accent); background: var(--soft);
  }
  .content-block, .callout, .diagram-box, .code-container { margin-block: 1.2rem; min-inline-size: 0; }
  [data-authored-diagram-scroll] {
    max-inline-size: 100%; min-inline-size: 0; overflow-x: auto;
    padding: .5rem; border: 1px solid var(--line); border-radius: .5rem;
    /* Preserve the authored diagram palettes in extracted local files. */
    --bg-surface: var(--surface); --bg-card-subtle: var(--soft);
    --text-main: var(--text); --text-muted: var(--muted); --border-color: var(--line); --authored-blue: var(--accent);
  }
  @media screen {
    [data-authored-diagram-scroll] > svg { display: block; inline-size: max(100%, var(--diagram-native-width, 800px)); max-inline-size: none; block-size: auto; }
  }
  @media print {
    [data-diagram-scroll-help] { display: none; }
    [data-authored-diagram-scroll] { overflow: visible; padding: 0; break-inside: avoid; }
    [data-authored-diagram-scroll] > svg { inline-size: 100%; min-inline-size: 0; block-size: auto; }
  }
  .callout { background: var(--soft); padding: .75rem 1rem; border-inline-start: 3px solid var(--accent); }
  .callout-header, .code-header { font-weight: 700; }
  .code-header { display: flex; flex-wrap: wrap; align-items: baseline; gap: .25rem .75rem; }
  .archive-copy-note { font: .85rem/1.6 system-ui, sans-serif; }
  .code-header > *, .archive-keyboard-copy summary bdi { min-inline-size: 0; overflow-wrap: anywhere; }
  .archive-keyboard-copy { margin-block-start: -.45rem; }
  .archive-keyboard-copy textarea {
    display: block; inline-size: 100%; min-block-size: 6rem; padding: .65rem; margin-block-end: .65rem;
    background: var(--paper); color: var(--text); border: 1px solid var(--line); border-radius: .4rem;
    font: .9rem/1.65 ui-monospace, Menlo, Consolas, monospace; overflow: auto; white-space: pre; text-align: start;
  }
  details { border: 1px solid var(--line); border-radius: .5rem; margin-block: .6rem; padding-inline: .75rem; }
  /* Keep expanded local lesson text from losing its reading column when
     font size doubles on a narrow screen. Wide and print spacing is unchanged. */
  @media screen and (max-width: 480px) {
    article details { padding-inline: clamp(8px, 3vw, .75rem); }
  }
  summary { cursor: pointer; min-block-size: 44px; padding-block: .45rem; font-weight: 650; }
  pre, .archive-table-scroll {
    max-inline-size: 100%; min-inline-size: 0; overflow-x: auto;
    margin-block: .65rem 1rem; border: 1px solid var(--line); border-radius: .5rem;
  }
  pre { background: var(--paper); padding: .75rem; tab-size: 2; }
  code, pre { font-family: ui-monospace, Menlo, Consolas, monospace; }
  pre, pre code { white-space: pre-wrap; overflow-wrap: anywhere; }
  .archive-code-wrap, .archive-copy-direction { display: none; }
  @supports selector(label:has(input:checked)) {
    .archive-code-wrap, .archive-copy-direction {
      display: flex; align-items: center; gap: .5rem;
      min-block-size: 44px; margin-block-start: .5rem; padding: .3rem .65rem;
      border: 1px solid var(--line); border-radius: .5rem;
      cursor: pointer; color: var(--text); font: .9rem/1.6 system-ui, sans-serif;
    }
    .archive-code-wrap input, .archive-copy-direction input { inline-size: 1.125rem; block-size: 1.125rem; flex: none; accent-color: var(--accent); }
    .archive-code-wrap:focus-within, .archive-copy-direction:focus-within { outline: 2px solid var(--accent); outline-offset: .2rem; }
    .archive-keyboard-copy:has(.archive-copy-direction input:checked) textarea { direction: rtl; }
    .archive-code-wrap:not(:has(input:checked)) + pre,
    .archive-code-wrap:not(:has(input:checked)) + pre code { white-space: pre; overflow-wrap: normal; }
  }
  :not(pre) > code { overflow-wrap: anywhere; }
  .archive-table-title { margin-block: .65rem .2rem; font-weight: 700; }
  .archive-table-help { margin-block: .2rem .4rem; font-size: .85rem; line-height: 1.6; color: var(--muted); }
  table { border-collapse: collapse; min-inline-size: 100%; }
  table:has(tr > :nth-child(4)) { min-inline-size: max(100%, 32rem); }
  th, td { border: 1px solid var(--line); padding: .45rem .6rem; text-align: start; vertical-align: top; }
  th { background: var(--soft); }
  img, svg { max-inline-size: 100%; block-size: auto; }
  figure { margin-inline: 0; }
  /* Some authored labels use divs rather than paragraphs. Long repository
     identifiers must also wrap at enlarged sizes, without changing code blocks. */
  article div, article section { min-inline-size: 0; overflow-wrap: anywhere; }
  @media print {
    :root { color-scheme: light; --paper: #fff; --surface: #fff; --text: #111; --muted: #333; --line: #888; --accent: #111; --soft: #eee; }
    main { max-inline-size: none; padding: 0; }
    table:has(tr > :nth-child(4)) { min-inline-size: 100%; }
    pre, pre code { white-space: pre-wrap !important; overflow-wrap: anywhere !important; }
    article a[data-archive-source], article a[data-training-file-return], .archive-local-lab-jump, .archive-copy-note, .archive-adjacent, .archive-keyboard-copy, .archive-code-wrap, .archive-copy-direction, .archive-example-index, .archive-example-return, .archive-example-neighbors, .archive-extra-training-log, .archive-table-help, [data-supplemental-example-evidence], .archive-supplemental-evidence-return, [data-supplemental-source-link], .archive-project-next-card { display: none; }
  }
`;

function addKeyboardCopyField(block: string, codeHtml: string, position: number, authoredLabel?: string) {
  // Authored inline highlighting is presentation only. Keep entities intact:
  // the textarea and the rendered code decode the same escaped characters.
  const text = codeHtml.replace(/<br\b[^>]*>/gi, '\n').replace(/<!--[\s\S]*?-->|<\/?[a-z][^>]*>/gi, '').replace(/</g, '&lt;');
  if (!text.trim()) return block;
  // The optional label comes only from the adjacent plain-text authored header.
  // Keep its existing entities (as with the code) and escape raw quotes for attributes.
  const label = authoredLabel?.trim().replace(/\s+/g, ' ');
  const titleSuffix = label ? ` · <bdi dir="auto">${label}</bdi>` : '';
  const nameSuffix = label ? ' · ' + label.replace(/"/g, '&quot;').replace(/>/g, '&gt;') : '';
  // A native checkbox changes presentation only, including in extracted file URLs.
  return `<label class="archive-code-wrap" dir="rtl"><input type="checkbox" checked><span>لفّ سطور المقطع ${position} للقراءة</span></label>${block}<details class="archive-keyboard-copy" dir="rtl">
<summary>تحديد المقطع ${position} للنسخ بالكيبورد${titleSuffix}</summary>
<p>انتقل للحقل واضغط اختصار تحديد الكل، ثم اختصار النسخ المعتاد. النص للقراءة فقط؛ يبدأ اتجاهه من اليسار مثل مقاطع الكود، وتغيير اتجاه العرض لا يغيّر النص المنسوخ.</p>
<textarea readonly rows="5" dir="ltr" aria-label="نص المقطع ${position} للنسخ اليدوي${nameSuffix}">
${text}</textarea>
<label class="archive-copy-direction"><input type="checkbox"><span>اعرض النص من اليمين إلى اليسار (المقطع ${position})</span></label>
</details>`;
}

/** Label a native table by its caption or initial actual header cells.
 * Plain text only; do not infer a caption from adjacent prose or data rows.
 */
function addArchiveTableReader(table: string, position: number) {
  const plain = (value: string | undefined) => value?.trim().replace(/\s+/g, ' ');
  const caption = plain(table.match(/<caption\b[^>]*>([^<>]{1,160})<\/caption>/i)?.[1]);
  const head = table.match(/<thead\b[^>]*>([\s\S]*?)<\/thead>/i)?.[1];
  const row = head?.match(/<tr\b[^>]*>([\s\S]*?)<\/tr>/i)?.[1] ?? '';
  const columns = [...row.matchAll(/<th\b[^>]*>([^<>]{1,120})<\/th>/gi)]
    .map(match => plain(match[1])).filter(Boolean).slice(0, 2);
  // The labels are authored plain text with existing entities intact (no HTML
  // elements). They are displayed in text, not interpolated into attributes.
  const label = caption || columns.join(' · ');
  const id = `archive-table-${position}`;
  return `<p id="${id}-title" class="archive-table-title">جدول ${position}${label ? ' · <bdi dir="auto">' + label + '</bdi>' : ''}</p>
<p id="${id}-help" class="archive-table-help">إذا لم تظهر كل الأعمدة، اسحب الجدول جانبيًا أو ركّز عليه واستخدم سهمَي اليمين واليسار.</p>
<div class="archive-table-scroll" tabindex="0" role="region" aria-labelledby="${id}-title" aria-describedby="${id}-help">${table}</div>`;
}

// Published lesson snippets are authored HTML. This adapts their known controls,
// not a sanitizer for arbitrary imported markup. Keep native details and inline SVG.
export function prepareStandaloneLessonMarkup(html: string) {
  let codePosition = 0;
  let tablePosition = 0;
  return html
    .replace(/<script\b[^>]*>[\s\S]*?<\/script\s*>/gi, '')
    // Strip event attributes only inside actual opening tags. Scanning lesson
    // text as attributes corrupts valid code such as Python's ONE = (...).
    .replace(/<[a-z][a-z0-9:-]*(?:[^"'<>]|"[^"]*"|'[^']*')*>/gi, tag =>
      tag.replace(/"[^"]*"|'[^']*'|\s+on[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi,
        token => /^["']/.test(token) ? token : ''))
    .replace(/<button\b(?=[^>]*\bclass=(?:"[^"]*\bcopy-btn\b[^"]*"|'[^']*\bcopy-btn\b[^']*'))[^>]*>[\s\S]*?<\/button\s*>/gi,
      '<span class="archive-copy-note" dir="rtl">حدّد النص لنسخه يدويًا</span>')
    .replace(/<pre\b(?![^>]*\btabindex\s*=)([^>]*)>/gi, '<pre tabindex="0"$1>')
    // Include an immediately adjacent known code header when it has plain text;
    // never carry a previous header across another code block or intervening prose.
    .replace(/(<div class="code-header">\s*<span class="code-lang">([^<>]{1,200})<\/span>\s*(?:<span class="archive-copy-note" dir="rtl">حدّد النص لنسخه يدويًا<\/span>\s*)?<\/div>\s*)?(<pre\b[^>]*>\s*<code\b[^>]*>([\s\S]*?)<\/code>\s*<\/pre>)/gi,
      (_block, header: string | undefined, label: string | undefined, pre: string, codeHtml: string) =>
        (header ?? '') + addKeyboardCopyField(pre, codeHtml, ++codePosition, label))
    .replace(/<table\b[^>]*>[\s\S]*?<\/table\s*>/gi, table => addArchiveTableReader(table, ++tablePosition));
}
