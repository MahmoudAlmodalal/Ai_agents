'use client';

import { useEffect, useRef, useState } from 'react';
import { DEMO_REHEARSAL_ID } from '@/src/lib/productionAnchors';
import { DEMO_DURATION_MS, DEMO_PHASE_END_SECONDS, formatDemoSeconds } from '@/src/lib/demoTiming';
import styles from './production.module.css';

type Clock = { elapsed: number; run: { start: number; carried: number } | null };

function updateClock(clock: Clock, now: number): Clock {
  if (!clock.run) return clock;
  const elapsed = Math.min(DEMO_DURATION_MS, clock.run.carried + Math.max(0, now - clock.run.start));
  return { elapsed, run: elapsed === DEMO_DURATION_MS ? null : clock.run };
}

export function DemoRehearsalTimer({ phases }: { phases: readonly string[] }) {
  const [ready, setReady] = useState(false);
  const [clock, setClock] = useState<Clock>({ elapsed: 0, run: null });
  const actionButton = useRef<HTMLButtonElement>(null);
  const running = clock.run !== null;
  const done = clock.elapsed === DEMO_DURATION_MS;
  const phase = DEMO_PHASE_END_SECONDS.findIndex(end => clock.elapsed < end * 1000);
  const remaining = formatDemoSeconds(Math.ceil((DEMO_DURATION_MS - clock.elapsed) / 1000));
  const action = running ? 'وقّف مؤقتًا' : done ? 'ابدأ من جديد' : clock.elapsed > 0 ? 'كمّل التدريب' : 'ابدأ التدريب';

  useEffect(() => setReady(true), []);
  useEffect(() => {
    if (!running) return;
    const tick = () => {
      const now = performance.now();
      setClock(current => updateClock(current, now));
    };
    const timer = window.setInterval(tick, 200);
    window.addEventListener('focus', tick);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener('focus', tick);
    };
  }, [running]);

  function toggle() {
    const now = performance.now();
    setClock(current => {
      if (current.run) return { ...updateClock(current, now), run: null };
      const carried = current.elapsed === DEMO_DURATION_MS ? 0 : current.elapsed;
      return { elapsed: carried, run: { start: now, carried } };
    });
  }

  return <section className={`${styles.traceTakeaways} no-print`} aria-labelledby={DEMO_REHEARSAL_ID}>
    <h3 id={DEMO_REHEARSAL_ID} tabIndex={-1} className={`${styles.jumpTarget} font-bold`}>مؤقّت التدريب على العرض</h3>
    <p>شغّله لما تكون جاهز تجرّب العرض. ما بيسجّل صوتك أو بيحفظ نتيجة التدريب.</p>
    {!ready ? <p>المؤقّت يحتاج JavaScript. <a className={styles.secondary} href="#three-minute-demo">ارجع للتقسيم الزمني المكتوب</a></p> : <>
      <p className="mt-2" role="timer" aria-live="off">الوقت المتبقّي: <bdi dir="ltr" className="font-mono tabular-nums">{remaining}</bdi></p>
      <p role="status" className="font-bold">
        {done ? 'خلصت الثلاث دقائق.' : running ? `الآن: ${phases[phase]}` : clock.elapsed > 0 ? `متوقف مؤقتًا عند: ${phases[phase]}` : 'المؤقّت لسه ما بلّش.'}
      </p>
      <div className={styles.actions}>
        <button ref={actionButton} type="button" className={styles.primary} onClick={toggle}>{action}</button>
        {clock.elapsed > 0 && <button type="button" className={styles.secondary} onClick={() => {
          setClock({ elapsed: 0, run: null });
          actionButton.current?.focus();
        }}>صفّر المؤقّت</button>}
      </div>
    </>}
  </section>;
}
