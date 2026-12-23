import { BidiText } from './BidiText';
import {
  AGENT_TASK_REVIEW_ID, AGENT_TASK_REVIEW_FILENAME, AGENT_TASK_REVIEW_TITLE,
  AGENT_TASK_REVIEW_SCENARIO, AGENT_TASK_REVIEW_STEPS, AGENT_TASK_REVIEW_QUESTION,
  AGENT_TASK_REVIEW_DECISION, AGENT_TASK_REVIEW_TRANSFER, AGENT_TASK_REVIEW_TEXT,
} from '@/src/data/agentTaskReview';

const action = 'inline-flex min-h-[44px] items-center rounded-md px-1 text-sm font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]';

export function AgentTaskReview() {
  return <section aria-labelledby={AGENT_TASK_REVIEW_ID} className="mb-8 space-y-3 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-4 sm:p-5">
    <div className="flex flex-wrap items-center gap-2">
      <span className="rounded-full border border-[var(--border-color)] px-2 py-1 text-xs font-bold text-[var(--text-muted)]">حالة واحدة · 3 شواهد</span>
      <h2 id={AGENT_TASK_REVIEW_ID} tabIndex={-1} className="scroll-mt-28 rounded-md text-lg font-black focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">{AGENT_TASK_REVIEW_TITLE}</h2>
    </div>
    <p className="text-sm leading-7 text-[var(--text-muted)]"><BidiText text={AGENT_TASK_REVIEW_SCENARIO} /></p>
    <p className="text-xs leading-6 text-[var(--text-muted)]">اقرأ الشواهد الثلاثة كأنك المراجع. كلها فرضيات تعليمية؛ لا ننفّذ طلبًا أو نسجّل نتيجة في مشروعك.</p>
    <div className="grid gap-3 lg:grid-cols-3">
      {AGENT_TASK_REVIEW_STEPS.map((step, index) => <article key={step.slug} aria-labelledby={`agent-task-step-${index + 1}`} className="min-w-0 space-y-2 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3">
        <h3 id={`agent-task-step-${index + 1}`} className="text-sm font-black"><BidiText text={step.title} /></h3>
        <p className="text-sm leading-7 text-[var(--text-muted)]"><BidiText text={step.observation} /></p>
        <p className="text-sm font-bold leading-7">{step.question}</p>
        <a href={`/learn/${step.slug}#${step.anchor}`} className={action}>راجع المختبر المرتبط: <bdi dir="ltr">{['Skill', 'MCP', 'Agent'][index]}</bdi></a>
      </article>)}
    </div>
    <p className="rounded-xl border border-[var(--border-color)] p-3 text-sm font-bold leading-7">{AGENT_TASK_REVIEW_QUESTION}</p>
    <details className="rounded-xl border border-[var(--border-color)] px-3">
      <summary className="min-h-[44px] cursor-pointer py-2 text-sm font-bold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">اكشف قرار المراجعة بعد جوابك</summary>
      <div className="space-y-3 pb-3 text-sm leading-7">
        {AGENT_TASK_REVIEW_STEPS.map(step => <p key={step.slug}><strong>{step.title}</strong><br /><BidiText text={step.answer} /></p>)}
        <p className="rounded-lg border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3"><strong>القرار: </strong><BidiText text={AGENT_TASK_REVIEW_DECISION} /></p>
      </div>
    </details>
    <aside aria-labelledby="agent-task-transfer" className="rounded-xl border border-[var(--border-color)] p-3">
      <h3 id="agent-task-transfer" className="text-sm font-bold">انقلها لمشروعك بعد المراجعة</h3>
      <p className="mt-1 text-sm leading-7 text-[var(--text-muted)]">هذه حقول فارغة لتكتب بها أدلتك، لا نتائج جاهزة. لا نجمع إجاباتك أو نسجّل علامة.</p>
      <ul className="mt-1 list-disc space-y-1 ps-5 text-xs leading-6 text-[var(--text-muted)]">
        {AGENT_TASK_REVIEW_TRANSFER.map(field => <li key={field}>{field}</li>)}
      </ul>
    </aside>
    <a href={`data:text/plain;charset=utf-8,${encodeURIComponent(AGENT_TASK_REVIEW_TEXT)}`} download={AGENT_TASK_REVIEW_FILENAME} className={action}>نزّل ورقة مراجعة المهمة (تشمل الإجابة)</a>
    <a href="#learn-agent-task-jump" className={action}>ارجع لاختصار مراجعة المهمة</a>
  </section>;
}
