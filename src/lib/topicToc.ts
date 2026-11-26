/** Builds a table of contents for authored topic HTML: the h2.step-title
 *  lesson heading plus the h3 section headings, in document order. Each
 *  listed heading gets a stable anchor id; headings that already carry an
 *  id keep it and stay out of the generated numbering, so extraction and
 *  injection always agree. */

export interface TopicTocItem {
  id: string;
  title: string;
  level: 2 | 3;
}

const STEP_TITLE_ATTR = /\bclass\s*=\s*"[^"]*\bstep-title\b[^"]*"/;
const HAS_ID_ATTR = /\bid\s*=/;

function isTocHeading(level: string, attrs: string): boolean {
  if (HAS_ID_ATTR.test(attrs)) return false;
  if (level === '2') return STEP_TITLE_ATTR.test(attrs);
  return true;
}

/** Ids are 1-based in document order among the listed headings. */
export function extractTopicToc(html: string): TopicTocItem[] {
  const items: TopicTocItem[] = [];
  const re = /<h([23])\b([^>]*)>([\s\S]*?)<\/h\1>/g;
  let match;
  while ((match = re.exec(html)) !== null) {
    if (!isTocHeading(match[1], match[2])) continue;
    const title = match[3].replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim();
    items.push({ id: `topic-section-${items.length + 1}`, title, level: Number(match[1]) as 2 | 3 });
  }
  return items;
}

/** Adds anchor ids (and sticky-header scroll offset) to the same headings
 *  extractTopicToc lists. Idempotent: headings with an id are untouched. */
export function injectTopicSectionIds(html: string): string {
  let index = 0;
  return html.replace(/<h([23])\b([^>]*)>/g, (full, level: string, attrs: string) => {
    if (!isTocHeading(level, attrs)) return full;
    index += 1;
    return `<h${level} id="topic-section-${index}" style="scroll-margin-top:5.5rem"${attrs}>`;
  });
}
