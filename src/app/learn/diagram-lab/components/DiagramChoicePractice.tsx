'use client';

import { useState, useSyncExternalStore, type MouseEvent } from 'react';
import { BidiText } from '@/src/components/BidiText';

type DiagramChoice = 'sequence' | 'state';
const subscribe = () => () => {};
const onClient = () => true;
const onServer = () => false;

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
  const interactive = useSyncExternalStore(subscribe, onClient, onServer);
  const [choices, setChoices] = useState<Partial<Record<(typeof practiceCases)[number]['id'], DiagramChoice>>>({});
  return (
    <section aria-labelledby="diagram-choice-title" className="space-y-3 rounded-3xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-4 sm:p-6">
      <h2 id="diagram-choice-title" tabIndex={-1} className="scroll-mt-28 text-lg font-black focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">لنفس رحلة الاستعارة: تختار Sequence ولا State؟</h2>
      <p className="text-sm leading-7 text-[var(--text-muted)]">اختَر حسب السؤال اللي بدك تجاوب عنه. الرسمان ممكن يكملوا بعض. هذا تمرين اختياري، ما بحفظ إجاباتك.</p>
      {!interactive && <p className="text-sm leading-7 text-[var(--text-muted)]">بدون JavaScript، اختَر الرسم في بالك أولًا ثم افتح التفسير.</p>}
      <div className="grid gap-3 sm:grid-cols-2">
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
                <details className="rounded-lg border border-[var(--border-color)] p-2">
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
    </section>
  );
}
