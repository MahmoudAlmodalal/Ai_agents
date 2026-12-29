export function savedLessonFragment(slug: string) {
  return `saved-lesson-${slug}`;
}

export function readSavedLessonFragment(hash: string) {
  return /^#saved-lesson-([a-z0-9]+(?:-[a-z0-9]+)*)$/.exec(hash)?.[1] ?? null;
}


// A public example pointer only primes local search. It contains no typed
// phrase, saved state, or arbitrary destination and never verifies a copy.
export function savedExampleFragment(slug: string, anchor: string) {
  return `saved-example/${slug}/${anchor}`;
}

export function readSavedExampleFragment(hash: string) {
  const match = /^#saved-example\/([a-z0-9]+(?:-[a-z0-9]+)*)\/([a-z][a-z0-9_-]*)$/.exec(hash);
  return match && !match[2].startsWith('reader-') ? {slug:match[1],anchor:match[2]} : null;
}

export function savedExampleFragmentFromReaderHref(href: string) {
  const match = /^\/learn\/([a-z0-9]+(?:-[a-z0-9]+)*)#([a-z][a-z0-9_-]*)$/.exec(href);
  return match && !match[2].startsWith('reader-') ? savedExampleFragment(match[1],match[2]) : null;
}

// A filename pointer accepts only native public training-file names. The
// receiving page must find the literal name in its own current catalog before
// seeding search; neither the fragment nor that catalog verifies cached bytes.
const savedFileNamePattern = /^[a-z0-9_-]+\.(?:py|mjs|cjs|html|sh|zip|mmd|puml)$/;
export function savedFileFragment(filename: string) {
  return savedFileNamePattern.test(filename) ? `saved-file/${filename}` : null;
}
export function readSavedPublicLookupQuery(hash: string, catalog: readonly {filename:string}[]) {
  const example = readSavedExampleFragment(hash);
  if (example) return `/learn/${example.slug}#${example.anchor}`;
  const match = /^#saved-file\/(.+)$/.exec(hash);
  return match && savedFileNamePattern.test(match[1]) && catalog.some(file=>file.filename===match[1])
    ? match[1] : null;
}
