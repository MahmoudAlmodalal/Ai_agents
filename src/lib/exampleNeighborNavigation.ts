import { authoredHeadingSections, supplementaryExampleEvidenceIds, type ReaderSection } from './readerPlace';

// Only actual, uniquely opted-in authored exercises participate. Reader-only
// simulations and explanatory headings without return slots are not guessed.
export function navigableExampleSections(html: string, sections: readonly ReaderSection[]) {
  const available = new Set(sections.map(([id]) => id));
  const actual = authoredHeadingSections(html).filter(([id]) => available.has(id));
  const optedIn = new Set(supplementaryExampleEvidenceIds(html, actual));
  return actual.filter(([id]) => optedIn.has(id));
}

function escape(value: string) {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

export function exampleNeighborNavigation(html: string, sections: readonly ReaderSection[], mode: 'reader' | 'archive') {
  const indexed = navigableExampleSections(html, sections);
  const result = new Map<string, string>();
  if (indexed.length < 2) return result;
  const action = mode === 'reader'
    ? 'flex min-h-[44px] min-w-0 items-center rounded-lg border border-[var(--border-color)] bg-[var(--bg-surface)] px-2 py-2 text-sm font-bold leading-6 text-[var(--primary)] underline underline-offset-4 [overflow-wrap:anywhere] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]'
    : 'example-neighbor-link';
  for (const [position, [id, name]] of indexed.entries()) {
    const link = ([target, label]: ReaderSection, direction: 'prev' | 'next') =>
      '<a data-example-direction="' + direction + '" href="#' + escape(target) + '" class="' + action + '">' +
      '<span>' + (direction === 'prev' ? 'المثال السابق: ' : 'المثال التالي: ') + '<bdi dir="auto">' + escape(label) + '</bdi></span></a>';
    const previous = indexed[position - 1];
    const next = indexed[position + 1];
    const nav = mode === 'reader'
      ? 'no-print mt-3 rounded-lg border border-[var(--border-color)] p-2'
      : 'archive-example-neighbors';
    const grid = mode === 'reader' ? 'grid gap-2 sm:grid-cols-2' : 'archive-adjacent';
    result.set(id, '<nav class="' + nav + '" data-example-neighbors="' + escape(id) + '" aria-label="التنقل بين الأمثلة من: ' + escape(name) + '">' +
      '<p>أمثلة مرتبطة بالترتيب داخل الدرس · <bdi dir="ltr">' + (position + 1) + ' / ' + indexed.length + '</bdi>. ترتيب اختياري، مش إنجازًا محفوظًا.</p>' +
      '<div class="' + grid + '">' + (previous ? link(previous, 'prev') : '') + (next ? link(next, 'next') : '') + '</div></nav>');
  }
  return result;
}
