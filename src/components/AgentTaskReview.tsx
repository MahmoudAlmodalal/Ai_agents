import { AGENT_TASK_PRINT_FILENAME, renderAgentTaskPrintSheet } from '@/src/lib/agentTaskPrintSheet';
import { DASHBOARD_PROJECT_EVIDENCE_PATH } from '@/src/lib/dashboardAnchors';
import { BidiText } from './BidiText';
import {
  AGENT_TASK_REVIEW_ID, AGENT_TASK_REVIEW_FILENAME, AGENT_TASK_REVIEW_TITLE,
  AGENT_TASK_REVIEW_SCENARIO, AGENT_TASK_REVIEW_STEPS, AGENT_TASK_REVIEW_QUESTION,
  AGENT_TASK_REVIEW_DECISION, AGENT_TASK_REVIEW_TRANSFER, AGENT_TASK_REVIEW_TEXT,
  AGENT_TASK_STUDENT_FILENAME, AGENT_TASK_STUDENT_TEXT, AGENT_TASK_PROJECT_FILENAME, AGENT_TASK_PROJECT_TEXT,
} from '@/src/data/agentTaskReview';

const action = 'inline-flex min-h-[44px] min-w-[44px] max-w-full items-center rounded-md px-1 text-sm font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]';

export function AgentTaskReview() {
  return <section aria-labelledby={AGENT_TASK_REVIEW_ID} className="mb-8 space-y-3 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-4 sm:p-5">
    <div className="flex flex-wrap items-center gap-2">
      <span className="rounded-full border border-[var(--border-color)] px-2 py-1 text-xs font-bold text-[var(--text-muted)]">حالة واحدة · 3 شواهد</span>
      <h2 id={AGENT_TASK_REVIEW_ID} tabIndex={-1} className="scroll-mt-28 rounded-md text-lg font-black focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">{AGENT_TASK_REVIEW_TITLE}</h2>
    </div>
    <p className="text-sm leading-7 text-[var(--text-muted)]"><BidiText text={AGENT_TASK_REVIEW_SCENARIO} /></p>
    <p className="text-xs leading-6 text-[var(--text-muted)]">اقرأ الشواهد الثلاثة كأنك المراجع. كلها فرضيات تعليمية؛ لا ننفّذ طلبًا أو نسجّل نتيجة في مشروعك.</p>
    <div className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3">
      <h3 className="text-sm font-black">ورقة المحاولة قبل كشف الإجابة</h3>
      <p id="agent-task-student-help" className="mt-1 text-xs leading-6 text-[var(--text-muted)]">نفس الحالة والشواهد الثلاثة وأسئلة القرار مع خانات فارغة، بدون مفتاح المراجعة. شارك هذا الملف وحده إذا أردت تدريب الطلاب قبل كشف الإجابة.</p>
      <a href={`data:text/plain;charset=utf-8,${encodeURIComponent(AGENT_TASK_STUDENT_TEXT)}`} download={AGENT_TASK_STUDENT_FILENAME}
        aria-describedby="agent-task-student-help" className={action}>نزّل ورقة الطالب لمراجعة المهمة (بدون الإجابات)</a>
      <p id="agent-task-print-help" className="mt-2 text-xs leading-6 text-[var(--text-muted)]">إذا بدك تكتب بالقلم: افتح نسخة HTML بالمتصفح واطبع على A4، ثلاث صفحات للشواهد وصفحة للقرار، بدون إجابات.</p>
      <a href={`data:text/html;charset=utf-8,${encodeURIComponent(renderAgentTaskPrintSheet())}`} download={AGENT_TASK_PRINT_FILENAME}
        aria-describedby="agent-task-print-help" className={action}>نزّل ورقة مراجعة المهمة للطباعة (HTML)</a>
    </div>
    <nav id="agent-task-witness-index" tabIndex={-1} aria-label="اختصارات شواهد مراجعة المهمة والقرار"
      className="no-print scroll-mt-28 flex flex-wrap gap-2 rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">
      {AGENT_TASK_REVIEW_STEPS.map(step => <a key={step.slug} href={'#'+step.onlineAnchor} className={action}>الشاهد {step.position}</a>)}
      <a href="#agent-task-decision" className={action}>القرار النهائي</a>
    </nav>
    <p className="text-xs leading-6 text-[var(--text-muted)]">تقدر تنتقل بين الشواهد وتراجع المختبر المرتبط وترجع لنفس الشاهد؛ التنقّل ما بيفتح الإجابة ولا يسجّل قرارًا.</p>
    <div className="grid gap-3 lg:grid-cols-3">
      {AGENT_TASK_REVIEW_STEPS.map((step, index) => <article key={step.slug} aria-labelledby={step.onlineAnchor} className="min-w-0 space-y-2 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3">
        <h3 id={step.onlineAnchor} tabIndex={-1} className="scroll-mt-28 text-sm font-black focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]"><BidiText text={step.title} /></h3>
        <p className="text-sm leading-7 text-[var(--text-muted)]"><BidiText text={step.observation} /></p>
        <p className="text-sm font-bold leading-7">{step.question}</p>
        <a href={`/learn/${step.slug}#${step.anchor}`} className={action}>راجع المختبر المرتبط: <bdi dir="ltr">{['Skill', 'MCP', 'Agent'][index]}</bdi></a>
        <nav aria-label={'التنقّل من الشاهد '+step.position} className="no-print flex flex-wrap gap-1 border-t border-[var(--border-color)] pt-2">
          {AGENT_TASK_REVIEW_STEPS[index-1] && <a className={action} href={'#'+AGENT_TASK_REVIEW_STEPS[index-1].onlineAnchor}>الشاهد السابق: {index}</a>}
          {AGENT_TASK_REVIEW_STEPS[index+1] ? <a className={action} href={'#'+AGENT_TASK_REVIEW_STEPS[index+1].onlineAnchor}>الشاهد التالي: {index+2}</a> : <a className={action} href="#agent-task-decision">انتقل للقرار النهائي</a>}
          <a href="#agent-task-witness-index" className={action}>ارجع لاختصارات الشواهد</a>
        </nav>
      </article>)}
    </div>
    <section aria-labelledby="agent-task-decision" className="space-y-2 rounded-xl border border-[var(--border-color)] p-3">
      <h3 id="agent-task-decision" tabIndex={-1} className="scroll-mt-28 text-sm font-black focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">قرارك بعد الشواهد الثلاثة</h3>
      <p className="text-sm font-bold leading-7">{AGENT_TASK_REVIEW_QUESTION}</p>
      <nav className="no-print flex flex-wrap gap-1" aria-label="ارجع من القرار للشواهد">
        <a href={'#'+AGENT_TASK_REVIEW_STEPS[2].onlineAnchor} className={action}>ارجع للشاهد الثالث</a>
        <a href="#agent-task-witness-index" className={action}>ارجع لاختصارات الشواهد</a>
      </nav>
    <details className="rounded-xl border border-[var(--border-color)] px-3">
      <summary className="min-h-[44px] cursor-pointer py-2 text-sm font-bold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">اكشف قرار المراجعة بعد جوابك</summary>
      <div className="space-y-3 pb-3 text-sm leading-7">
        {AGENT_TASK_REVIEW_STEPS.map(step => <p key={step.slug}><strong>{step.title}</strong><br /><BidiText text={step.answer} /></p>)}
        <p className="rounded-lg border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3"><strong>القرار: </strong><BidiText text={AGENT_TASK_REVIEW_DECISION} /></p>
      </div>
    </details>
    </section>
    <aside aria-labelledby="agent-task-transfer" className="rounded-xl border border-[var(--border-color)] p-3">
      <h3 id="agent-task-transfer" tabIndex={-1} className="scroll-mt-28 rounded-md text-sm font-bold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">انقلها لمشروعك بعد المراجعة</h3>
      <p className="mt-1 text-sm leading-7 text-[var(--text-muted)]">هذه حقول فارغة لتكتب بها أدلتك، لا نتائج جاهزة. لا نجمع إجاباتك أو نسجّل علامة.</p>
      <ul className="mt-1 list-disc space-y-1 ps-5 text-xs leading-6 text-[var(--text-muted)]">
        {AGENT_TASK_REVIEW_TRANSFER.map(field => <li key={field}>{field}</li>)}
      </ul>
      <p id="agent-task-project-help" className="mt-2 text-xs leading-6 text-[var(--text-muted)]">قالب مستقل لمهمة حقيقية، بدون معطيات BorrowHub أو نتيجة مفترضة. سجّل نسختك والإذن والفرق والفحص والقرار الفعلي، ولا تعتبر القالب تصريحًا بالدفع أو النشر.</p>
      <a href={`data:text/plain;charset=utf-8,${encodeURIComponent(AGENT_TASK_PROJECT_TEXT)}`} download={AGENT_TASK_PROJECT_FILENAME} aria-describedby="agent-task-project-help" className={action}>نزّل قالب مراجعة مهمة مشروعك الفعلي</a>
      <a href={DASHBOARD_PROJECT_EVIDENCE_PATH} className={action}>افتح قسم أدلة المشروع في لوحة التعلّم</a>
    </aside>
    <div className="rounded-xl border border-[var(--border-color)] p-3">
      <p id="agent-task-key-help" className="text-xs leading-6 text-[var(--text-muted)]">نسخة المراجعة تشمل الحالة والمفتاح، لا توزعها بدل ورقة الطالب.</p>
      <a href={`data:text/plain;charset=utf-8,${encodeURIComponent(AGENT_TASK_REVIEW_TEXT)}`} download={AGENT_TASK_REVIEW_FILENAME} aria-describedby="agent-task-key-help" className={action}>نزّل ورقة مراجعة المهمة (تشمل الإجابة)</a>
    </div>
    <a href="#learn-agent-task-jump" className={action}>ارجع لاختصار مراجعة المهمة</a>
  </section>;
}
