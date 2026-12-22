export const resultCardLinkClass = 'inline-flex min-h-[44px] items-center rounded-md px-2 text-sm font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]';
export const resultCardFocusClass = 'scroll-mt-32 rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]';
export const resultCardIndexEntryId = (cardId: string) => 'tools-result-index-entry-' + cardId;

export function ResultCardIndex({ id, title, label, note, items }: {
  id: string;
  title: string;
  label: string;
  note: string;
  items: ReadonlyArray<{ id: string; name: string }>;
}) {
  if (items.length === 0) return null;

  return <details className="my-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] px-3">
    <summary id={id} className={`min-h-[44px] cursor-pointer py-2 font-bold ${resultCardFocusClass}`}>{title}</summary>
    <nav aria-label={label} className="pb-2">
      <p className="text-xs leading-6 text-[var(--text-muted)]">{note}</p>
      <ul className="mt-1 flex flex-wrap gap-x-2">
        {items.map(item => <li key={item.id} className="min-w-0">
          <a id={resultCardIndexEntryId(item.id)} href={`#${item.id}`} className={`${resultCardLinkClass} scroll-mt-32`}><bdi dir="auto">{item.name}</bdi></a>
        </li>)}
      </ul>
    </nav>
  </details>;
}
