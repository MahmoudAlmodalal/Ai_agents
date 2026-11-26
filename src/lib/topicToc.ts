/** Builds a table of contents for authored topic HTML: the h2.step-title
 *  lesson heading plus the h3 section headings, in document order. Headings
 *  that already carry an id are listed with that id and left untouched apart
 *  from the sticky-header scroll offset; headings without one get a stable
 *  generated anchor id. Extraction and injection always list the same
 *  headings in the same order, so the rendered anchors match the TOC links. */

export interface TopicTocItem {
  id: string;
  title: string;
  level: 2 | 3;
}

const STEP_TITLE_ATTR = /\bclass\s*=\s*"[^"]*\bstep-title\b[^"]*"/;
const ID_ATTR = /\bid\s*=\s*"([^"]*)"/;
const SCROLL_MARGIN = /scroll-margin-top\s*:/;
const STYLE_ATTR = /\bstyle\s*=\s*"([^"]*)"/;
const GENERATED_ID = /^topic-section-(\d+)$/;
const HEADING_RE = /<h([23])\b([^>]*)>([\s\S]*?)<\/h\1>/g;

function isTocHeading(level: string, attrs: string): boolean {
  if (level === '2') return STEP_TITLE_ATTR.test(attrs);
  return true;
}

/** Numbers taken by authored topic-section-N ids anywhere in the document,
 *  so generated ids never collide with them. */
function usedGeneratedNumbers(html: string): Set<number> {
  const used = new Set<number>();
  for (const match of html.matchAll(/\bid\s*=\s*"(topic-section-\d+)"/g)) {
    const n = GENERATED_ID.exec(match[1]);
    if (n) used.add(Number(n[1]));
  }
  return used;
}

function nextGeneratedId(used: Set<number>, state: { next: number }): string {
  do { state.next += 1; } while (used.has(state.next));
  used.add(state.next);
  return `topic-section-${state.next}`;
}

/** Returns attrs with the sticky-header scroll offset, adding or extending
 *  the style attribute as needed. Unchanged when the offset already exists. */
function withScrollMargin(attrs: string): string {
  if (SCROLL_MARGIN.test(attrs)) return attrs;
  const style = STYLE_ATTR.exec(attrs);
  if (style) {
    const base = style[1].replace(/;*\s*$/, '');
    return attrs.replace(STYLE_ATTR, `style="${base};scroll-margin-top:5.5rem"`);
  }
  return `${attrs} style="scroll-margin-top:5.5rem"`;
}

/** Ids keep their authored value when present; generated ids are 1-based in
 *  document order among generated headings and skip numbers already used by
 *  authored topic-section-N ids. */
export function extractTopicToc(html: string): TopicTocItem[] {
  const used = usedGeneratedNumbers(html);
  const state = { next: 0 };
  const items: TopicTocItem[] = [];
  const re = new RegExp(HEADING_RE.source, 'g');
  let match;
  while ((match = re.exec(html)) !== null) {
    if (!isTocHeading(match[1], match[2])) continue;
    const title = match[3].replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim();
    const authored = ID_ATTR.exec(match[2]);
    const id = authored ? authored[1] : nextGeneratedId(used, state);
    items.push({ id, title, level: Number(match[1]) as 2 | 3 });
  }
  return items;
}

/** Adds anchor ids to the listed headings that lack one and the sticky-header
 *  scroll offset to every listed heading. Idempotent. */
export function injectTopicSectionIds(html: string): string {
  const used = usedGeneratedNumbers(html);
  const state = { next: 0 };
  return html.replace(/<h([23])\b([^>]*)>/g, (full, level: string, attrs: string) => {
    if (!isTocHeading(level, attrs)) return full;
    const authored = ID_ATTR.exec(attrs);
    if (authored) {
      const next = withScrollMargin(attrs);
      return next === attrs ? full : `<h${level}${next}>`;
    }
    const id = nextGeneratedId(used, state);
    return `<h${level} id="${id}"${withScrollMargin(attrs)}>`;
  });
}
