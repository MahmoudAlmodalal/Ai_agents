import { LAB_EVIDENCE_PRINT_FILENAME, renderLabEvidencePrintSheet } from '@/src/lib/labEvidencePrintSheet';
import { BidiText } from './BidiText';
import {
  LAB_EVIDENCE_ACTIVITY_FILENAME, LAB_EVIDENCE_ACTIVITY_ID, LAB_EVIDENCE_EXIT,
  LAB_EVIDENCE_HOST_TEXT, LAB_EVIDENCE_INTRO, LAB_EVIDENCE_ROUNDS, LAB_EVIDENCE_RULES,
  LAB_EVIDENCE_STUDENT_FILENAME, LAB_EVIDENCE_STUDENT_TEXT,
} from '@/src/data/labEvidenceActivity';

const actionClass = 'inline-flex min-h-[44px] min-w-[44px] max-w-full items-center rounded-md px-1 text-sm font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]';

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
    <aside aria-labelledby="lab-evidence-student-title" className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3">
      <h3 id="lab-evidence-student-title" className="text-sm font-black">ورقة الطالب قبل كشف المفاتيح</h3>
      <p id="lab-evidence-student-help" className="mt-1 text-xs leading-6 text-[var(--text-muted)]">ثلاث حالات وأسئلة وحقول فارغة للملاحظة والادّعاء والحدّ والفحص القادم. بدون مفتاح الإجابة أو سجلاتك؛ احتفظ بإجابتك في الملف أو على الورق. إذا بدك تبعت النشاط للطلاب، شارك هذه الورقة وحدها، مش بطاقة المدرب.</p>
      <a href={`data:text/plain;charset=utf-8,${encodeURIComponent(LAB_EVIDENCE_STUDENT_TEXT)}`} download={LAB_EVIDENCE_STUDENT_FILENAME}
        aria-describedby="lab-evidence-student-help" className={actionClass}>نزّل ورقة الطالب (بدون الإجابات)</a>
      <p id="lab-evidence-print-help" className="mt-1 text-xs leading-6 text-[var(--text-muted)]">للتدريب على الورق، نزّل نسخة HTML مستقلة، افتحها بالمتصفح واطبع على A4 (صفحة لكل جولة). الملف بدون إجابات، ولا يحتاج اتصالًا بعد تنزيله.</p>
      <a href={`data:text/html;charset=utf-8,${encodeURIComponent(renderLabEvidencePrintSheet())}`} download={LAB_EVIDENCE_PRINT_FILENAME}
        aria-describedby="lab-evidence-print-help" className={actionClass}>نزّل ورقة الطالب للطباعة (HTML)</a>
    </aside>
    <nav id="lab-evidence-round-index" tabIndex={-1} aria-label="اختصارات جولات مزاد الدليل" className="scroll-mt-28 flex flex-wrap gap-x-2 gap-y-1 rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">
      {LAB_EVIDENCE_ROUNDS.map(round => <a key={round.slug} href={'#'+round.onlineAnchor} className={actionClass}>الجولة {round.position}: {round.title}</a>)}
    </nav>
    <div className="grid gap-3 lg:grid-cols-3">
      {LAB_EVIDENCE_ROUNDS.map((round, index) => <article key={round.slug} aria-labelledby={round.onlineAnchor} className="min-w-0 space-y-2 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3">
        <p className="text-xs font-bold text-[var(--text-muted)]">الجولة {index + 1} · الموضوع <bdi dir="ltr">{round.number}</bdi></p>
        <h3 id={round.onlineAnchor} tabIndex={-1} className="scroll-mt-28 text-sm font-black text-[var(--text-main)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">{round.title}</h3>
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
        <nav aria-label={'التنقل من الجولة '+round.position} className="no-print flex min-w-0 flex-wrap gap-1 border-t border-[var(--border-color)] pt-2">
          <p className="w-full text-xs leading-6 text-[var(--text-muted)]">تقدر تكمل للجولة التالية بدون فتح المفتاح. التنقّل لا يسجّل جوابًا أو نقطة.</p>
          {LAB_EVIDENCE_ROUNDS[index-1]&&<a href={'#'+LAB_EVIDENCE_ROUNDS[index-1].onlineAnchor} className={actionClass+' [overflow-wrap:anywhere]'}>الجولة السابقة: {LAB_EVIDENCE_ROUNDS[index-1].title}</a>}
          {LAB_EVIDENCE_ROUNDS[index+1]?<a href={'#'+LAB_EVIDENCE_ROUNDS[index+1].onlineAnchor} className={actionClass+' [overflow-wrap:anywhere]'}>الجولة التالية: {LAB_EVIDENCE_ROUNDS[index+1].title}</a>:<a href="#lab-evidence-private-exit" className={actionClass}>انتقل للختام الخاص</a>}
          <a href="#lab-evidence-round-index" className={actionClass}>ارجع لاختصارات الجولات</a>
        </nav>
      </article>)}
    </div>
    <aside aria-labelledby="lab-evidence-private-exit" className="rounded-xl border border-[var(--border-color)] p-3">
      <h3 id="lab-evidence-private-exit" tabIndex={-1} className="scroll-mt-28 rounded-md text-sm font-bold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">ختام خاص غير مُقيّم</h3>
      <p className="mt-1 text-sm leading-7 text-[var(--text-muted)]">{LAB_EVIDENCE_EXIT}</p>
      <p className="mt-1 text-xs leading-6 text-[var(--text-muted)]">الموقع لا يطلب إجابات أو يسجّل النقاط أو الجاهزية.</p>
      <a href="#lab-evidence-round-index" className={actionClass+' no-print'}>ارجع لاختصارات الجولات</a>
    </aside>
    <div className="rounded-xl border border-[var(--border-color)] p-3">
      <p id="lab-evidence-host-help" className="text-xs leading-6 text-[var(--text-muted)]">هذه نسخة منفصلة فيها الأسئلة ومفتاح الإجابة؛ استخدمها للمراجعة بعد المحاولة، ولا توزعها بدل ورقة الطالب.</p>
      <a href={`data:text/plain;charset=utf-8,${encodeURIComponent(LAB_EVIDENCE_HOST_TEXT)}`} download={LAB_EVIDENCE_ACTIVITY_FILENAME}
        aria-describedby="lab-evidence-host-help" className={actionClass}>نزّل بطاقة المدرب (تشمل مفتاح الإجابة)</a>
    </div>
    <a href="#learn-local-labs" className={actionClass}>ارجع لفهرس المختبرات</a>
    <a href="#learn-quick-auction" className={actionClass}>ارجع لاختصار المراجعة أعلى الصفحة</a>
  </section>;
}
