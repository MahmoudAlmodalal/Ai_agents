import { buildTopicSearchFields, matchingMarkdownOutput, normalizePastedFilename, normalizeArabic, normalizeTopicNumber, parseTopicNumberQuery, topicMatches } from '@/src/utils/searchUtils';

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

// Exact authored Markdown outputs only. Keep every matching lesson when a
// file is authored in more than one group; an output is not a download.
export function projectOutputName(query: string) {
  const name = normalizePastedFilename(query);
  return name?.endsWith('.md') ? name : null;
}

export function matchingProjectOutputLessons(query: string, group: ProjectGroupLink) {
  const name = projectOutputName(query);
  if (!name) return [];
  return group.lessons.flatMap(lesson => {
    const filename = matchingMarkdownOutput(name, lesson.outputs ?? []);
    return filename ? [{ lesson, filename }] : [];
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
