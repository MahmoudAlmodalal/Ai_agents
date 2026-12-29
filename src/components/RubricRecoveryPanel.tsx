import type { PracticalAssessment, PracticalAssessmentRecord } from '@/src/types/learning';
import { rubricRecoveryNote, rubricRecoveryReview } from '@/src/lib/rubricRecoveryReview';

const action = 'inline-flex min-h-[44px] items-center rounded-md px-2 font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]';

function Review({ label, record, assessment }: { label: string; record: PracticalAssessmentRecord | null | undefined; assessment: PracticalAssessment }) {
  const review = rubricRecoveryReview(record, assessment);
  return <section aria-label={label} className="min-w-0 rounded-lg border border-[var(--border-color)] bg-[var(--bg-surface)] p-2">
    <h4 className="font-bold">{label}</h4>
    <p className="mt-1 text-xs leading-6 [overflow-wrap:anywhere]">{review.context}</p>
    <ul className="mt-2 space-y-2">
      {review.rows.map(row => <li key={row.id} className="rounded-md border border-[var(--border-color)] p-2 text-xs leading-6">
        <strong>{row.name ?? 'معرّف المعيار'}</strong> <bdi dir="ltr" className="block [overflow-wrap:anywhere]">{row.id}</bdi>
        <span className="font-bold">{row.label}</span>
        {row.ratingId && <><bdi dir="ltr" className="block [overflow-wrap:anywhere]">{row.ratingId}</bdi><bdi dir="ltr" className="block [overflow-wrap:anywhere]">{row.ratedAt}</bdi></>}
      </li>)}
    </ul>
  </section>;
}

export function RubricRecoveryPanel({ session, stored, assessment }: {
  session: PracticalAssessmentRecord; stored: PracticalAssessmentRecord | null | undefined; assessment: PracticalAssessment;
}) {
  const note = rubricRecoveryNote(session, stored, assessment);
  return <details data-rubric-recovery className="no-print rounded-xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3">
    <summary className="min-h-[44px] cursor-pointer rounded-md py-2 text-sm font-bold text-[var(--primary)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">راجع النسختين قبل إعادة التحميل</summary>
    <p className="border-t border-[var(--border-color)] pt-2 text-sm leading-7">هاي مقارنة للقراءة فقط. اختيار الجلسة مش مؤكّد الحفظ، إذا نجحت قراءة المحفوظ، فهي لقطة وقت القراءة في هذه المراجعة، مش ضمان إنه ما تغيّر بعدها. ما في دمج أو كتابة من هون.</p>
    <div className="mt-2 grid gap-2 sm:grid-cols-2">
      <Review label="اختيارات الجلسة (غير مؤكّدة الحفظ)" record={session} assessment={assessment} />
      <Review label="قراءة النسخة المحفوظة" record={stored} assessment={assessment} />
    </div>
    <p className="mt-2 text-sm leading-7">نزّل ملاحظة خاصة بالنص المعروض فقط إذا بدك ترجع لاختياراتك يدويًا. لا تشمل سجل الأحكام التاريخي أو بيانات مواضيع ثانية، وليست ملف استعادة. لا تشاركها كجزء من مواد الدورة العامة.</p>
    <a href={`data:text/plain;charset=utf-8,${encodeURIComponent(note)}`} download={`rubric-recovery-${session.topicSlug}.md`} className={action}>نزّل ملاحظة المقارنة الخاصة</a>
  </details>;
}
