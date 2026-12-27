'use client';

import { useEffect, useRef, useState } from 'react';
import { BidiText } from '@/src/components/BidiText';
import { type Start } from '@/src/data/placement';
import {
  buildStudyPlan, DURATIONS, localDay, readStudyPlan, STUDY_PLAN_KEY, WEEK,
  type Lesson, type Plan, type Preferences,
} from '@/src/lib/studyPlan';
import { Placement } from './Placement';
import styles from './plan.module.css';

export function Planner({ starts, lessons }: { starts: Start[]; lessons: Lesson[] }) {
  const [settings, setSettings] = useState<Preferences>({
    start: '', stage: '01', weekdays: [0, 1, 2, 3, 4], minutes: 90, duration: 30,
  });
  const [plan, setPlan] = useState<Plan | null>(null);
  const [today, setToday] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const previous = useRef<string | null>(null);
  const saving = useRef(false);
  const heading = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    const refresh = () => setToday(localDay());
    refresh();
    window.addEventListener('focus', refresh);
    try {
      const raw = localStorage.getItem(STUDY_PLAN_KEY);
      const prior = readStudyPlan(raw, lessons);
      previous.current = raw;
      if (prior) {
        setPlan(prior);
        setSettings(prior.settings);
        saving.current = true;
        setNotice('استأنفت خطتك المحفوظة على هذا المتصفح.');
      } else setSettings(last => ({ ...last, start: localDay() }));
    } catch {
      setSettings(last => ({ ...last, start: localDay() }));
      setNotice('تعذّرت قراءة الخطة. يمكنك معاينة خطة مؤقتة وتنزيلها دون تغيير السجل السابق.');
    }
    return () => window.removeEventListener('focus', refresh);
  }, [lessons]);

  function persist(next: Plan) {
    try {
      if (previous.current !== localStorage.getItem(STUDY_PLAN_KEY)) {
        saving.current = false;
        setNotice('تغيّرت الخطة أو تعذّرت قراءتها. نزّل المعاينة ثم أعد تحميل الصفحة قبل الحفظ.');
        return;
      }
      const raw = JSON.stringify(next);
      localStorage.setItem(STUDY_PLAN_KEY, raw);
      previous.current = raw;
      saving.current = true;
      setNotice('حُفظت الخطة وتعديلات الإنجاز في هذا المتصفح.');
    } catch {
      saving.current = false;
      setNotice('تعذّر الحفظ. نزّل المعاينة النصية للاحتفاظ بخطتك.');
    }
  }

  function update(next: Plan) {
    setPlan(next);
    if (saving.current) persist(next);
  }

  function preview() {
    const completed = plan?.completed ?? [];
    const next: Plan = { version: 1, settings, completed, excluded: completed };
    try {
      buildStudyPlan(lessons, next, today);
      setError('');
      // A calendar change remains a preview until explicitly saved.
      saving.current = false;
      setNotice('معاينة مؤقتة. اختر الحفظ للاحتفاظ بالخطة والإنجاز عند العودة.');
      setPlan(next);
    } catch (err) {
      setError((err as Error).message);
    }
  }

  const schedule = plan && buildStudyPlan(lessons, plan, today);
  const first = schedule?.days.find(d => d.lessons.some(l => !plan.completed.includes(l.href)));
  const text = schedule && [
    'خطة التعلّم · ' + plan.settings.start + ' — ' + schedule.end,
    ...lessons.filter(l => plan.excluded.includes(l.href)).map(l => '✓ ' + l.title + ' ' + l.href),
    ...schedule.days.flatMap(d => [
      d.day + ' · ' + d.load + ' دقيقة',
      ...d.lessons.map(l => (plan.completed.includes(l.href) ? '✓ ' : '□ ') + l.title + ' ' + l.href),
    ]),
  ].join('\n');

  return <>
    <Placement starts={starts} choose={stage => {
      setSettings(last => ({ ...last, stage }));
      heading.current?.focus();
    }} />
    <section className={styles.panel} aria-labelledby="today">
      <h2 id="today" ref={heading} tabIndex={-1}>خطة اليوم</h2>
      <p>اختر نقطة بداية وأيام الدراسة. سنرتّب الدروس والتطبيقات حتى آخر محاضرة إنتاج. أي درس متاح متى شئت.</p>
      <form onSubmit={event => { event.preventDefault(); preview(); }}>
        <div className={styles.settings}>
          <label>ابدأ من
            <select value={settings.stage} onChange={e => setSettings({ ...settings, stage: e.target.value })}>
              {starts.map(s => <option key={s.stage} value={s.stage}>{s.title}</option>)}
            </select>
          </label>
          <label>تاريخ البداية
            <input type="date" dir="ltr" value={settings.start} onChange={e => setSettings({ ...settings, start: e.target.value })} />
          </label>
          <label>المدة
            <select value={settings.duration} onChange={e => setSettings({ ...settings, duration: Number(e.target.value) })}>
              {DURATIONS.map(n => <option key={n} value={n}>{n} يومًا</option>)}
            </select>
          </label>
          <label>الدقائق المتاحة في يوم الدراسة
            <input type="number" dir="ltr" value={settings.minutes || ''} onChange={e => setSettings({ ...settings, minutes: Number(e.target.value) })} />
          </label>
        </div>
        <fieldset>
          <legend>أيام الدراسة</legend>
          <div className="flex flex-wrap gap-x-5">
            {WEEK.map((day, i) => <label key={day}>
              <input type="checkbox" checked={settings.weekdays.includes(i)} onChange={e => setSettings({
                ...settings, weekdays: e.target.checked ? [...settings.weekdays, i] : settings.weekdays.filter(d => d !== i),
              })} />{day}
            </label>)}
          </div>
        </fieldset>
        <button className="studio-button mt-4" disabled={!today}>{plan ? 'أعد جدولة المتبقي' : 'عاين الخطة'}</button>
        {error && <p role="alert">{error}</p>}
      </form>
      <p className="mt-4" role="status">{notice}</p>
      {schedule && <>
        <p>من <bdi dir="ltr">{plan.settings.start}</bdi> حتى <bdi dir="ltr">{schedule.end}</bdi> · {schedule.total} دقيقة تقديرية · بقي {schedule.remaining.length} درسًا وتطبيقًا.</p>
        <p>نضيف 15 دقيقة للعمل إلى وقت قراءة الدرس، ونعطي التطبيق 30 دقيقة ومحاضرة الإنتاج 120 دقيقة.</p>
        {schedule.overloaded > 0 && <p className="font-bold">يتجاوز العبء وقتك في {schedule.overloaded} من أيام الخطة. جرّب مدة أطول أو زد وقت الدراسة.</p>}
        {schedule.expired && <p>انتهت المدة وبقيت دروس. اختر تاريخ بداية جديدًا وأعد جدولة المتبقي.</p>}
        {first ? <a className={styles.link} href={'#day-' + first.day}>
          {first.day < today ? 'عوّض أول يوم فاتك' : first.day === today ? 'تابع دروس اليوم' : 'أول يوم قادم'} <bdi dir="ltr">{first.day}</bdi>
        </a> : <p>أنهيت كل ما في خطتك.</p>}
        <p>حدّد «أنجزت» بنفسك. فتح الرابط لا يغيّر الإنجاز. بعد الحفظ تُحفظ علامات الإنجاز تلقائيًا لهذه الخطة فقط.</p>
        <div className="studio-actions">
          <button className="studio-button" onClick={() => persist(plan)}>احفظ الخطة على هذا المتصفح</button>
          <a className="studio-button secondary" download="study-plan.txt"
            href={'data:text/plain;charset=utf-8,' + encodeURIComponent(text)}>تنزيل الخطة نصيًا</a>
        </div>
        {plan.excluded.length > 0 && <details><summary>أنجزت قبل إعادة الجدولة ({plan.excluded.length})</summary>
          {lessons.filter(l => plan.excluded.includes(l.href)).map(l => <a key={l.href} className={styles.link} href={l.href}><BidiText text={l.title} /></a>)}
        </details>}
      </>}
    </section>
    {schedule?.days.map(d => <section key={d.day} className={styles.panel}>
      <h2 id={'day-' + d.day}>{WEEK[new Date(d.day).getUTCDay()]} <bdi dir="ltr">{d.day}</bdi> · {d.load} دقيقة</h2>
      {d.lessons.map(lesson => <div className={styles.day} key={lesson.href}>
        <a className={styles.link} href={lesson.href}><span><BidiText text={lesson.title} /></span></a>
        <label><input type="checkbox" checked={plan.completed.includes(lesson.href)}
          onChange={e => update({ ...plan, completed: e.target.checked
            ? [...plan.completed, lesson.href] : plan.completed.filter(id => id !== lesson.href) })} />
          أنجزت<span className="sr-only"> {lesson.title}</span>
        </label>
      </div>)}
    </section>)}
  </>;
}
