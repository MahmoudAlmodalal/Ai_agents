'use client';

import Link from 'next/link';
import { useEffect, useId, useRef, useState } from 'react';

const answers = [
  {
    id: 'context',
    label: 'أفهم المشكلة والمستخدم وأحدد نطاق النسخة الأولى',
    feedback: 'صحيح. ابدأ بسياق مشروعك: المشكلة والمستخدم والقيمة ونطاق MVP، ثم استخدم Grill Me لكشف الأسئلة قبل صياغة PRD.',
    nextHref: '/templates#starter-project-context',
    nextLabel: 'اكتب أول مسودة لسياق مشروعك',
  },
  {
    id: 'setup',
    label: 'أثبت وكيل البرمجة وSkills وMCP أولًا',
    feedback: 'تأتي أدوات التنفيذ عند بدء كود الفرونت بعد اعتماد التصميم. يمكنك الآن كتابة سياق المشروع في محرر نصوص أو محادثة دون تثبيتها.',
    nextHref: '/start#project-path',
    nextLabel: 'شوف ترتيب مراحل المشروع قبل تثبيت الأدوات',
  },
  {
    id: 'code',
    label: 'أطلب من AI بناء التطبيق كاملًا',
    feedback: 'ابدأ بالفهم والتوثيق قبل الكود. طلب تطبيق كامل قبل حسم المتطلبات يجعل AI يخمّن القرارات؛ حدّد المشكلة والمستخدم وMVP أولًا.',
    nextHref: '/learn/project-idea-mvp#borrowhub-example-title',
    nextLabel: 'شوف كيف بدؤوا فكرة BorrowHub قبل البرمجة',
  },
] as const;

const focusRing = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]';

type Answer = typeof answers[number];

function NextStep({ answer }: { answer: Answer }) {
  return <Link href={answer.nextHref} className={`mt-1 inline-flex min-h-[44px] items-center rounded-md px-1 text-sm font-bold leading-6 text-[var(--primary)] underline underline-offset-4 ${focusRing}`}>
    {answer.nextLabel} <span aria-hidden="true" className="ms-1">←</span>
  </Link>;
}

export function EntryQuestion() {
  const [selected, setSelected] = useState<Answer['id'] | null>(null);
  const [ready, setReady] = useState(false);
  const readingOptions = useRef<HTMLDivElement>(null);
  const disclosureGroup = useId();
  useEffect(() => {
    const current = readingOptions.current;
    // If the learner already started with the native disclosures, do not
    // replace the open answer or move keyboard focus when scripts finish.
    if (current?.querySelector('details[open]') || current?.contains(document.activeElement)) return;
    setReady(true);
  }, []);

  const choice = answers.find(({ id }) => id === selected);
  return <section aria-labelledby="entry-question" className="mt-5 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-4">
    <h2 id="entry-question" className="font-bold">سؤال الانطلاق: ما أول خطوة لبناء مشروعك؟</h2>
    <p className="mt-1 text-sm leading-6 text-[var(--text-muted)]">إذا لسه بتختار فكرة، جرّب السؤال قبل ما تختار أدوات التنفيذ.</p>
    {ready ? <>
      <div className="mt-3 grid gap-2 md:grid-cols-3">
        {answers.map(({ id, label }) => (
          <button key={id} type="button" aria-pressed={selected === id} onClick={() => setSelected(id)}
            className={`min-h-[44px] min-w-0 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] px-3 py-2 text-start text-sm leading-7 aria-pressed:border-[var(--primary)] aria-pressed:font-bold ${focusRing}`}>
            {label}
            {selected === id && <span aria-hidden="true" className="ms-2 inline-block rounded bg-[var(--bg-card-subtle)] px-1.5 text-xs font-bold">✓ اختيارك</span>}
          </button>
        ))}
      </div>
      <div className="mt-3 rounded-xl bg-[var(--bg-surface)] p-3">
        <p role="status" className="text-sm leading-7">{choice?.feedback ?? 'اختر إجابة لقراءة تفسيرها؛ يمكنك المحاولة مجددًا.'}</p>
        {choice && <NextStep answer={choice} />}
      </div>
    </> : <div ref={readingOptions} className="mt-3">
      <p className="text-sm leading-7 text-[var(--text-muted)]">فكّر بإجابتك، وبعدين افتح اختيارًا عشان تقرأ السبب والخطوة التالية.</p>
      <div className="mt-2 grid gap-2 md:grid-cols-3">
        {answers.map(answer => (
          <details key={answer.id} name={disclosureGroup} suppressHydrationWarning className="min-w-0 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)]">
            <summary className={`min-h-[44px] cursor-pointer rounded-xl px-3 py-2 text-sm font-bold leading-7 ${focusRing}`}>{answer.label}</summary>
            <div className="border-t border-[var(--border-color)] p-3">
              <p className="text-sm leading-7">{answer.feedback}</p>
              <NextStep answer={answer} />
            </div>
          </details>
        ))}
      </div>
    </div>}
  </section>;
}
