export const STUDY_PLAN_KEY = 'ai-agents.study-plan.v1';
export const DURATIONS = [30, 60, 90] as const;
export const WEEK = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
export type Lesson = { stage: string; href: string; title: string; minutes: number };
export type Preferences = { stage: string; start: string; weekdays: number[]; duration: number; minutes: number };
export type Plan = {
  version: 1;
  settings: Preferences;
  // Only explicit completions at the time of rescheduling are excluded from the new calendar.
  excluded: string[];
  completed: string[];
};

export function localDay(now = new Date()) {
  return [now.getFullYear(), now.getMonth() + 1, now.getDate()].map(n => String(n).padStart(2, '0')).join('-');
}

export function validDay(day: string) {
  return typeof day === 'string' && /^\d{4}-\d\d-\d\d$/.test(day) &&
    Number.isFinite(Date.parse(day)) && new Date(day).toISOString().slice(0, 10) === day;
}

// Calendar labels are device-local. Use UTC only for arithmetic on these labels to avoid DST shifts.
export function addDays(day: string, count: number) {
  const date = new Date(day);
  date.setUTCDate(date.getUTCDate() + count);
  return date.toISOString().slice(0, 10);
}

function checkSettings({ start, duration, weekdays, minutes, stage }: Preferences, lessons: Lesson[]) {
  if (!validDay(start) || start > '9999-09-30' || !DURATIONS.some(n => duration === n) ||
      !Number.isInteger(minutes) || minutes < 1 || minutes > 1440 || !lessons.some(l => l.stage === stage))
    throw Error('راجع تاريخ البداية والمرحلة والمدة والدقائق المتاحة.');
  if (!Array.isArray(weekdays) || !weekdays.length || new Set(weekdays).size !== weekdays.length ||
      !weekdays.every(n => Number.isInteger(n) && n >= 0 && n < 7))
    throw Error('اختر يوم دراسة واحدًا على الأقل.');
}

export function readStudyPlan(raw: string | null, lessons: Lesson[]): Plan | null {
  if (raw === null) return null;
  const plan = JSON.parse(raw) as Plan;
  const known = new Set(lessons.map(l => l.href));
  const valid = (ids: string[]) => Array.isArray(ids) && new Set(ids).size === ids.length && ids.every(id => known.has(id));
  if (plan?.version !== 1 || !valid(plan.completed) || !valid(plan.excluded) ||
      !plan.excluded.every(id => plan.completed.includes(id))) throw Error('تعذّرت قراءة الخطة السابقة.');
  checkSettings(plan.settings, lessons);
  return plan;
}

export function buildStudyPlan(lessons: Lesson[], plan: Plan, today: string) {
  checkSettings(plan.settings, lessons);
  const { start, duration, weekdays, stage, minutes } = plan.settings;
  const dates = Array.from({ length: duration }, (_, i) => addDays(start, i))
    .filter(day => weekdays.includes(new Date(day).getUTCDay()));
  const items = lessons.slice(lessons.findIndex(l => l.stage === stage))
    .filter(l => !plan.excluded.includes(l.href));
  const days = dates.map(day => ({ day, lessons: [] as Lesson[], load: 0 }));
  items.forEach((lesson, index) => {
    const target = days[Math.floor(index * days.length / items.length)];
    target.lessons.push(lesson);
    target.load += lesson.minutes;
  });
  const remaining = items.filter(l => !plan.completed.includes(l.href));
  const end = addDays(start, duration - 1);
  return {
    days: days.filter(d => d.lessons.length > 0), end, remaining,
    expired: today > end && remaining.length > 0,
    total: items.reduce((sum, l) => sum + l.minutes, 0),
    overloaded: days.filter(d => d.load > minutes).length,
  };
}
