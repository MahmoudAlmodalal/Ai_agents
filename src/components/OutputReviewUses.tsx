import { BidiText } from './BidiText';
import { outputReviewUses } from '@/src/lib/outputReviewUses';
import { READER_ANCHORS } from '@/src/lib/readerAnchors';
import type { TopicItem } from '@/src/types/topic';

export function OutputReviewUses({ source, topics }: { source: TopicItem; topics: TopicItem[] }) {
  const uses = outputReviewUses(source, topics);
  if (!uses.length) return null;
  return <details className="no-print mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3">
    <summary className="min-h-[44px] cursor-pointer rounded-md py-2 text-sm font-bold text-[var(--primary)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">وين تُذكر مخرجات الدرس لاحقًا؟ ({uses.length} مخرجات)</summary>
    <p className="mb-2 text-sm leading-6 text-[var(--text-muted)]">الدروس المدرجة تذكر اسم الملف صراحة في متطلباتها الاسترشادية. هاي روابط مراجعة مش ترتيب إجباري، ولا دليل إن الملف عندك موجود أو اعتمدته. فتح درس غير محفوظ يحتاج اتصالًا.</p>
    {uses.map(group => (
      <details key={group.path} className="mt-2 rounded-lg border border-[var(--border-color)] bg-[var(--bg-surface)] px-2">
        <summary className="min-h-[44px] cursor-pointer rounded-md py-2 text-sm font-bold leading-6 text-[var(--text-main)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">
          <span>مراجع <bdi dir="ltr" className="font-mono text-xs [overflow-wrap:anywhere]">{group.path}</bdi> ({group.lessons.length})</span>
        </summary>
        <ul aria-label={`الدروس التي تذكر ${group.path}`} className="mb-2 grid gap-1 sm:grid-cols-2">
          {group.lessons.map(lesson => <li key={lesson.slug} className="min-w-0">
            <a href={`/learn/${lesson.slug}#${READER_ANCHORS.prerequisites}`} className="flex min-h-[44px] min-w-0 items-start gap-2 rounded-md border border-[var(--border-color)] px-2 py-2 text-sm font-bold leading-6 text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">
              <bdi dir="ltr" className="shrink-0 font-mono">{lesson.number}</bdi><span className="min-w-0 [overflow-wrap:anywhere]"><BidiText text={lesson.title} /></span>
            </a>
          </li>)}
        </ul>
      </details>
    ))}
  </details>;
}
