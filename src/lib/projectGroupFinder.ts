import { buildTopicSearchFields, normalizeArabic, normalizeTopicNumber, parseTopicNumberQuery, topicMatches } from '@/src/utils/searchUtils';
import { matchingProjectOutputPaths, projectOutputName } from './projectOutputFiles';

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

export { projectOutputName } from './projectOutputFiles';

export function matchingProjectOutputLessons(query: string, group: ProjectGroupLink) {
  return group.lessons.flatMap(lesson => matchingProjectOutputPaths(query, lesson.outputs ?? [])
    .map(filename => ({ lesson, filename })));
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
