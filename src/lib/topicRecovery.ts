import { matchDiagramDownloadFilename, matchSupplementalExampleFilename, matchLabDownloadFilename, normalizeTechnicalSearch, normalizeTopicNumber, parseProductionLectureNumber, parseLocalLabNumberQuery, parseTopicNumberQuery } from '@/src/utils/searchUtils';
import { matchingProjectOutputPaths, projectOutputName } from './projectOutputFiles';

export type RecoveryTopic = { slug: string; title: string; number: string; outputs?: readonly string[]; rubricWorksheetFilename?: string; rubricPrintFilename?: string; localLabAnchor?: string; diagramSourceAnchor?: string; labDownloadFilename?: string; diagramDownloadFiles?: readonly { filename: string; anchor: string }[]; supplementalExampleDownloadFiles?: readonly { filename: string; anchor: string }[] };
export type RecoveryPrompt = Pick<RecoveryTopic, 'slug' | 'title'>;
export type RecoveryLecture = { number: string; title: string; href: string };

/** Exact authored output names are distinct from downloadable training files.
 * Return all matching lessons, not a guessed "best" one, and preserve the
 * original authored paths. An unknown explicit supported name yields []. */
export function matchRecoveryOutputFile(input: string, topics: readonly RecoveryTopic[]) {
  const name = projectOutputName(input);
  if (!name) return null;
  return topics.flatMap(topic => {
    const filenames = matchingProjectOutputPaths(name, topic.outputs ?? []);
    return filenames.length ? [{ topic, filenames, href: '/learn/' + topic.slug + '#reader-outputs' }] : [];
  });
}


/** Exact filename or explicit lab-number wording, with a trusted indexed anchor from SSR. */
export function matchLocalLabRecovery(input: string, topics: readonly RecoveryTopic[]): { number: string; topic: RecoveryTopic | null; href: string | null; kind?: 'diagram-source' | 'lab-file' | 'diagram-file' | 'supplemental-example-file'; filename?: string } | null {
  const filenameTopic = matchLabDownloadFilename(input, topics);
  if (filenameTopic) return { number: filenameTopic.number, topic: filenameTopic, href: `/learn/${filenameTopic.slug}#${filenameTopic.localLabAnchor}`, kind: 'lab-file' as const };
  const diagram = matchDiagramDownloadFilename(input, topics);
  if (diagram) return { number: diagram.topic.number, topic: diagram.topic, href: `/learn/${diagram.topic.slug}#${diagram.file.anchor}`, kind: 'diagram-file', filename: diagram.file.filename };
  const supplemental = matchSupplementalExampleFilename(input, topics);
  if (supplemental) return { number: supplemental.topic.number, topic: supplemental.topic, href: `/learn/${supplemental.topic.slug}#${supplemental.file.anchor}`, kind: 'supplemental-example-file', filename: supplemental.file.filename };
  const number = parseLocalLabNumberQuery(input);
  if (number === null) return null;
  const matches = topics.filter(topic => normalizeTopicNumber(topic.number) === number);
  const topic = matches.length === 1 ? matches[0] : null;
  const anchor = topic?.localLabAnchor ?? topic?.diagramSourceAnchor;
  const href = topic && anchor && /^[a-z][a-z0-9_-]*$/.test(anchor) ? `/learn/${topic.slug}#${anchor}` : null;
  const diagramSource = Boolean(href && !topic?.localLabAnchor && topic?.diagramSourceAnchor);
  return { number, topic, href, ...(diagramSource ? { kind: 'diagram-source' as const } : {}) };
}


export function matchPromptRecovery(input: string, prompts: readonly RecoveryPrompt[]) {
  const segment = input.trim().match(/^(?:https?:\/\/[^/\s?#\\]+)?\/prompts\/([a-z0-9%-]+)\/?(?:[?#][^\s]*)?$/i)?.[1];
  if (!segment) return null;
  try {
    // Only the single slug segment is read. The input is never used as a destination.
    const slug = decodeURIComponent(segment).toLowerCase();
    const prompt = /^[a-z0-9-]+$/.test(slug) ? prompts.find(item => item.slug === slug) : undefined;
    return { prompt: prompt ?? null };
  } catch {
    return { prompt: null };
  }
}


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
export function matchProductionRecoveryLecture(input: string, lectures: readonly RecoveryLecture[]) {
  // Pasted links are lookup text only. Never visit the pasted host or carry over its query/fragment.
  const number = productionNumberFromPastedPath(input) ?? parseProductionLectureNumber(input);
  if (number === null) return null;
  const lecture = lectures.find(item => item.number === number);
  return { lecture: lecture ?? null };
}


export type RecoveryAliases = Readonly<Record<string, string>>;

function pastedLessonPath(input: string) {
  return input.trim().match(/^(?:https?:\/\/[^/\s?#\\]+)?(\/learn\/[a-z0-9-]+)\/?(?:[?#][^\s]*)?$/i)?.[1]?.toLowerCase();
}

export type RecoveryGroups = Readonly<Record<string, { title: string; choices: readonly string[] }>>;

export function matchLegacyLessonGroup(input: string, groups: RecoveryGroups, topics: readonly RecoveryTopic[]) {
  const key = pastedLessonPath(input);
  if (!key || !Object.hasOwn(groups, key)) return null;
  const group = groups[key];
  const matches = [...new Set(group.choices)].flatMap(slug => topics.filter(topic => topic.slug === slug));
  // Do not turn a group into a single guessed choice if some lessons no longer exist.
  return matches.length > 1 ? { title: group.title, matches } : null;
}

export function matchLegacyLessonRecovery(input: string, aliases: RecoveryAliases, topics: readonly RecoveryTopic[]) {
  const key = pastedLessonPath(input);
  if (!key || !Object.hasOwn(aliases, key)) return null;
  // Alias values come from the course, not the pasted URL. A composite redirect
  // whose destination is not an individual lesson does not resolve here.
  const slug = aliases[key];
  return topics.find(topic => topic.slug === slug) ?? null;
}

export function matchRecoveryTopics(input: string, topics: readonly RecoveryTopic[]): RecoveryTopic[] {
  const trimmed = input.trim();
  if (parseLocalLabNumberQuery(trimmed) !== null) return []; // separate explicit lab lookup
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

/** Suggest only a known public destination for a failed address, not a fuzzy match. */
export function matchCurrentRecoveryPath(
  pathname: string,
  topics: readonly RecoveryTopic[],
  prompts: readonly RecoveryPrompt[],
  aliases: RecoveryAliases,
  lectures: readonly RecoveryLecture[],
) {
  const lecture = matchProductionRecoveryLecture(pathname, lectures)?.lecture;
  if (lecture) return { href: lecture.href, title: lecture.title, kind: 'محاضرة إنتاج' };
  const prompt = matchPromptRecovery(pathname, prompts)?.prompt;
  if (prompt) return { href: `/prompts/${prompt.slug}`, title: prompt.title, kind: 'برومبت' };
  const path = pastedLessonPath(pathname);
  if (!path) return null;
  const topic = matchLegacyLessonRecovery(pathname, aliases, topics) ??
    topics.find(item => `/learn/${item.slug}` === path);
  return topic ? { href: `/learn/${topic.slug}`, title: topic.title, kind: 'موضوع أساسي' } : null;
}
