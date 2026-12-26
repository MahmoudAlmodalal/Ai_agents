import { authoredHeadingSections, supplementaryExampleEvidenceIds, type ReaderSection } from './readerPlace';

export type ExampleFileKind = 'core-files' | 'core-packs' | 'diagram-files' | 'supplemental-examples';
export type ExampleIndexHintKind = ExampleFileKind | 'copy' | 'rubric';
export const EXAMPLE_INDEX_HINT_LABELS: Record<ExampleIndexHintKind, string> = {
  'core-files': 'ملف مختبر أساسي',
  'core-packs': 'حزمة مصادر المختبر',
  'diagram-files': 'مصدر مخطط نصي',
  'supplemental-examples': 'ملف مثال إضافي',
  copy: 'مقطع للنسخ من الشرح',
  rubric: 'ورقة دليل مشروع فارغة',
};
export const exampleIndexHintId = (id: string, mode: 'reader' | 'archive') => mode + '-example-hint-' + id;

/** File kinds must come from the exact rendered / packaged controls. A code
 * block by itself is only a copyable snippet, never proof that it runs. */
export function exampleIndexHints(
  html: string,
  sections: readonly ReaderSection[],
  files: readonly { anchor: string; kind: ExampleFileKind }[],
  rubricAnchors: ReadonlySet<string>,
) {
  const actual = authoredHeadingSections(html);
  const actualIds = new Set(actual.map(([id]) => id));
  const optedIn = new Set(supplementaryExampleEvidenceIds(html, actual));
  const result = new Map<string, ExampleIndexHintKind[]>();
  for (const [id] of sections) {
    if (!actualIds.has(id)) continue;
    const kinds: ExampleIndexHintKind[] = [...new Set(files.filter(file => file.anchor === id).map(file => file.kind))];
    // Only claim text within an opt-in example with one unambiguous heading
    // and return slot. Skip code belonging to the next indexed heading.
    if (!kinds.length && optedIn.has(id)) {
      const position = html.search(new RegExp(`<h[34]\\b[^>]*\\sid=(["'])${id}\\1`, 'i'));
      const end = html.indexOf('<!-- reader-example-return:' + id + ' -->');
      const body = position >= 0 && position < end ? html.slice(position, end) : '';
      if (!/<h[34]\b[^>]*\sid=["'][a-z][a-z0-9_-]*["']/i.test(body.slice(body.indexOf('>') + 1))
        && [...body.matchAll(/<pre\b[^>]*>\s*<code\b[^>]*>([\s\S]*?)<\/code>\s*<\/pre>/gi)].some(match => match[1].trim())) kinds.push('copy');
    }
    if (rubricAnchors.has(id) && optedIn.has(id)) kinds.push('rubric');
    if (kinds.length) result.set(id, kinds);
  }
  return result;
}
