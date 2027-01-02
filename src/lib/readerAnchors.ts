/** Stable destinations in the full lesson reader, not in a quick preview. */
export const READER_ANCHORS = {
  contents: 'reader-contents',
  steps: 'reader-steps',
  prerequisites: 'reader-prerequisites',
  outputs: 'reader-outputs',
  exampleIndex: 'reader-example-index',
  exampleIndexOpen: 'reader-example-index-open',
  localLabJump: 'reader-local-lab-jump',
  labEvidence: 'reader-lab-evidence',
  neighbors: 'reader-neighbors',
  nextNeighbor: 'reader-next-neighbor',
  projectNext: 'reader-project-next-title',
  glossary: 'reader-glossary-title',
  explanation: 'reader-explanation',
  saveTools: 'reader-save-tools',
  print: 'reader-print',
  diagram: 'reader-diagram',
  practice: 'reader-practice',
  videos: 'reader-video-resources',
  quiz: 'reader-quiz',
  rubric: 'reader-rubric',
  rubricPrint: 'reader-rubric-print',
  checklist: 'reader-checklist',
} as const;

export type ReaderActivityAnchor = typeof READER_ANCHORS['quiz' | 'rubric' | 'checklist'];

/** This separately rendered exercise has a stable reader destination. */
export const REACT_SEARCH_PRACTICE = ['react-search-practice', 'جرّب توصل ردود البحث بترتيب مختلف'] as const;
export const REACT_STATE_QUEUE_PRACTICE = ['react-state-queue-practice', 'جرّب تحديث الحالة مرتين في نفس الحدث'] as const;
export const REACT_NESTED_STATE_PRACTICE = ['react-nested-state-practice', 'جرّب أثر النسخ السطحي على اللقطة السابقة'] as const;
export const REACT_DERIVED_SELECTION_PRACTICE = ['react-derived-selection-practice', 'جرّب الاختيار مع تحديث بيانات القائمة'] as const;
export const REACT_SUBSCRIPTION_PRACTICE = ['react-subscription-practice', 'جرّب تنظيف الاشتراك داخل useEffect'] as const;
export const REACT_ROW_KEY_PRACTICE = ['react-row-key-practice', 'جرّب تبديل الصفوف مع مفتاح React مختلف'] as const;
export const FRONTEND_CATALOG_PRACTICE = ['frontend-catalog-practice', 'جرّب حالات تحميل الكتالوج وإعادة المحاولة'] as const;

/** Return target for an example's link, separate from its authored heading. */
export function readerExampleIndexEntryId(exampleId: string) {
  return `${READER_ANCHORS.exampleIndex}-link-${exampleId}`;
}

/** Exact return-link forms used by the reader index and authored evidence guides.
 * These are link IDs, not public heading destinations. A caller must also
 * check that the actual local link points to the existing public heading.
 */
export function readerExampleReturnLinkIds(exampleId: string) {
  return [
    readerExampleIndexEntryId(exampleId),
    `integration-decision-link-${exampleId}`,
    `test-evidence-choice-link-${exampleId}`,
    `qa-evidence-choice-link-${exampleId}`,
  ];
}

/** Resolve a navigated public section or an exact index/guide row.
 * The caller supplies its own eligible section list (share vs reading place).
 * The URL is a suggestion only; no storage or navigation is performed here.
 */
export function readerSectionFragmentTarget(
  fragment: string,
  sections: readonly (readonly [string, string])[],
  root: Pick<Document, 'getElementById'>,
): string | null {
  const entry = root.getElementById(fragment);
  if (!entry) return null;
  if (sections.some(([id]) => id === fragment)) return fragment;
  if (entry.tagName !== 'A') return null;
  const section = sections.find(([id]) =>
    readerExampleReturnLinkIds(id).includes(fragment) &&
    entry.getAttribute('href') === '#' + id &&
    root.getElementById(id)
  );
  return section?.[0] ?? null;
}
