import type { TopicItem } from '@/src/types/topic';
import { stripHtml } from '@/src/utils/searchUtils';
import { FRONTEND_CATALOG_PRACTICE, REACT_DERIVED_SELECTION_PRACTICE, REACT_SUBSCRIPTION_PRACTICE, REACT_NESTED_STATE_PRACTICE, REACT_ROW_KEY_PRACTICE, REACT_STATE_QUEUE_PRACTICE, REACT_SEARCH_PRACTICE, READER_ANCHORS } from '@/src/lib/readerAnchors';

export type ReaderSection = readonly [id: string, label: string];

export function readerSectionsForTopic(
  topic: Pick<TopicItem, 'steps' | 'diagramCount' | 'checklist'>,
  hasLearningActivities: boolean,
): ReaderSection[] {
  const sections: ReaderSection[] = [];
  if (topic.steps?.length) sections.push(['reader-steps', 'خطوات التطبيق']);
  if (topic.diagramCount > 0) sections.push([READER_ANCHORS.diagram, 'المخطط التفاعلي']);
  sections.push(['reader-explanation', 'الشرح الكامل']);
  if (hasLearningActivities) {
    sections.push([READER_ANCHORS.quiz, 'فحص المفاهيم'], [READER_ANCHORS.rubric, 'تقييم التمرين']);
  }
  if (topic.checklist.length > 0) sections.push([READER_ANCHORS.checklist, 'قائمة التحقق']);
  return sections;
}

/** The actual stable, unique headings in authored HTML, excluding reader-only UI. */
export function authoredHeadingSections(html: string): ReaderSection[] {
  const sections: ReaderSection[] = [];
  const idCounts = new Map<string, number>();
  for (const match of html.matchAll(/\sid=(["'])([a-z][a-z0-9_-]*)\1/gi)) {
    const id = match[2];
    idCounts.set(id, (idCounts.get(id) ?? 0) + 1);
  }
  // Never generate destinations from offsets or titles that can drift.
  for (const match of html.matchAll(/<h([34])\b[^>]*\sid=(["'])([a-z][a-z0-9_-]*)\2[^>]*>([\s\S]*?)<\/h\1\s*>/gi)) {
    const [, , , id, content] = match;
    const label = stripHtml(content);
    if (label && idCounts.get(id) === 1 && !id.startsWith('reader-')) sections.push([id, label]);
  }
  return sections;
}

export function readerPlacesForTopic(topic: TopicItem, hasLearningActivities: boolean): ReaderSection[] {
  const sections = [...readerSectionsForTopic(topic, hasLearningActivities), ...authoredHeadingSections(topic.htmlContent)];
  const practices = topic.slug === 'react-components-state' ? [REACT_SEARCH_PRACTICE, REACT_ROW_KEY_PRACTICE, REACT_STATE_QUEUE_PRACTICE, REACT_NESTED_STATE_PRACTICE, REACT_DERIVED_SELECTION_PRACTICE, REACT_SUBSCRIPTION_PRACTICE]
    : topic.slug === 'frontend-incremental-implementation' ? [FRONTEND_CATALOG_PRACTICE] : [];
  if (practices.length) {
    const ids = new Set(Array.from(topic.htmlContent.matchAll(/\sid=(["'])([a-z][a-z0-9_-]*)\1/gi), match => match[2]));
    for (const practice of practices) {
      if (!ids.has(practice[0])) sections.push(practice);
    }
  }
  return sections;
}

/** Supplemental examples have an authored return slot and an actual indexed heading.
 * The designated core lab has a separate evidence workflow; do not duplicate it.
 */
export function supplementaryExampleEvidenceIds(html: string, sections: readonly ReaderSection[], coreLabAnchor?: string): string[] {
  const counts = new Map<string, number>();
  for (const match of html.matchAll(/<!-- reader-example-return:([a-z][a-z0-9_-]*) -->/g)) {
    counts.set(match[1], (counts.get(match[1]) ?? 0) + 1);
  }
  return sections.map(([id]) => id).filter(id => id !== coreLabAnchor && counts.get(id) === 1);
}

/** Make only actual indexed headings native, focusable fragment targets. */
export function focusReaderHeadings(html: string, sections: readonly ReaderSection[]) {
  const targets = new Set(sections.map(([id]) => id));
  if (targets.size === 0) return html;
  return html.replace(/<h[34]\b[^>]*\sid=(["'])([a-z][a-z0-9_-]*)\1[^>]*>/gi, (tag, _quote: string, id: string) =>
    targets.has(id) && !/\stabindex\s*=/i.test(tag) ? tag.slice(0, -1) + ' tabindex="-1">' : tag);
}

export function readerPlaceKey(slug: string) {
  return `ai-agents-reader-place-v1:${slug}`;
}

export type ReaderPlace =
  | { state: 'empty' | 'stale' | 'newer' | 'invalid' | 'unavailable' }
  | { state: 'saved'; anchor: string };

export function readReaderPlace(
  storage: Pick<Storage, 'getItem'>,
  slug: string,
  contentVersion: number,
  sections: readonly ReaderSection[],
): ReaderPlace {
  let raw: string | null;
  try {
    raw = storage.getItem(readerPlaceKey(slug));
  } catch {
    return { state: 'unavailable' };
  }
  if (raw === null) return { state: 'empty' };
  try {
    const value: unknown = JSON.parse(raw);
    if (!value || typeof value !== 'object') return { state: 'invalid' };
    const { anchor, version } = value as Record<string, unknown>;
    if (typeof anchor !== 'string' || typeof version !== 'number' || !Number.isSafeInteger(version) || version < 1) {
      return { state: 'invalid' };
    }
    if (version > contentVersion) return { state: 'newer' };
    if (version < contentVersion || !sections.some(([id]) => id === anchor)) return { state: 'stale' };
    return { state: 'saved', anchor };
  } catch {
    return { state: 'invalid' };
  }
}
