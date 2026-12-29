import Link from 'next/link';
import type { HISTORICAL_TOPICS } from '@/src/lib/topicRegistry';

const recoveryLinkClass = 'inline-flex min-h-[44px] min-w-[44px] max-w-full items-center rounded-lg border border-[var(--border-color)] px-3 py-2 text-start font-bold text-[var(--primary)] underline underline-offset-4 [overflow-wrap:anywhere] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]';
const recoveryLinksClass = 'mt-2 flex min-w-0 flex-wrap gap-2';

export function HistoricalSavedItems({ bookmarks, recentlyViewed, historicalTopics, findTopic }: {
  bookmarks: string[];
  recentlyViewed: string[];
  historicalTopics: typeof HISTORICAL_TOPICS;
  findTopic: (identifier: string) => { title: string } | undefined;
}) {
  const unresolved = Array.from(new Set([...bookmarks, ...recentlyViewed])).filter((id) => !findTopic(id));
  if (!unresolved.length) return null;
  return (
    <section aria-label="محفوظات تحتاج اختيارًا" className="no-print mb-6 min-w-0 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-5">
      <h2 className="font-bold">محفوظات تحتاج اختيارًا</h2>
      <p className="mt-2 text-sm leading-7">احتفظنا بهذه العناصر من المفضلة أو سجل المشاهدة. بعض المواد القديمة أصبحت عدة مواضيع؛ اختر ما تريد قراءته دون تغيير محفوظك تلقائيًا.</p>
      <ul className="mt-3 space-y-4">
        {unresolved.map((id) => {
          const historical = Object.hasOwn(historicalTopics, id) ? historicalTopics[id] : undefined;
          return <li key={id} className="min-w-0 text-sm leading-7">
            <strong>{historical?.title ?? 'عنصر قديم غير معروف'}</strong>{' '}<bdi dir="ltr" className="[overflow-wrap:anywhere]"><code>{id}</code></bdi>
            {historical?.choices?.length ? <div className={recoveryLinksClass}>{historical.choices.map((slug) => {
              const topic = findTopic(slug);
              return topic && <Link className={recoveryLinkClass} key={slug} href={`/learn/${slug}`}>{topic.title}</Link>;
            })}</div> : id === 'topic-11' ? <div className={recoveryLinksClass}><Link href="/prompts" className={recoveryLinkClass}>مكتبة البرومبتات</Link></div> : id === 'topic-12' ? <div className={recoveryLinksClass}><Link href="/faq" className={recoveryLinkClass}>الأسئلة الشائعة</Link><Link href="/glossary" className={recoveryLinkClass}>القاموس</Link></div> : <p>تعذرت المطابقة؛ ما زال المعرّف محفوظًا على هذا الجهاز.</p>}
          </li>;
        })}
      </ul>
    </section>
  );
}
