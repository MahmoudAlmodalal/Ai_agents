import { normalizeTechnicalSearch, normalizeTopicNumber, parseProductionLectureNumber, parseTopicNumberQuery } from '@/src/utils/searchUtils';
import { PRODUCTION_LESSONS, productionLessonPath } from '@/src/data/productionTrack';

export type RecoveryTopic = { slug: string; title: string; number: string };

function productionNumberFromPastedPath(input: string) {
  const segment = input.trim().match(/^(?:https?:\/\/[^/\s?#\\]+)?\/learn\/production\/((?:[0-9٠-٩۰-۹]|%[0-9a-f]{2})+)\/?(?:[?#][^\s]*)?$/i)?.[1];
  if (!segment) return null;
  try {
    // Decode only the numeric segment, never the host, path separators, query or fragment.
    return normalizeTopicNumber(decodeURIComponent(segment));
  } catch {
    return null;
  }
}

// A lecture is a separate series. Bare numbers and "درس"/"موضوع" must
// continue to search the core catalog without guessing the learner's intent.
export function matchProductionRecoveryLecture(input: string) {
  // Pasted links are lookup text only. Never visit the pasted host or carry over its query/fragment.
  const number = productionNumberFromPastedPath(input) ?? parseProductionLectureNumber(input);
  const lecture = PRODUCTION_LESSONS.find(item => String(item.number) === number);
  return lecture ? { number: lecture.number, title: lecture.title, href: productionLessonPath(lecture.number) } : null;
}


export function matchRecoveryTopics(input: string, topics: readonly RecoveryTopic[]): RecoveryTopic[] {
  const trimmed = input.trim();
  const explicitNumber = parseTopicNumberQuery(trimmed);
  if (explicitNumber !== null) {
    return topics.filter(topic => normalizeTopicNumber(topic.number) === explicitNumber);
  }
  // Treat a copied lesson URL as text; never load it or use it as a link.
  const pastedPath = trimmed.match(/^(?:https?:\/\/[^/\s]+)?\/learn\/([a-z0-9-]+)\/?(?:[?#][^\s]*)?$/i);
  const searchable = pastedPath?.[1] ?? trimmed;
  const normalized = normalizeTechnicalSearch(searchable);
  if (!normalized) return [];
  const words = normalized.split(' ');
  return topics
    .flatMap((topic) => {
      const title = normalizeTechnicalSearch(topic.title);
      const slug = normalizeTechnicalSearch(topic.slug);
      const number = normalizeTopicNumber(topic.number);
      const sameNumber = (word: string) => number !== null && normalizeTopicNumber(word) === number;
      if (!words.every((word) => title.includes(word) || slug.includes(word) || sameNumber(word))) return [];
      const priority = normalized === title || normalized === slug || sameNumber(normalized)
        ? 0 : title.startsWith(normalized) || slug.startsWith(normalized) ? 1 : 2;
      return [{ topic, priority }];
    })
    .sort((left, right) => left.priority - right.priority)
    .map(({ topic }) => topic);
}
