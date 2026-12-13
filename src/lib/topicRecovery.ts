import { normalizeTechnicalSearch, normalizeTopicNumber, parseTopicNumberQuery } from '@/src/utils/searchUtils';

export type RecoveryTopic = { slug: string; title: string; number: string };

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
