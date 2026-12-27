import { BidiText } from './BidiText';
import { prerequisiteDocumentReferences, type PrerequisiteDocumentTopic } from '@/src/lib/prerequisiteDocuments';
import { prerequisiteReferences } from '@/src/lib/prerequisiteReferences';
import { READER_ANCHORS } from '@/src/lib/readerAnchors';

export function PrerequisiteLinks({ prerequisites, allTopics, current }: {
  prerequisites: readonly string[];
  allTopics: readonly PrerequisiteDocumentTopic[];
  current: string;
}) {
  const rows = prerequisites.map(text => ({
    text,
    refs: prerequisiteReferences(text, allTopics, current).filter(ref => ref.topic),
    documents: prerequisiteDocumentReferences(text, allTopics, current).filter(ref => ref.topic),
  }));
  return <section aria-labelledby={READER_ANCHORS.prerequisites} className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-4 sm:p-5">
    <h2 id={READER_ANCHORS.prerequisites} tabIndex={-1} className="scroll-mt-24 text-base font-bold text-[var(--text-main)] mb-1 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--focus-ring)]">المتطلبات السابقة (إرشادات استرشادية)</h2>
    <p className="text-xs text-emerald-800 dark:text-emerald-300 font-medium mb-3">إرشاد تعليمي: هذه المتطلبات للتوجيه والاسترشاد فقط؛ جميع المواضيع متاحة ويمكنك دراسة أي موضوع مباشرة دون اشتراط إكمال ما قبله.</p>
    {rows.some(row => row.refs.length > 0) && <p className="no-print mb-3 text-sm leading-6 text-[var(--text-muted)]">روابط المراجعة تتبع أرقام المواضيع المذكورة بالنص. إذا ذكر بدائل، اختَر المناسب لمشروعك؛ مش مطلوب تنفّذ كل الروابط. فتح درس غير محفوظ يحتاج اتصالًا.</p>}
    {rows.some(row => row.documents.length > 0) && <p className="no-print mb-3 text-sm leading-6 text-[var(--text-muted)]">إذا ورد اسم وثيقة بدون رقم موضوع، رابط «راجع مخرج» يفتح قسم المخرجات في درسها. هذا شرح لطريقة تجهيز ملف مشروعك، مش تنزيل الملف نفسه أو إثبات أنه موجود أو معتمد.</p>}
    <ul className="space-y-3 text-sm leading-7 text-[var(--text-muted)]">
      {rows.map(({ text, refs, documents }, index) => {
        const links = <ul className="no-print mt-1 grid gap-1 sm:grid-cols-2" aria-label={`مراجع البند ${index + 1}`}>
          {refs.map(ref => <li key={ref.number} className="min-w-0"><a href={`/learn/${ref.topic!.slug}`}
            className="flex min-h-[44px] items-start gap-2 rounded-lg border border-[var(--border-color)] bg-[var(--bg-surface)] px-2 py-2 font-bold leading-6 text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">
            <bdi dir="ltr" className="shrink-0 font-mono">{ref.number}</bdi><span className="min-w-0 [overflow-wrap:anywhere]"><BidiText text={ref.topic!.title} /></span>
          </a></li>)}
        </ul>;
        return <li key={index} className="border-b border-[var(--border-color)] pb-2 last:border-b-0 last:pb-0">
          <p><span className="font-bold text-[var(--text-main)]">{index + 1}. </span><BidiText text={text} /></p>
          {refs.length > 4 ? <details className="no-print mt-1"><summary className="min-h-[44px] cursor-pointer rounded-md py-2 font-bold text-[var(--primary)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">افتح مراجع البند {index + 1} ({refs.length} موضوعًا)</summary>{links}</details> : refs.length > 0 ? links : null}
          {documents.length > 0 && <ul className="no-print mt-1 grid gap-1 sm:grid-cols-2" aria-label={`وثائق البند ${index + 1}`}>
            {documents.map(ref => <li key={ref.path} className="min-w-0"><a href={`/learn/${ref.topic!.slug}#${READER_ANCHORS.outputs}`}
              className="flex min-h-[44px] min-w-0 flex-col justify-center rounded-lg border border-[var(--border-color)] bg-[var(--bg-surface)] px-2 py-2 font-bold leading-6 text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">
              <span>راجع مخرج موضوع <bdi dir="ltr">{ref.number}</bdi></span>
              <bdi dir="ltr" className="max-w-full font-mono text-xs [overflow-wrap:anywhere]">{ref.path}</bdi>
            </a></li>)}
          </ul>}
        </li>;
      })}
    </ul>
  </section>;
}
