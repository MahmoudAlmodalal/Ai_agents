import assert from 'node:assert/strict';
import test from 'node:test';
import { studyCatalog } from './studyCatalog';
import { DURATIONS, addDays, buildStudyPlan, localDay, readStudyPlan, type Plan } from './studyPlan';

const lessons = studyCatalog();
const initial: Plan = {
  version: 1, excluded: [], completed: [],
  settings: { start: '2024-02-15', duration: 30, stage: '01', weekdays: [0, 2, 5], minutes: 30 },
};

test('all dates respect local weekdays, each item appears once in order including practices', () => {
  for (const duration of DURATIONS) {
    const plan = { ...initial, settings: { ...initial.settings, duration } };
    const { days, overloaded, total } = buildStudyPlan(lessons, plan, '2024-02-16');
    assert.ok(days.every(d => initial.settings.weekdays.includes(new Date(d.day).getUTCDay())));
    assert.deepEqual(days.flatMap(d => d.lessons), lessons);
    assert.equal(new Set(lessons.map(l => l.href)).size, 58 + 12 + 7);
    assert.equal(lessons[0].href, '/learn/practice/ai-project-plan');
    assert.equal(lessons[3].href, '/learn/practice/user-interviews');
    assert.ok(overloaded > 0 && total > 0);
  }
  assert.throws(() => buildStudyPlan(lessons, { ...initial, settings: { ...initial.settings, weekdays: [] } }, '2024-02-16'));
});

test('local day, leap day and daylight saving transitions do not change calendar arithmetic', () => {
  const old = process.env.TZ;
  try {
    const date = new Date('2024-03-10T02:00:00Z');
    for (const [zone, day] of [['America/New_York', '2024-03-09'], ['Asia/Tokyo', '2024-03-10']]) {
      process.env.TZ = zone;
      assert.equal(localDay(date), day);
      assert.equal(addDays('2024-02-28', 1), '2024-02-29');
      assert.equal(addDays('2024-03-10', 1), '2024-03-11');
    }
  } finally {
    if (old) process.env.TZ = old;
    else delete process.env.TZ;
  }
});

test('expired plans retain explicit completions and reschedule only remaining lessons', () => {
  const completed = [lessons[0].href];
  const old = buildStudyPlan(lessons, { ...initial, completed }, '2024-05-01');
  assert.ok(old.expired);
  const updated = { ...initial, completed, excluded: completed, settings: { ...initial.settings, start: '2024-05-01' } };
  const saved = readStudyPlan(JSON.stringify(updated), lessons)!;
  assert.deepEqual(saved.completed, completed);
  const result = buildStudyPlan(lessons, saved, '2024-05-01');
  assert.deepEqual(result.days.flatMap(day => day.lessons), old.remaining);
  assert.equal(result.expired, false);
  assert.throws(() => readStudyPlan('{"version":2}', lessons));
  assert.throws(() => readStudyPlan(JSON.stringify({ ...updated, completed: ['/invalid'] }), lessons));
});
