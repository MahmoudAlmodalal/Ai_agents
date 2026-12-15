import { DIAGRAM_PERSPECTIVES, type DiagramSources } from '@/src/utils/diagramPerspectives';

/** A static reader path for a browser where scripts are turned off. */
export function LessonDiagramWithoutScripts({ slug, sources }: { slug: string; sources: DiagramSources }) {
  return (
    <noscript>
      <style>{'[data-lesson-mermaid-interactive] { display: none; }'}</style>
      <section aria-label="مصادر المخطط دون JavaScript" className="min-w-0 space-y-2 text-sm">
        <p className="leading-7 text-[var(--text-muted)]">
          المعاينة وتنزيل صورة SVG يحتاجان JavaScript. هنا بتقدر تقرأ أو تنزّل كود كل منظور بصيغة Mermaid.
        </p>
        {DIAGRAM_PERSPECTIVES.map(({ id, label }) => (
          <details key={id} className="min-w-0 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)]">
            <summary className="min-h-[44px] cursor-pointer rounded-xl px-3 py-3 font-bold focus-visible:outline-2 focus-visible:outline-[var(--focus-ring)]">
              كود {label}
            </summary>
            <div className="space-y-2 px-3 pb-3">
              <label htmlFor={`static-mermaid-${id}`} className="block text-xs font-bold">مصدر {label}</label>
              <textarea id={`static-mermaid-${id}`} className="w-full min-w-0 rounded-lg border border-[var(--border-color)] bg-[var(--bg-body)] p-2 text-left font-mono text-xs whitespace-pre-wrap [overflow-wrap:anywhere]"
                dir="ltr" rows={5} wrap="soft" value={sources[id]} readOnly />
              <a href={`data:text/plain;charset=utf-8,${encodeURIComponent(sources[id])}`}
                download={`${slug}-${id}.mmd`}
                className="inline-flex min-h-[44px] items-center rounded-lg text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-[var(--focus-ring)]">
                تنزيل مصدر {label}
              </a>
            </div>
          </details>
        ))}
      </section>
    </noscript>
  );
}
