'use client';

import { useRef, useState } from 'react';
import { PLACEMENT, UNKNOWN, recommendStart, type Answers, type Start } from '@/src/data/placement';
import styles from './plan.module.css';

export function Placement({ starts, choose }: { starts: Start[]; choose: (stage: string) => void }) {
  const [mode, setMode] = useState<'intro' | 'test' | 'manual' | 'result'>('intro');
  const [answers, setAnswers] = useState<Answers>({});
  const heading = useRef<HTMLHeadingElement>(null);

  function show(next: typeof mode) {
    setMode(next);
    requestAnimationFrame(() => {
      heading.current?.focus();
      heading.current?.scrollIntoView({ block: 'start' });
    });
  }
  const result = mode === 'result' ? recommendStart(answers, starts) : null;
  return <section aria-labelledby="placement">
    <div className={styles.panel}>
      <h2 id="placement" tabIndex={-1} ref={heading}>
        {mode === 'test' ? 'تشخيص البداية' : mode === 'manual' ? 'اختر نقطة البداية' : result ? 'نقطة البداية المقترحة' : 'من أين أبدأ؟'}
      </h2>
      {mode === 'intro' && <p>جرّب 12 موقفًا، اثنين لكل مرحلة. لن تُحفظ إجاباتك أو تتغيّر تقييماتك وشاراتك.</p>}
      {mode === 'test' && <p>يمكنك تغيير أي إجابة قبل الإرسال أو تركها فارغة. سنقترح أول مرحلة تحتاج إلى مراجعة.</p>}
      {result && <>
        <p>{result.start.stage === 'production'
          ? 'أجبت عن كل المواقف بشكل صحيح. جرّب الآن تطبيق ما تعلّمته في مسار الإنتاج.'
          : 'هذه أول مرحلة لم تُجب عن موقفيها معًا بشكل صحيح.'}</p>
        <p>إجابات غير صحيحة {result.wrong} · دون إجابة أو «لا أعرف» {result.missing}</p>
        {result.missing > 0 && <p>الأدلة ناقصة في المواقف التي تركتها أو لم تعرفها. لم نحسبها أخطاء.</p>}
        <a className={styles.link} href={result.start.href}>ابدأ من {result.start.title}</a>
        <button className="studio-button" onClick={() => choose(result.start.stage)}>خطّط من هذه المرحلة</button>
      </>}
      {mode === 'manual' && starts.map(start =>
        <div className="flex flex-wrap items-center justify-between gap-2 my-3" key={start.stage}>
          <a className={styles.link} href={start.href}>{start.title}</a>
          <button className="studio-button secondary" onClick={() => choose(start.stage)}>خطّط من {start.title}</button>
        </div>)}
      <div className="studio-actions">
        {mode !== 'test' && <button className="studio-button" onClick={() => { setAnswers({}); show('test'); }}>
          {result ? 'إعادة المحاولة' : 'ابدأ التشخيص'}
        </button>}
        {mode !== 'manual' && <button className="studio-button secondary" onClick={() => show('manual')}>
          {result ? 'اختيار يدوي' : 'تخطّ التشخيص واختر يدويًا'}
        </button>}
      </div>
    </div>
    {mode === 'test' && <form onSubmit={event => { event.preventDefault(); show('result'); }}>
      {PLACEMENT.map(({ id, choices, question }, index) => <fieldset key={id} className={styles.panel}>
        <legend>{index + 1} · {question}</legend>
        {[...choices, 'لا أعرف'].map((label, value) => <label key={label}>
          <input type="radio" name={id} checked={answers[id] === value}
            onChange={() => setAnswers(previous => ({ ...previous, [id]: value }))} />
          {label}
        </label>)}
      </fieldset>)}
      <button className="studio-button" type="submit">اعرض اقتراح البداية</button>
    </form>}
    {result && <details className={styles.panel}>
      <summary>راجع الإجابات وأسبابها</summary>
      {result.results.map(item => <div key={item.id} className="mb-5">
        <strong>{item.question}</strong>
        <p>{item.status === 'correct' ? 'صحيحة' : item.status === 'incorrect' ? 'غير صحيحة'
          : answers[item.id] === UNKNOWN ? 'لا أعرف' : 'دون إجابة'} · {item.choices[item.correct]}</p>
        <p>{item.explanation}</p>
      </div>)}
    </details>}
  </section>;
}
