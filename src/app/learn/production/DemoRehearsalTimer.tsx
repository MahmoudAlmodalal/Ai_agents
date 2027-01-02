'use client';

import { useEffect, useRef, useState } from 'react';
import { DEMO_CASE_STUDY_ID, DEMO_REHEARSAL_ID } from '@/src/lib/productionAnchors';
import { DEMO_DURATION_MS, DEMO_PHASE_END_SECONDS, DEMO_TIME_RANGES, formatDemoSeconds } from '@/src/lib/demoTiming';
import styles from './production.module.css';

type Clock = { elapsed: number; hadPause: boolean; pausedMs: number } & (
  | { status: 'idle' | 'done' }
  | { status: 'paused'; pauseStartedAt: number }
  | { status: 'running'; start: number; carried: number }
);

const idleClock: Clock = { status: 'idle', elapsed: 0, hadPause: false, pausedMs: 0 };

function updateClock(clock: Clock, now: number): Clock {
  if (clock.status !== 'running') return clock;
  const elapsed = Math.min(DEMO_DURATION_MS, clock.carried + Math.max(0, now - clock.start));
  return elapsed === DEMO_DURATION_MS ? { status: 'done', elapsed, hadPause: clock.hadPause, pausedMs: clock.pausedMs } : { ...clock, elapsed };
}

type Phase = { title: string; script: string };

export function DemoRehearsalTimer({ phases }: { phases: readonly Phase[] }) {
  const [ready, setReady] = useState(false);
  const [showCue, setShowCue] = useState(false);
  const [clock, setClock] = useState<Clock>(idleClock);
  const [confirmReset, setConfirmReset] = useState(false);
  const [pauseNow, setPauseNow] = useState(0);
  const actionButton = useRef<HTMLButtonElement>(null);
  const resetButton = useRef<HTMLButtonElement>(null);
  const cancelResetButton = useRef<HTMLButtonElement>(null);
  const running = clock.status === 'running';
  const paused = clock.status === 'paused';
  const done = clock.status === 'done';
  const phase = DEMO_PHASE_END_SECONDS.findIndex(end => clock.elapsed < end * 1000);
  const currentPhase = phases[phase];
  const nextPhase = phase >= 0 ? phases[phase + 1] : undefined;
  const remaining = formatDemoSeconds(Math.ceil((DEMO_DURATION_MS - clock.elapsed) / 1000));
  const phaseRemaining = phase === -1 ? null : formatDemoSeconds(Math.ceil((DEMO_PHASE_END_SECONDS[phase] * 1000 - clock.elapsed) / 1000));
  const action = running ? 'وقّف مؤقتًا' : done ? 'ابدأ من جديد' : clock.status === 'paused' ? 'كمّل التدريب' : 'ابدأ التدريب';
  // Export the timer reading only, never the learner's worksheet or an inferred
  // presentation result. A new attempt/reset removes this local download.
  const rehearsalNote = done ? [
    '# قراءة مؤقّت التدريب المحلي',
    '',
    `- وقت العدّ المنقضي: ${formatDemoSeconds(Math.floor(clock.elapsed / 1000))} (دقائق:ثوانٍ)`,
    `- هل توقّف العدّ مؤقتًا؟ ${clock.hadPause ? 'نعم' : 'لا'}`,
    `- مجموع وقت التوقّف خارج العدّ: ${formatDemoSeconds(Math.floor(clock.pausedMs / 1000))} (دقائق:ثوانٍ)`,
    '- ما عُرض فعلًا: [دوّن ملاحظتك يدويًا]',
    '- ما لم يُعرض أو يُفحص: [دوّن الحدود يدويًا]',
    '',
    'هاي قراءة المؤقّت وحده، مش دليل نجاح للعرض أو للحفظ أو لتنفيذ كل الخطوات.',
    'لا تُسجّل تلقائيًا في قالب دراسة الحالة، وما بتشمل نص العرض أو بيانات المشروع.',
    '',
  ].join('\n') : null;

  useEffect(() => setReady(true), []);
  useEffect(() => {
    if (confirmReset) cancelResetButton.current?.focus();
  }, [confirmReset]);
  useEffect(() => {
    if (!running && !paused) return;
    const tick = () => {
      const now = performance.now();
      if (paused) setPauseNow(now);
      else setClock(current => updateClock(current, now));
    };
    if (paused) tick();
    const syncAfterVisibilityChange = () => {
      if (document.visibilityState === 'visible') tick();
    };
    const timer = window.setInterval(tick, 200);
    window.addEventListener('focus', tick);
    document.addEventListener('visibilitychange', syncAfterVisibilityChange);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener('focus', tick);
      document.removeEventListener('visibilitychange', syncAfterVisibilityChange);
    };
  }, [running, paused]);

  function toggle() {
    setConfirmReset(false);
    const now = performance.now();
    setClock(current => {
      if (current.status === 'running') {
        const updated = updateClock(current, now);
        return updated.status === 'done' ? updated : {
          status: 'paused', elapsed: updated.elapsed, hadPause: true, pausedMs: updated.pausedMs, pauseStartedAt: now,
        };
      }
      if (current.status === 'paused') {
        return {
          status: 'running', elapsed: current.elapsed, start: now, carried: current.elapsed,
          hadPause: true, pausedMs: current.pausedMs + Math.max(0, now - current.pauseStartedAt),
        };
      }
      return { ...idleClock, status: 'running', start: now, carried: 0 };
    });
  }

  function cancelReset() {
    setConfirmReset(false);
    resetButton.current?.focus({ preventScroll: true });
  }

  function resetClock() {
    setConfirmReset(false);
    setClock(idleClock);
    actionButton.current?.focus({ preventScroll: true });
  }

  return <section className={`${styles.traceTakeaways} no-print`} aria-labelledby={DEMO_REHEARSAL_ID}
    onKeyDown={event => {
      if (event.key !== 'Enter' || !event.repeat || event.nativeEvent.isComposing ||
          event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      // Holding Enter must not toggle the clock again or activate the newly focused reset control.
      if (event.target instanceof HTMLElement && event.target.closest('button')) event.preventDefault();
    }}>
    <h3 id={DEMO_REHEARSAL_ID} tabIndex={-1} className={`${styles.jumpTarget} font-bold`}>مؤقّت التدريب على العرض</h3>
    <p>شغّله لما تكون جاهز تجرّب العرض. ما بيسجّل صوتك أو بيحفظ نتيجة التدريب.</p>
    <p className="text-sm">التنقّل لتبويب ثاني ما بوقّف التدريب. إذا بدك توقف العدّ، اضغط «وقّف مؤقتًا» قبل ما تطلع.</p>
    <p className="text-sm">الوقت بيضلّ في الصفحة المفتوحة بس. لو فتحت نفس الرابط بتبويب جديد، بتلاقي مؤقّت جديد مش شغّال. ولو حدّثت الصفحة الأصلية، وقت المحاولة الحالية ما برجع. دوّن الوقت اللي بدك تحتفظ فيه قبل التحديث.</p>
    <p className="text-sm">إذا غادرت المحاضرة لمرجع في نفس التبويب، الرجوع لقراءة الأمثلة ما بيرجع وقت التدريب أو التلميح. دوّن وقتك قبل ما تغادر، أو افتح المرجع بتبويب جديد إذا بدك تضلّ المحاولة مفتوحة.</p>
    <details className={styles.releaseAnswer}>
      <summary className={styles.jumpTarget}>شو أجهّز قبل ما أشغّل المؤقّت؟</summary>
      <ol className="list-decimal space-y-2 ps-5">
        <li><strong>نقطة البداية:</strong> افتح الرحلة على النسخة اللي بدك تعرضها، وجهّز مدخلًا اصطناعيًا معروفًا. حدّد أول خطوة وآخر نتيجة رح تشوفها، بدل ما تبدأ من شاشة النتيجة وتقول إنك جرّبت الرحلة.</li>
        <li><strong>دليل واحد:</strong> افتح الموضع الدقيق بالتقرير المرتبط بالنسخة والمحاولة قبل ما تبدأ. إذا الدليل لسه مش جاهز، حضّر جملة تقول شو ما فحصته بدل ادعاء إن الفحص نجح.</li>
        <li><strong>بديل واضح:</strong> جهّز تسجيلًا سابقًا أو لقطات مصرّح بمشاركتها. إذا استخدمتها، قل إنها من تجربة سابقة؛ ما تعرضها كتأكيد على محاولة العرض الحي.</li>
      </ol>
      <div className={styles.actions}>
        <a href="#demo-pin-evidence" className={styles.secondary}>راجع كيف تحدّد موضع الدليل</a>
        <a href="#demo-older-recording" className={styles.secondary}>راجع كيف تذكر مصدر التسجيل</a>
      </div>
      <p>هاي خطوات تجهيز فقط؛ فتح الأمثلة ما بيشغّل المؤقّت ولا بيسجّل نتيجة.</p>
    </details>
    {!ready ? <p>المؤقّت يحتاج JavaScript. <a className={styles.secondary} href="#three-minute-demo">ارجع للتقسيم الزمني المكتوب</a></p> : <>
      <dl className="mt-2 flex flex-wrap gap-x-6 gap-y-1" aria-label="أوقات التدريب">
        <div role="timer" aria-live="off"><dt className="inline">المتبقّي للعرض كاملًا: </dt><dd className="inline"><bdi dir="ltr" className="font-mono tabular-nums">{remaining}</bdi></dd></div>
        {phaseRemaining !== null && <div aria-live="off"><dt className="inline">المتبقّي للجزء الحالي: </dt><dd className="inline"><bdi dir="ltr" className="font-mono tabular-nums">{phaseRemaining}</bdi></dd></div>}
        {clock.status === 'paused' && <div className="w-full">
          <dt className="inline">وقت التدريب المنقضي (بدون التوقّف): </dt>
          <dd className="inline font-bold"><bdi dir="ltr" className="font-mono tabular-nums">{formatDemoSeconds(Math.floor(clock.elapsed / 1000))}</bdi></dd>
        </div>}
        {clock.status === 'paused' && <div className="w-full" aria-live="off">
          <dt className="inline">مجموع وقت التوقّف حتى هسّا: </dt>
          <dd className="inline"><bdi dir="ltr" className="font-mono tabular-nums">{formatDemoSeconds(Math.floor((clock.pausedMs + Math.max(0, pauseNow - clock.pauseStartedAt)) / 1000))}</bdi>
            <span className="block text-xs">هذا الوقت خارج عدّ الثلاث دقائق، ويشمل التوقفات السابقة والحالية.</span>
          </dd>
        </div>}
      </dl>
      <p role="status" className="font-bold">
        {done ? 'خلصت الثلاث دقائق.' : running ? `الآن: ${currentPhase?.title}` : clock.status === 'paused' ? `متوقف مؤقتًا عند: ${currentPhase?.title}` : 'المؤقّت لسه ما بلّش.'}
      </p>
      <div className={styles.actions}>
        <button ref={actionButton} type="button" className={styles.primary} onClick={toggle}>{action}</button>
        {clock.status !== 'idle' && <button ref={resetButton} type="button" className={styles.secondary}
          aria-expanded={confirmReset} aria-controls="demo-reset-confirmation" onClick={() => {
            if (confirmReset) cancelReset();
            else setConfirmReset(true);
          }}>صفّر المؤقّت</button>}
        <button type="button" className={styles.secondary} aria-pressed={showCue} aria-controls="demo-rehearsal-cue"
          onClick={() => setShowCue(value => !value)}>اعرض تلميح الجزء الحالي</button>
      </div>
      <div id="demo-reset-confirmation" hidden={!confirmReset} role="group" aria-labelledby="demo-reset-title" aria-describedby="demo-reset-scope"
        className="mt-3 rounded-xl border border-current p-3 text-sm"
        onKeyDown={event => {
          if (event.key !== 'Escape' || event.nativeEvent.isComposing) return;
          event.preventDefault();
          cancelReset();
        }}>
        <p id="demo-reset-title" className="font-bold">تصفّر مؤقّت التدريب؟</p>
        <p id="demo-reset-scope">التأكيد برجع المؤقّت لـ٣:٠٠ وبيحذف وقت المحاولة الحالية. فتح هالسؤال لحاله ما بيوقّف العدّ ولا بيغيّره.</p>
        <div className={styles.actions}>
          <button type="button" ref={cancelResetButton} className={styles.secondary} onClick={cancelReset}>لا، خلي الوقت</button>
          <button type="button" className={styles.secondary} onClick={resetClock}>أكّد التصفير</button>
        </div>
      </div>
      {done && <div className="mt-3 rounded-xl border border-current p-3 text-sm">
        <h4 className="font-bold">راجع التدريب قبل العرض</h4>
        <p>اكتب شو قدرت تعرضه فعليًا، وشو ضل خارج الوقت. اختَر جزءًا واحدًا تختصره بالمحاولة الجاية، أو اذكر بوضوح إنك ما عرضته بدل ما تحسبه ضمن العرض.</p>
        {clock.hadPause
          ? <>
            <p>وقّفت العدّ أثناء هالتدريب. الثلاث دقائق هون وقت العدّ فقط؛ وقت التوقّف مش محسوب. إذا بدك تتأكّد إن العرض بينفع بثلاث دقائق متواصلة، جرّبه مرة ثانية بدون ما توقّف العدّ.</p>
            <p className="mt-1 font-bold">مجموع وقت التوقّف خارج العدّ: <bdi dir="ltr" className="font-mono tabular-nums">{formatDemoSeconds(Math.floor(clock.pausedMs / 1000))}</bdi> <span className="font-normal">(دقائق:ثوانٍ)</span></p>
          </>
          : <p>العدّ مشي بدون ما توقّفه. إذا سكتّ أو انشغلت خلاله، المؤقّت ما بيقدر يعرف؛ وثّق شو عرضت فعلًا.</p>}
        <p>انتهاء المؤقّت ما بيثبت إنك عرضت كل الخطوات. ما انكتب شي تلقائيًا في القالب.</p>
        <div className={styles.actions}>
          <a href={`#${DEMO_CASE_STUDY_ID}`} className={styles.secondary}>افتح قالب العرض لتدوّن ملاحظاتك</a>
          {rehearsalNote && <a href={`data:text/plain;charset=utf-8,${encodeURIComponent(rehearsalNote)}`}
            download="demo-rehearsal-timer-note.md" className={`${styles.secondary} min-w-0 max-w-full flex-wrap`}
            aria-describedby="demo-rehearsal-note-scope">نزّل قراءة المؤقّت فقط <bdi dir="ltr" className="min-w-0 max-w-full [overflow-wrap:anywhere]">demo-rehearsal-timer-note.md</bdi></a>}
        </div>
        <p id="demo-rehearsal-note-scope" className="mt-1 text-xs">ملف اختياري من قراءة المؤقّت الحالية، بدون نص العرض أو بيانات المشروع. نزّله قبل التصفير إذا بدك تحتفظ بالوقت. لا يعدّل قالب دراسة الحالة ولا يثبت نتيجة العرض.</p>
      </div>}
      <aside id="demo-rehearsal-cue" aria-label="تلميح من المثال" hidden={!showCue} className="mt-3 rounded-xl border border-current p-3 text-sm">
        {currentPhase ? <>
          <p className="font-bold">{clock.status === 'idle' ? 'أول جزء عند البدء:' : 'مثال للجزء الحالي:'} {currentPhase.title} <bdi dir="ltr">{DEMO_TIME_RANGES[phase]}</bdi></p>
          <p>{currentPhase.script}</p>
          {nextPhase
            ? <p className="mt-2"><strong>الجزء التالي:</strong> {nextPhase.title}، عند <bdi dir="ltr">{formatDemoSeconds(DEMO_PHASE_END_SECONDS[phase])}</bdi> من وقت العرض.</p>
            : <p className="mt-2">هذا آخر جزء قبل نهاية الثلاث دقائق.</p>}
        </> : <p>انتهى التدريب. ابدأ من جديد إذا بدك تراجع الأجزاء.</p>}
      </aside>
      <ol aria-label="ترتيب أجزاء التدريب" className="mt-3 grid gap-2 sm:grid-cols-2">
        {phases.map(({ title }, index) => {
          const active = clock.status !== 'idle' && phase === index;
          const previous = done || (clock.status !== 'idle' && index < phase);
          const label = active ? (running ? 'الجزء الحالي' : 'متوقّف هون')
            : previous ? 'مرّ وقته' : clock.status === 'idle' && index === 0 ? 'عند البدء' : 'لاحقًا';
          return <li key={title} aria-current={active ? 'step' : undefined}
            className={`min-w-0 rounded-lg border px-3 py-2 text-sm ${active ? 'border-current bg-[var(--bg-surface)]' : 'border-[var(--border-color)]'}`}>
            <span className="block font-bold">{title}</span>
            <span className="text-xs">{label} · <bdi dir="ltr" className="whitespace-nowrap tabular-nums">{DEMO_TIME_RANGES[index]}</bdi></span>
          </li>;
        })}
      </ol>
    </>}
  </section>;
}
