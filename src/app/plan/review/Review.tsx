'use client';

import { useRef, useState } from 'react';
import { BidiText } from '@/src/components/BidiText';
import { selectQuestions, type Question } from '@/src/lib/reviewQuestions';
import styles from '../plan.module.css';

import { Cards, Feedback, useDeck } from './Cards';

export function Review({ pool }: { pool: Question[] }) {
  const cards = useDeck();
  const topics = [...new Map(pool.map(q => [q.slug, q.title]))];
  const [filters, setFilters] = useState(topics.map(([slug]) => slug));
  const [round, setRound] = useState<Question[]>([]);
  const [errors, setErrors] = useState<Question[]>([]);
  const [step, setStep] = useState(0);
  const [value, setValue] = useState('');
  const [confirmed, setConfirmed] = useState(false);
  const current = round[step];
  const count = selectQuestions(pool, filters, 0).length;
  const heading = useRef<HTMLHeadingElement>(null);

  function move(index: number) {
    setValue('');
    setConfirmed(false);
    setStep(index);
    requestAnimationFrame(() => heading.current?.focus());
  }

  function start(next: Question[]) {
    setRound(next);
    setErrors([]);
    move(0);
  }

  return <>
  <Cards state={cards} pool={pool} />
  <section className={styles.panel} aria-labelledby="review-heading">
    <h2 id="review-heading" tabIndex={-1} ref={heading}>
      {current ? 'السؤال ' + (step + 1) + ' من ' + round.length : round.length ? 'نتيجة الجولة' : 'اختر الدروس'}
    </h2>
    {!round.length ? <>
      <p role="status">{count ? 'أسئلة الجولة المتاحة ' + count : 'لا توجد أسئلة لهذا الاختيار. غيّر الدروس أو اختر الكل.'}</p>
      <div className="studio-actions">
        <button className="studio-button" disabled={!count}
          onClick={() => start(selectQuestions(pool, filters, Date.now()))}>ابدأ الجولة</button>
        <button className="studio-button secondary" onClick={() => setFilters(topics.map(([slug]) => slug))}>اختر الكل</button>
        <button className="studio-button secondary" onClick={() => setFilters([])}>ألغِ التحديد</button>
      </div>
      {topics.map(([slug, title]) => <label key={slug}>
        <input type="checkbox" checked={filters.includes(slug)} onChange={e =>
          setFilters(e.target.checked ? [...filters, slug] : filters.filter(s => s !== slug))} />
        <span><BidiText text={title} /></span>
      </label>)}
    </> : current ? <>
      <fieldset disabled={confirmed} key={current.key}>
        <legend><BidiText text={current.prompt} /></legend>
        {current.options.map(option => <label key={option.id}>
          <input type="radio" name="answer" checked={value === option.id} onChange={() => setValue(option.id)} />
          <span><BidiText text={option.text} /></span>
        </label>)}
      </fieldset>
      {confirmed ? <>
        <p role="status">{value === current.correctOptionId ? 'إجابة صحيحة' : 'راجع الإجابة الصحيحة'}</p>
        <Feedback question={current} />
        {cards.error && <p role="alert">{cards.error}</p>}
        {cards.deck?.cards.some(c => c.key === current.key) ?
          <a href="#cards" className={styles.link}>ضمن بطاقاتي · افتح البطاقات</a> :
          <button className="studio-button secondary" disabled={!cards.deck || cards.busy}
            onClick={() => void cards.add(current)}>أضف إلى بطاقاتي</button>}
        <button className="studio-button" onClick={() => move(step + 1)}>
          {step + 1 === round.length ? 'اعرض النتيجة' : 'السؤال التالي'}
        </button>
      </> : <button className="studio-button" disabled={!value} onClick={() => {
        if (value !== current.correctOptionId) setErrors([...errors, current]);
        setConfirmed(true);
      }}>أكّد الإجابة</button>}
    </> : <>
      <p>أجبت بشكل صحيح عن {round.length - errors.length} من {round.length}.</p>
      <div className="studio-actions">
        {!!errors.length && <button className="studio-button" onClick={() => start(errors)}>راجع الأخطاء فقط ({errors.length})</button>}
        <button className="studio-button secondary" onClick={() => start([])}>غيّر الدروس</button>
      </div>
      {errors.map(q => <div key={q.key} className="mt-4"><p><BidiText text={q.prompt} /></p><Feedback question={q} /></div>)}
    </>}
  </section>
  </>;
}
