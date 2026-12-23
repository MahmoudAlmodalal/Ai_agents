import { BidiText } from './BidiText';
import {
  LAB_EVIDENCE_ACTIVITY_FILENAME, LAB_EVIDENCE_ACTIVITY_ID, LAB_EVIDENCE_EXIT,
  LAB_EVIDENCE_HOST_TEXT, LAB_EVIDENCE_INTRO, LAB_EVIDENCE_ROUNDS, LAB_EVIDENCE_RULES,
} from '@/src/data/labEvidenceActivity';

const actionClass = 'inline-flex min-h-[44px] items-center rounded-md px-1 text-sm font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]';

export function LabEvidenceAuction() {
  return <section aria-labelledby={LAB_EVIDENCE_ACTIVITY_ID} className="mb-8 space-y-3 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-4 sm:p-5">
    <div className="flex flex-wrap items-center gap-2">
      <span className="rounded-full border border-[var(--border-color)] px-2 py-1 text-xs font-bold text-[var(--text-muted)]">نشاط مراجعة · 3 جولات</span>
      <h2 id={LAB_EVIDENCE_ACTIVITY_ID} tabIndex={-1} className="scroll-mt-28 rounded-md text-lg font-black focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">مزاد الدليل</h2>
    </div>
    <p className="text-sm leading-7 text-[var(--text-muted)]">{LAB_EVIDENCE_INTRO}</p>
    <details className="rounded-xl border border-[var(--border-color)] px-3">
      <summary className="min-h-[44px] cursor-pointer py-2 text-sm font-bold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">كيف نلعب أو نراجع لحالنا؟</summary>
      <ol className="list-decimal space-y-1 pb-3 ps-5 text-sm leading-7 text-[var(--text-muted)]">
        {LAB_EVIDENCE_RULES.map(rule => <li key={rule}>{rule}</li>)}
      </ol>
    </details>
    <div className="grid gap-3 lg:grid-cols-3">
      {LAB_EVIDENCE_ROUNDS.map((round, index) => <article key={round.slug} aria-labelledby={`evidence-round-${index + 1}`} className="min-w-0 space-y-2 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3">
        <p className="text-xs font-bold text-[var(--text-muted)]">الجولة {index + 1} · الموضوع <bdi dir="ltr">{round.number}</bdi></p>
        <h3 id={`evidence-round-${index + 1}`} className="text-sm font-black text-[var(--text-main)]">{round.title}</h3>
        <p className="text-sm leading-7 text-[var(--text-muted)]"><BidiText text={round.situation} /></p>
        <p className="text-sm font-bold leading-7"><BidiText text={round.question} /></p>
        <details className="rounded-lg border border-[var(--border-color)] px-2">
          <summary className="min-h-[44px] cursor-pointer py-2 text-sm font-bold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">اكشف مفتاح الجولة {index + 1} بعد جوابك</summary>
          <div className="space-y-2 pb-2 text-sm leading-7">
            <p><strong>نقطة الملاحظة:</strong> <BidiText text={round.observation} /></p>
            <p><strong>نقطة الحدّ:</strong> <BidiText text={round.limitation} /></p>
            <a href={`/learn/${round.slug}#${round.anchor}`} className={actionClass}>راجع مختبر الموضوع <bdi dir="ltr">{round.number}</bdi></a>
          </div>
        </details>
      </article>)}
    </div>
    <aside aria-labelledby="lab-evidence-private-exit" className="rounded-xl border border-[var(--border-color)] p-3">
      <h3 id="lab-evidence-private-exit" className="text-sm font-bold">ختام خاص غير مُقيّم</h3>
      <p className="mt-1 text-sm leading-7 text-[var(--text-muted)]">{LAB_EVIDENCE_EXIT}</p>
      <p className="mt-1 text-xs leading-6 text-[var(--text-muted)]">الموقع لا يطلب إجابات أو يسجّل النقاط أو الجاهزية.</p>
    </aside>
    <a href={`data:text/plain;charset=utf-8,${encodeURIComponent(LAB_EVIDENCE_HOST_TEXT)}`} download={LAB_EVIDENCE_ACTIVITY_FILENAME}
      className={actionClass}>نزّل بطاقة المدرب (تشمل مفتاح الإجابة)</a>
    <a href="#learn-local-labs" className={actionClass}>ارجع لفهرس المختبرات</a>
    <a href="#learn-quick-auction" className={actionClass}>ارجع لاختصار المراجعة أعلى الصفحة</a>
  </section>;
}
