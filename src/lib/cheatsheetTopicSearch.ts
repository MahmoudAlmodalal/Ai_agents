import { buildTopicSearchFields, normalizeTopicNumber, parseTopicNumberQuery, topicMatches } from '@/src/utils/searchUtils';

export type CheatsheetTopicSearchEntry = {
  slug: string;
  number: string;
  title: string;
  outputs: readonly string[];
  promptTitles?: readonly string[];
  draftTerms?: readonly string[];
};

export function buildCheatsheetTopicIndex(entries: readonly CheatsheetTopicSearchEntry[]) {
  return entries.map(({ slug, number, title, outputs, promptTitles = [], draftTerms = [] }) => ({
    slug,
    number: normalizeTopicNumber(number),
    fields: buildTopicSearchFields([title, slug, ...outputs, ...promptTitles, ...draftTerms]),
  }));
}

export function findCheatsheetTopics(query: string, index: ReturnType<typeof buildCheatsheetTopicIndex>) {
  const trimmed = query.trim();
  const number = parseTopicNumberQuery(trimmed) ?? normalizeTopicNumber(trimmed);
  return index.filter((entry) => number !== null ? entry.number === number : topicMatches(trimmed, entry.fields))
    .map(({ slug }) => slug);
}
