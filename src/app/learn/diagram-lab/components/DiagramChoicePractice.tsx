'use client';

import { useEffect, useRef, useState, type MouseEvent } from 'react';
import { BidiText } from '@/src/components/BidiText';

type DiagramChoice = 'sequence' | 'state';

const worksheetFilename = 'diagram-choice.md';
const worksheet = [
  '# اختيار مخطط لمشروعي',
  '',
  '- رحلة واحدة من مشروعي: [ابدأ من خطوة واضحة وحدّد وين تنتهي]',
  '- السؤال الهندسي: [سؤال واحد لازم الرسم يجاوب عنه]',
  '- مصدر القاعدة: [اسم الوثيقة أو قرار الفريق ومعرّفه، أو القاعدة غير محسومة]',
  '- نوع المخطط ولماذا: [النوع، والجزء في الرسم اللي بيجاوب السؤال]',
  '- مخطط بديل: [أي سؤال مختلف ممكن يجاوبه؟]',
  '- ما لا يثبته الرسم: [قرار لم يُحسم أو سلوك يحتاج فحصًا عمليًا]',
  '- حالة الفحص العملي: [لم يُنفّذ / اكتب الملاحظة والدليل إذا نفّذته]',
].join('\n');

const practiceCases = [
  {
    id: 'messages',
    heading: 'مين يرسل النتيجة للطالب؟',
    scenario: 'طالب يرسل طلب استعارة. بدك ترسم مين يبعث الطلب من الواجهة، مين يفحصه، وكيف ترجع النتيجة للطالب.',
    answer: 'sequence',
    correct: 'Sequence أنسب: السؤال عن الرسائل بين الطالب والواجهة والخدمة، وترتيب إرسالها والرد عليها.',
    retry: 'الحالات قد تظهر على الرسم، بس السؤال هون: مين يرسل الرسالة لمين وبأي ترتيب؟',
  },
  {
    id: 'lifecycle',
    heading: 'متى يتحول الطلب إلى نشط؟',
    scenario: 'الموظف وافق على طلب الاستعارة، لكن المعدّة ما تسلّمت بعد. بدك تبيّن حالة الطلب الواحد والحدث اللي ينقله للحالة التالية.',
    answer: 'state',
    correct: 'State أنسب: حالة الطلب تظل «معتمد» حتى يحصل التسليم الفعلي؛ الموافقة وحدها ما بتخليه «نشط».',
    retry: 'ممكن ترسم رسائل الموافقة، لكن المطلوب هون حالة طلب واحد وما الحدث اللي يسمح بتغييرها.',
  },
] as const satisfies readonly { id: string; heading: string; scenario: string; answer: DiagramChoice; correct: string; retry: string }[];

export function DiagramChoicePractice({ openDiagram }: {
  openDiagram: (event: MouseEvent<HTMLAnchorElement>, diagram: DiagramChoice) => void;
}) {
  const heading = useRef<HTMLHeadingElement>(null);
  const cases = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  const [reading, setReading] = useState(false);
  const interactive = ready && !reading;

  useEffect(() => {
    const nativeCases = cases.current;
    // Keep an answer already opened or reached by keyboard before scripts load.
    if (nativeCases?.querySelector('details[open]') || nativeCases?.contains(document.activeElement)) setReading(true);
    setReady(true);
  }, []);
  const [choices, setChoices] = useState<Partial<Record<(typeof practiceCases)[number]['id'], DiagramChoice>>>({});
  function switchReading(next: boolean) {
    heading.current?.focus({ preventScroll: true });
    heading.current?.scrollIntoView({ block: 'start', behavior: 'instant' });
    setReading(next);
  }
  return (
    <section aria-labelledby="diagram-choice-title" className="space-y-3 rounded-3xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-4 sm:p-6">
      <h2 ref={heading} id="diagram-choice-title" tabIndex={-1} className="scroll-mt-28 text-lg font-black focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">لنفس رحلة الاستعارة: تختار Sequence ولا State؟</h2>
      <p className="text-sm leading-7 text-[var(--text-muted)]">اختَر حسب السؤال اللي بدك تجاوب عنه. الرسمان ممكن يكملوا بعض. هذا تمرين اختياري، ما بحفظ إجاباتك.</p>
      {!ready && <p className="text-sm leading-7 text-[var(--text-muted)]">بدون JavaScript، اختَر الرسم في بالك أولًا ثم افتح التفسير.</p>}
      {ready && <div className="space-y-1">
        <button type="button" aria-describedby="diagram-choice-mode-help" onClick={() => switchReading(!reading)}
          className="min-h-[44px] rounded-lg border border-[var(--border-color)] px-3 text-sm font-bold text-[var(--primary)] underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">
          {reading ? 'انتقل لاختيار المخطط تفاعليًا' : 'اقرأ التفسير بدون اختيار'}
        </button>
        <p id="diagram-choice-mode-help" className="text-sm leading-7 text-[var(--text-muted)]">
          {reading ? 'وضع القراءة: افتح تفسير كل سؤال لحاله. لما ترجع للتمرين، اختياراتك بهالصفحة بتضل زي ما هي.' : 'بتقدر تقرأ التفسيرات وبعدين ترجع لنفس اختياراتك بهالصفحة.'}
        </p>
      </div>}
      <div ref={cases} className="grid gap-3 sm:grid-cols-2">
        {practiceCases.map(item => {
          const choice = choices[item.id];
          const correct = choice === item.answer;
          return (
            <div key={item.id} className="min-w-0 space-y-2 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3" role="group" aria-labelledby={`diagram-choice-${item.id}`}>
              <h3 id={`diagram-choice-${item.id}`} className="font-bold">{item.heading}</h3>
              <p className="text-sm leading-7">{item.scenario}</p>
              {interactive ? <>
              <div className="flex flex-wrap gap-2">
                {(['sequence', 'state'] as const).map(value => (
                  <button key={value} type="button" aria-pressed={choice === value} onClick={() => setChoices(prev => ({ ...prev, [item.id]: value }))}
                    className="min-h-[44px] rounded-lg border border-[var(--border-color)] bg-[var(--bg-surface)] px-3 font-bold aria-pressed:border-[var(--primary)] aria-pressed:bg-[var(--primary-light)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">
                    {value === 'sequence' ? 'Sequence' : 'State'}
                  </button>
                ))}
              </div>
              <p role="status" className={choice ? 'text-sm leading-7' : 'sr-only'}>{choice ? correct ? item.correct : item.retry : ''}</p>
              {correct && (
                <a href={`#diagram-${item.answer}`} onClick={event => openDiagram(event, item.answer)}
                  className="inline-flex min-h-[44px] items-center rounded-lg text-sm font-bold text-[var(--primary)] underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">
                  {item.answer === 'sequence' ? 'افتح بطاقة Sequence' : 'افتح بطاقة State'}
                </a>
              )}
              </> : (
                <details suppressHydrationWarning className="rounded-lg border border-[var(--border-color)] p-2">
                  <summary className="min-h-[44px] cursor-pointer rounded-md py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">افتح التفسير</summary>
                  <p className="text-sm leading-7"><BidiText text={item.correct} /></p>
                  <a href={`#diagram-${item.answer}`} className="inline-flex min-h-[44px] items-center rounded-lg font-bold text-[var(--primary)] underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">
                    {item.answer === 'sequence' ? 'افتح بطاقة Sequence' : 'افتح بطاقة State'}
                  </a>
                </details>
              )}
            </div>
          );
        })}
      </div>
      <details className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] px-3">
        <summary id="diagram-choice-worksheet" className="min-h-[44px] cursor-pointer scroll-mt-28 rounded-md py-2.5 text-sm font-bold leading-6 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">ورقة فارغة لاختيار مخطط لمشروعك</summary>
        <div className="space-y-2 border-t border-[var(--border-color)] py-3">
          <p className="text-sm leading-7 text-[var(--text-muted)]">الحل فوق لتمرين الاستعارة. هاي الورقة لمشروعك: اكتب السؤال ومصدر القاعدة قبل اختيار المخطط. إذا القاعدة لسه مش محسومة، اكتبها كسؤال مفتوح. الرسم ما بيثبت إن التطبيق نفّذها.</p>
          <pre aria-label="حقول ورقة اختيار المخطط" dir="rtl" className="rounded-lg bg-[var(--bg-surface)] p-3 text-xs leading-6 whitespace-pre-wrap [overflow-wrap:anywhere]">{worksheet}</pre>
          <a download={worksheetFilename} href={`data:text/plain;charset=utf-8,${encodeURIComponent(worksheet)}`} className="inline-flex min-h-[44px] flex-wrap items-center gap-x-1.5 rounded-md px-1 text-sm font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">
            <span>نزّل ورقة اختيار المخطط:</span> <bdi dir="ltr"><code>{worksheetFilename}</code></bdi>
          </a>
        </div>
      </details>
    </section>
  );
}
