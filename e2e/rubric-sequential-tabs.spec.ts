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
