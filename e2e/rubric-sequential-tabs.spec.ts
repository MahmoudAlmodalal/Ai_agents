import { expect, test } from '@playwright/test';
import { getTopicLearningContent } from '../src/lib/learningContent';

const slug = 'project-idea-mvp';
const key = 'ai-agents-practical-assessments-v1';
const assessment = getTopicLearningContent(slug)!.practicalAssessment;
const [first, second] = assessment.criteria;

test('a stale rubric view edits only the chosen criterion after another tab saves a different one', async ({ context }) => {
  const stale = await context.newPage();
  const fresh = await context.newPage();
  await stale.setViewportSize({ width: 320, height: 800 });
  await fresh.setViewportSize({ width: 320, height: 800 });
  // Simulate a missed notification; both tabs still use real shared localStorage.
  await stale.addInitScript(() => {
    window.addEventListener('storage', event => event.stopImmediatePropagation(), true);
    window.addEventListener('focus', event => event.stopImmediatePropagation(), true);
    document.addEventListener('visibilitychange', event => event.stopImmediatePropagation(), true);
  });
  const rating = (page: typeof stale, criterion: typeof first) =>
    page.locator('.learning-activities').getByRole('group', { name: criterion.name, exact: true }).getByRole('combobox');
  const snapshot = () => fresh.evaluate(({ key, slug }) => JSON.parse(localStorage.getItem(key)!).byTopic[slug], { key, slug });

  await stale.goto('/learn/' + slug + '#reader-rubric');
  await fresh.goto('/learn/' + slug + '#reader-rubric');
  await expect(rating(stale, first)).toHaveValue('');
  await expect(rating(stale, second)).toHaveValue('');
  await rating(fresh, second).selectOption('in-progress');
  const before = await snapshot();
  expect(before.ratings).toHaveLength(1);
  expect(before.ratings[0]).toMatchObject({ criterionId: second.id, ratingId: 'in-progress' });
  await expect(rating(stale, second)).toHaveValue('');

  await rating(stale, first).selectOption('ready-for-review');
  await expect(rating(stale, first)).toHaveValue('ready-for-review');
  await expect(rating(stale, second)).toHaveValue('in-progress');
  const after = await snapshot();
  expect(after.ratings).toHaveLength(2);
  expect(after.ratings.find((r: { criterionId: string }) => r.criterionId === second.id)).toEqual(before.ratings[0]);
  expect(after.ratings.find((r: { criterionId: string }) => r.criterionId === first.id)).toMatchObject({ ratingId: 'ready-for-review' });

  // A sequential clear must also preserve a newer value of the other criterion.
  await rating(fresh, second).selectOption('not-yet');
  const changed = await snapshot();
  await expect(rating(stale, second)).toHaveValue('in-progress');
  await rating(stale, first).selectOption('');
  await expect(rating(stale, second)).toHaveValue('not-yet');
  const cleared = await snapshot();
  expect(cleared.ratings).toEqual(changed.ratings.filter((r: { criterionId: string }) => r.criterionId === second.id));
  await stale.reload();
  await expect(rating(stale, first)).toHaveValue('');
  await expect(rating(stale, second)).toHaveValue('not-yet');
  expect(await stale.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('rubric recovery merges unrelated changes but never auto-overwrites a conflicting disk rating', async ({ context }) => {
  const session = await context.newPage();
  const other = await context.newPage();
  await session.setViewportSize({ width: 320, height: 800 });
  await other.setViewportSize({ width: 320, height: 800 });
  await session.addInitScript(key => {
    const original = Storage.prototype.setItem;
    const control = window as unknown as { __blockRubricWrite: boolean };
    control.__blockRubricWrite = true;
    Storage.prototype.setItem = function (k, value) {
      if (k === key && control.__blockRubricWrite) throw Error('Synthetic quota failure');
      return original.call(this, k, value);
    };
  }, key);
  const setBlocked = (blocked: boolean) => session.evaluate(blocked => {
    (window as unknown as { __blockRubricWrite: boolean }).__blockRubricWrite = blocked;
    window.dispatchEvent(new Event('focus'));
  }, blocked);
  const rating = (page: typeof session, criterion: typeof first) =>
    page.locator('.learning-activities').getByRole('group', { name: criterion.name, exact: true }).getByRole('combobox');
  const status = session.locator('.learning-activities').getByText(/تعذر حفظ السجل على هذا الجهاز/);
  const raw = () => other.evaluate(key => localStorage.getItem(key), key);
  await session.goto('/learn/' + slug + '#reader-rubric');
  await other.goto('/learn/' + slug + '#reader-rubric');
  await rating(session, first).selectOption('ready-for-review');
  await expect(status).toBeVisible();
  expect(await raw()).toBeNull();
  await rating(other, second).selectOption('in-progress');
  await setBlocked(false);
  await expect(rating(session, first)).toHaveValue('ready-for-review');
  await expect(rating(session, second)).toHaveValue('in-progress');
  await expect(session.locator('.learning-activities').getByText('تُحفظ اختيارات التقييم الذاتي في هذا المتصفح على هذا الجهاز فقط.')).toBeVisible();
  const merged = JSON.parse((await raw())!).byTopic[slug];
  expect(merged.ratings.map((r: { criterionId: string; ratingId: string }) => [r.criterionId, r.ratingId])).toEqual([[first.id, 'ready-for-review'], [second.id, 'in-progress']]);

  await setBlocked(true);
  await rating(session, first).selectOption('');
  await expect(status).toBeVisible();
  await rating(other, first).selectOption('not-yet');
  const persisted = await raw();
  await setBlocked(false);
  await expect(session.locator('.learning-activities').getByText(/تغيّر التقييم المحفوظ أثناء وجود اختيارات غير محفوظة/)).toBeVisible();
  await expect(rating(session, first)).toHaveValue('');
  expect(await raw()).toBe(persisted);
  await rating(session, second).selectOption('ready-for-review');
  await expect(rating(session, second)).toHaveValue('ready-for-review');
  expect(await raw()).toBe(persisted);
  await expect(rating(other, first)).toHaveValue('not-yet');
  await expect(rating(other, second)).toHaveValue('in-progress');
  // A reload is an explicit return to the persisted snapshot, not an auto-merge.
  await session.reload();
  await expect(rating(session, first)).toHaveValue('not-yet');
  await expect(rating(session, second)).toHaveValue('in-progress');
  expect(await raw()).toBe(persisted);
  expect(await session.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});
