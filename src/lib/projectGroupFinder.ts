import { buildTopicSearchFields, normalizePastedFilename, normalizeArabic, normalizeTopicNumber, parseTopicNumberQuery, topicMatches } from '@/src/utils/searchUtils';

export type ProjectGroupLink = {
  anchor: string;
  title: string;
  number: string;
  lessons: readonly { number: string; title: string; slug: string; outputs?: readonly string[] }[];
};

export function projectLessonAnchor(groupAnchor: string, lessonSlug: string) {
  return `${groupAnchor}-lesson-${lessonSlug}`;
}

export function projectGroupIndex(groups: readonly ProjectGroupLink[]) {
  return groups.map(group => ({
    group,
    number: normalizeTopicNumber(group.number),
    numbers: new Set(group.lessons.map(lesson => normalizeTopicNumber(lesson.number))),
    fields: buildTopicSearchFields([group.title, ...group.lessons.map(lesson => lesson.title)]),
  }));
}

// These are the literal file kinds named by the course's authored output rows.
// Treat wildcard examples, directories and arbitrary paths as non-destinations.
const outputLeaf = /^(?:[a-z0-9_.-]+\.(?:md|mmd|puml|dbml|sql|ts|tsx|css|json|py|ya?ml)|dockerfile|\.env\.example|\.gitignore|\.dockerignore)$/i;
const outputPath = /(?:^|[^a-z0-9_./*?\\-])([a-z0-9_.-]+(?:\/[a-z0-9_.-]+)*)(?![a-z0-9_./*?\\-])/gi;

function isOutputFile(name: string) {
  const segments = name.split('/');
  return segments.every(segment => segment && segment !== '.' && segment !== '..') &&
    outputLeaf.test(segments[segments.length - 1]);
}

export function projectOutputName(query: string) {
  const name = normalizePastedFilename(query);
  return name && isOutputFile(name) ? name : null;
}

export function matchingProjectOutputLessons(query: string, group: ProjectGroupLink) {
  const name = projectOutputName(query);
  if (!name) return [];
  return group.lessons.flatMap(lesson => {
    const seen = new Set<string>();
    const hits: { lesson: typeof lesson; filename: string }[] = [];
    for (const row of lesson.outputs ?? []) {
      for (const match of row.matchAll(outputPath)) {
        const filename = match[1];
        const path = filename.toLowerCase();
        if (!isOutputFile(path) || seen.has(path)) continue;
        if (path === name || (!name.includes('/') && path.split('/').at(-1) === name)) {
          seen.add(path);
          hits.push({ lesson, filename });
        }
      }
    }
    return hits;
  });
}

export function findProjectGroups(query: string, index: ReturnType<typeof projectGroupIndex>) {
  const file = projectOutputName(query);
  if (file) return index.filter(({ group }) => matchingProjectOutputLessons(file, group).length > 0).map(({ group }) => group);
  const normalized = normalizeArabic(query);
  const exactLesson = parseTopicNumberQuery(normalized);
  const groupDigits = normalized.match(/^(?:مجموعه|group)(?:\s+رقم)?[\s:]*([0-9٠-٩۰-۹]+)$/)?.[1];
  const exactGroup = normalizeTopicNumber(groupDigits ?? normalized);

  return index.filter(({ number, numbers, fields }) => {
    if (exactLesson !== null) return numbers.has(exactLesson);
    if (exactGroup !== null) return number === exactGroup;
    return topicMatches(query, fields);
  }).map(({ group }) => group);
}
