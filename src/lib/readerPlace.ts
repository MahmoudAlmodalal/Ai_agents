import type { TopicItem } from '@/src/types/topic';
import { LOCAL_LABS, LOCAL_LAB_LOG, LOCAL_LAB_LOG_FILENAME, localLabDirectoryLinkId } from '@/src/data/localLabs';
import { stripHtml } from '@/src/utils/searchUtils';
import { FRONTEND_CATALOG_PRACTICE, REACT_ROW_KEY_PRACTICE, REACT_SEARCH_PRACTICE, READER_ANCHORS, readerExampleIndexEntryId } from '@/src/lib/readerAnchors';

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
  const practices = topic.slug === 'react-components-state' ? [REACT_SEARCH_PRACTICE, REACT_ROW_KEY_PRACTICE]
    : topic.slug === 'frontend-incremental-implementation' ? [FRONTEND_CATALOG_PRACTICE] : [];
  if (practices.length) {
    const ids = new Set(Array.from(topic.htmlContent.matchAll(/\sid=(["'])([a-z][a-z0-9_-]*)\1/gi), match => match[2]));
    for (const practice of practices) {
      if (!ids.has(practice[0])) sections.push(practice);
    }
  }
  return sections;
}

/** Make only actual indexed headings native, focusable fragment targets. */
export function focusReaderHeadings(html: string, sections: readonly ReaderSection[]) {
  const targets = new Set(sections.map(([id]) => id));
  if (targets.size === 0) return html;
  return html.replace(/<h[34]\b[^>]*\sid=(["'])([a-z][a-z0-9_-]*)\1[^>]*>/gi, (tag, _quote: string, id: string) =>
    targets.has(id) && !/\stabindex\s*=/i.test(tag) ? tag.slice(0, -1) + ' tabindex="-1">' : tag);
}

/** Wire authored headings and opt-in return slots to the full reader index before hydration. */
export function withReaderHeadingTargets(html: string, sections: readonly ReaderSection[], topicSlug?: string) {
  const targets = new Set(sections.map(([id]) => id));
  if (targets.size === 0) return html;
  const headings = focusReaderHeadings(html, sections);
  // Preview uses the original HTML: comments stay invisible when the index isn't present.
  return headings.replace(/<!-- reader-example-return:([a-z][a-z0-9_-]*) -->/g, (slot, id: string) => {
    if (!targets.has(id)) return slot;
    const action = 'inline-flex min-h-[44px] items-center rounded-md px-2 py-2 text-sm font-bold leading-6 text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]';
    const returnLink = '<a href="#' + readerExampleIndexEntryId(id) +
      '" class="' + action + '">ارجع لنفس المثال في فهرس الدرس</a>';
    const lab = LOCAL_LABS.find(item => item.slug === topicSlug && item.anchor === id);
    const text = (value: string) => value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const labLinks = lab ? '<div class="mt-2 rounded-lg border border-[var(--border-color)] p-2">' +
      '<p class="text-sm leading-6 text-[var(--text-muted)]">بعد التنفيذ سجّل مخرجاتك الفعلية في قالب فارغ مستقل عن تقرير مشروعك الحقيقي.</p>' +
      '<a class="' + action + '" href="data:text/plain;charset=utf-8,' + encodeURIComponent(LOCAL_LAB_LOG) +
      '" download="' + LOCAL_LAB_LOG_FILENAME + '">نزّل سجل المختبر الفارغ</a>' +
      '<a class="' + action + '" href="/learn#' + localLabDirectoryLinkId(lab.slug) + '">ارجع لنفس المختبر في الفهرس عند الاتصال</a>' +
      '<a class="' + action + '" href="#' + READER_ANCHORS.localLabJump + '">ارجع لاختصار المختبر أعلى الدرس</a>' +
      '<div class="mt-2 border-t border-[var(--border-color)] pt-2"><p class="text-sm font-bold">خطوتك في مشروعك بعد التدريب</p>' +
      '<p class="mt-1 text-sm leading-7">' + text(lab.projectNext) + '</p>' +
      '<p class="mt-1 text-xs leading-6 text-[var(--text-muted)]">مخرج الدرس المرتبط: <bdi dir="auto"><code class="[overflow-wrap:anywhere]">' + text(lab.projectOutput) + '</code></bdi>. هذا مخرج بتجهّزه أنت؛ التجربة بالمختبر ليست دليل إنك نفّذته. إذا الفحص لم يُنفّذ، اكتبها كما هي.</p>' +
      '<a class="' + action + '" href="#' + READER_ANCHORS.outputs + '">شوف مخرجات الدرس المرتبطة بالمختبر</a></div></div>' : '';
    return '<div class="no-print mt-2">' + returnLink + labLinks + '</div>';
  });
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
