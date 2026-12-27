'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { BidiText } from '@/src/components/BidiText';
import { useWorkspace } from '@/src/lib/workspace/useWorkspace';
import { CARD_KEY, dueCards, rateFront, readDeck, removeCard, type Deck, type Rating } from '@/src/lib/flashcards';
import { localDay } from '@/src/lib/studyPlan';
import type { Question } from '@/src/lib/reviewQuestions';
import styles from '../plan.module.css';

export function Feedback({ question }: { question: Question }) {
  const right = question.options.find(option => option.id === question.correctOptionId)!;
  return <>
    <strong><BidiText text={right.text} /></strong>
    <p><BidiText text={question.explanation} /></p>
    <a href={question.href} className={styles.link}><span>راجع هدف الدرس · <BidiText text={question.objective} /></span></a>
  </>;
}

export function useDeck() {
  const { store, persistent, ready } = useWorkspace();
  const [deck, setDeck] = useState<Deck | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const lock = useRef(false);
  const previous = useRef<Deck | undefined>(undefined);
  useEffect(() => {
    if (!ready) return;
    let disposed = false;
    void store.readMeta<Deck>(CARD_KEY).then(result => {
      if (disposed) return;
      previous.current = result.value;
      const current = result.status === 'ok' && readDeck(result.value);
      if (!current) setError('تعذّرت قراءة البطاقات. أعد فتح الصفحة دون تغيير السجل.');
      else setDeck(current);
    });
    return () => { disposed = true; };
  }, [ready, store]);

  async function save(next: Deck) {
    if (!deck || lock.current) return false;
    lock.current = true;
    setBusy(true);
    try {
      const result = await store.writeMeta(CARD_KEY, next, previous.current);
      if (result.status !== 'ok') {
        setError('تعذّر تحديث البطاقات أو تغيّر سجلّها. أعد فتح الصفحة ثم حاول مجددًا.');
        return false;
      }
      setError('');
      previous.current = next;
      setDeck(next);
      return true;
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }
  function add(question: Question) {
    const { key, version } = question;
    const next = removeCard(deck!, key);
    next.cards.push({ key, version, level: 0, dueDay: localDay() });
    return save(next);
  }

  return { deck, persistent, save, error, busy, add };
}

export function Cards({ pool, state }: { pool: Question[]; state: ReturnType<typeof useDeck> }) {
  const { deck, persistent, save, error, busy, add } = state;
  const [revealed, setRevealed] = useState('');
  const [paused, setPaused] = useState(true);
  const [today, setToday] = useState('');
  useEffect(() => {
    const refresh = () => setToday(localDay());
    refresh();
    window.addEventListener('focus', refresh);
    return () => window.removeEventListener('focus', refresh);
  }, []);
  const index = new Map(pool.map(q => [q.key, q]));
  const cards = deck?.cards ?? [];
  const valid = cards.filter(c => index.get(c.key)?.version === c.version);
  const due = dueCards(valid, today);
  const current = deck?.queue[0];
  const question = valid.some(c => c.key === current) ? index.get(current) : null;

  async function start() {
    if (current || await save({ ...deck, queue: due.map(c => c.key) })) setPaused(false);
  }
  async function rate(rating: Rating) {
    if (!current || current !== revealed || busy) return;
    setRevealed('');
    await save(rateFront(deck, current, rating, localDay()));
  }

  return <section className={styles.panel} aria-labelledby="cards">
    <h2 id="cards" tabIndex={-1}>بطاقاتي</h2>
    {error && <p role="alert">{error}</p>}
    {deck && <>
      <p>{persistent ? 'تُحفظ البطاقات وجولة المراجعة على هذا المتصفح خارج المشروع.' :
        'بطاقات مؤقتة. قد تفقدها عند المغادرة أو التحديث.'}</p>
      {!persistent && <Link className={styles.link} href="/projects">فعّل الحفظ المحلي من مشاريعي قبل إضافة بطاقات دائمة</Link>}
      {cards.filter(c => index.get(c.key)?.version !== c.version).map(c => {
        const item = index.get(c.key);
        return <div key={c.key}>
          {item ? <>
            <p>تغيّر محتوى البطاقة. راجع السؤال ثم أعد ضبط موعده ومستواه.</p>
            <p><BidiText text={item.prompt} /></p>
            <button className="studio-button" disabled={busy} onClick={() => {
              setRevealed('');
              void add(item);
            }}>إعادة ضبط البطاقة</button>
          </> : <p>لم يعد مرجع البطاقة متاحًا.</p>}
          <button className="studio-button secondary" disabled={busy} onClick={() => {
            setRevealed('');
            void save(removeCard(deck, c.key));
          }}>إزالة البطاقة</button>
        </div>;
      })}
      {question && !paused ? <>
        <p role="status">بقي في الجولة {deck.queue.length}</p>
        <h3><BidiText text={question.prompt} /></h3>
        <ul className="list-disc ps-5">
          {question.options.map(o => <li key={o.id}><BidiText text={o.text} /></li>)}
        </ul>
        {revealed === current ? <>
          <Feedback question={question} />
          <div className="studio-actions">
            <button className="studio-button secondary" disabled={busy} onClick={() => void rate('again')}>أعدها</button>
            <button className="studio-button" disabled={busy} onClick={() => void rate('known')}>أتقنتها</button>
          </div>
        </> : <button className="studio-button" disabled={busy} onClick={() => setRevealed(current)}>اكشف الجواب</button>}
        <button className="studio-button secondary" disabled={busy} onClick={() => {
          setPaused(true);
          setRevealed('');
        }}>توقّف مؤقتًا</button>
      </> : question || (!current && due.length) ?
        <button className="studio-button" disabled={busy} onClick={() => void start()}>
          {current ? 'استأنف مراجعة البطاقات' : 'راجع بطاقات اليوم (' + due.length + ')'}
        </button> : !current && <p role="status">لا بطاقات مستحقة اليوم. أضف سؤالًا بعد تأكيد إجابتك.</p>}
      {!!valid.length && <details>
        <summary>المواعيد المحلية ({valid.length})</summary>
        {valid.map(c => <div key={c.key}>
          <p><BidiText text={index.get(c.key)!.prompt} /></p>
          <bdi dir="ltr">{c.dueDay}</bdi>
          <button className="studio-button secondary" disabled={busy} onClick={() => {
            setRevealed('');
            void save(removeCard(deck, c.key));
          }}>إزالة البطاقة</button>
        </div>)}
      </details>}
    </>}
  </section>;
}
