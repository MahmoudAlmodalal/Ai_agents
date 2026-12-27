export const PLAN_KEY = 'ai-agents:study-plan:v1';
export const DURATIONS = [30, 60, 90];

export interface PlanLesson {
  stage: string;
  href: string;
  title: string;
  minutes: number;
  type: 'درس' | 'تطبيق' | 'إنتاج';
}

export interface StudyPlan {
  stage: string;
  start: string;
  duration: number;
  weekdays: number[];
  minutes: number;
  completed: string[];
  // Snapshot at the last explicit reschedule. Checking today's lesson must
  // not move tomorrow's work into today's slot.
  completedAtStart: string[];
}

export interface StudyDay {
  date: string;
  lessons: PlanLesson[];
  minutes: number;
}

export function localDay(now: Date) {
  return [now.getFullYear(), String(now.getMonth() + 1).padStart(2, '0'), String(now.getDate()).padStart(2, '0')].join('-');
}

// Use UTC only as a calendar for day arithmetic. The input is the learner’s
// civil date, never a converted timestamp or an instant in the browser's zone.
function calendarDay(date: string) {
  if (typeof date !== 'string' || !/^[1-9]\d{3}-\d{2}-\d{2}$/.test(date) || date > '9999-10-01') return null;
  const value = new Date(date + 'T00:00:00Z');
  return Number.isFinite(value.valueOf()) && value.toISOString().slice(0, 10) === date ? value : null;
}

export function studyPlanError(plan: StudyPlan, catalog: PlanLesson[]) {
  if (!plan || !catalog.some(lesson => lesson.stage === plan.stage)) return 'اختر مرحلة متاحة.';
  if (!calendarDay(plan.start)) return 'اختر تاريخ بداية صالحًا.';
  if (!DURATIONS.includes(plan.duration)) return 'اختر 30 أو 60 أو 90 يومًا.';
  if (!Array.isArray(plan.weekdays) || !plan.weekdays.length ||
      new Set(plan.weekdays).size !== plan.weekdays.length ||
      !plan.weekdays.every(day => Number.isInteger(day) && day >= 0 && day <= 6)) return 'اختر يومًا واحدًا على الأقل للدراسة.';
  if (!Number.isInteger(plan.minutes) || plan.minutes < 10 || plan.minutes > 480) return 'حدّد من 10 إلى 480 دقيقة في اليوم.';
  if (!Array.isArray(plan.completed) || new Set(plan.completed).size !== plan.completed.length ||
      !plan.completed.every(href => catalog.some(lesson => lesson.href === href))) return 'تعذّر قراءة الإنجاز المحفوظ.';
  if (!Array.isArray(plan.completedAtStart) || plan.completedAtStart.length > plan.completed.length ||
      !plan.completedAtStart.every(href => plan.completed.includes(href))) return 'تعذّر قراءة بداية الجدول.';
  return '';
}

export function readStudyPlan(raw: string, catalog: PlanLesson[]): StudyPlan | null {
  try {
    const plan = JSON.parse(raw);
    if (plan?.version !== 1 || studyPlanError(plan, catalog)) return null;
    const { stage, start, duration, weekdays, minutes, completed, completedAtStart } = plan;
    return { stage, start, duration, weekdays, minutes, completed, completedAtStart };
  } catch { return null; }
}

export function buildStudyPlan(plan: StudyPlan, catalog: PlanLesson[], today: string) {
  const error = studyPlanError(plan, catalog);
  if (error) throw new RangeError(error);
  const date = calendarDay(plan.start)!;
  const days: StudyDay[] = [];
  for (let offset = 0; offset < plan.duration; offset++) {
    if (offset) date.setUTCDate(date.getUTCDate() + 1);
    if (plan.weekdays.includes(date.getUTCDay())) {
      days.push({ date: date.toISOString().slice(0, 10), lessons: [], minutes: 0 });
    }
  }
  const end = date.toISOString().slice(0, 10);
  const scope = catalog.slice(catalog.findIndex(lesson => lesson.stage === plan.stage));
  const remaining = scope.filter(lesson => !plan.completed.includes(lesson.href));
  const total = remaining.reduce((sum, lesson) => sum + lesson.minutes, 0);
  const assignedLessons = scope.filter(lesson => !plan.completedAtStart.includes(lesson.href));
  const scheduledTotal = assignedLessons.reduce((sum, lesson) => sum + lesson.minutes, 0);
  // Spread the remaining workload over selected days. Never split a lesson.
  let assigned = 0;
  for (const lesson of assignedLessons) {
    const index = Math.min(days.length - 1, Math.floor(days.length * assigned / scheduledTotal));
    assigned += lesson.minutes;
    if (plan.completed.includes(lesson.href)) continue;
    days[index].lessons.push(lesson);
    days[index].minutes += lesson.minutes;
  }
  const schedule = days.filter(day => day.lessons.length > 0);
  return {
    schedule, end, total, remaining,
    completedCount: scope.length - remaining.length,
    expired: end < today && remaining.length > 0,
    overdue: schedule.filter(day => day.date < today).length,
    overload: schedule.filter(day => day.minutes > plan.minutes).length,
    deficit: Math.max(0, total - days.length * plan.minutes),
  };
}

export function planText(plan: StudyPlan, catalog: PlanLesson[], today: string, origin: string) {
  const { schedule, end } = buildStudyPlan(plan, catalog, today);
  return [
    'خطة الدراسة من ' + plan.start + ' إلى ' + end,
    ...schedule.flatMap(day => [
      '', day.date + ' · ' + day.minutes + ' دقيقة',
      ...day.lessons.map(lesson => lesson.type + ' · ' + lesson.title + '\n' + origin + lesson.href),
    ]),
    '', 'ما أنجزته في كل المراحل',
    ...catalog.filter(lesson => plan.completed.includes(lesson.href)).map(lesson => lesson.title),
  ].join('\n');
}
