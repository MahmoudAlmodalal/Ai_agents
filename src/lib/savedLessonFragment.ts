export function savedLessonFragment(slug: string) {
  return `saved-lesson-${slug}`;
}

export function readSavedLessonFragment(hash: string) {
  return /^#saved-lesson-([a-z0-9]+(?:-[a-z0-9]+)*)$/.exec(hash)?.[1] ?? null;
}
