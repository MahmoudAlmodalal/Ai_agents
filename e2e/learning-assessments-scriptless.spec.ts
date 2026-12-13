import { expect, test } from '@playwright/test';
import { getTopicLearningContent } from '../src/lib/learningContent';

for (const mode of ['disabled', 'blocked files'] as const) {
  test(`self-check questions offer their authored explanations without recording an attempt (${mode})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({
      baseURL, javaScriptEnabled: mode !== 'disabled', viewport: { width: 320, height: 800 },
    });
    try {
      const page = await context.newPage();
      if (mode === 'blocked files') {
        await page.route('**/_next/**', route => route.request().resourceType() === 'script' ? route.abort() : route.continue());
      }
      const slug = 'project-idea-mvp';
      const content = getTopicLearningContent(slug)!;
      const question = content.quiz.questions[0];
      await page.goto(`/learn/${slug}`);
      const quiz = page.getByRole('region', { name: content.quiz.title, exact: true });
      await expect(quiz).toContainText('هذا الوضع لا يسجّل محاولة أو نتيجة');
      await expect(quiz.getByRole('radio')).toHaveCount(0);
      await expect(quiz.getByRole('button', { name: 'إرسال الإجابات' })).toHaveCount(0);
      await expect(quiz.getByText(question.options[0].text, { exact: true })).toBeVisible();
      const toggle = quiz.getByText('اقرأ تفسير السؤال 1', { exact: true });
      const explanation = toggle.locator('..').getByText(question.explanation, { exact: true });
      await expect(explanation).toBeHidden();
      expect((await toggle.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await toggle.press('Enter');
      await expect(toggle).toBeFocused();
      await expect(explanation).toBeVisible();
      await expect(quiz.getByText(/نتيجة الفحص الذاتي:/)).toHaveCount(0);
      const rubric = page.getByRole('region', { name: content.practicalAssessment.title, exact: true });
      await expect(rubric).toContainText('المعايير قابلة للقراءة');
      await expect(rubric).toContainText(content.practicalAssessment.criteria[0].name);
      await expect(rubric.getByRole('combobox')).toHaveCount(0);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
    }
  });
}

test('learners can review explanations and return to their unsent choices without writing an attempt', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  const slug = 'project-idea-mvp';
  const content = getTopicLearningContent(slug)!;
  const recordKey = 'ai-agents-quiz-attempts-v1';
  await page.goto(`/learn/${slug}`);
  const quiz = page.getByRole('region', { name: content.quiz.title, exact: true });
  const choice = quiz.getByRole('radio').first();
  await choice.check();
  const toggle = quiz.getByRole('button', { name: 'مراجعة بدون تسجيل نتيجة' });
  expect((await toggle.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await toggle.press('Enter');
  await expect(toggle).toHaveAttribute('aria-pressed', 'true');
  await expect(toggle).toBeFocused();
  await expect(quiz.getByRole('button', { name: 'إرسال الإجابات' })).toHaveCount(0);
  const explain = quiz.getByText('اقرأ تفسير السؤال 1', { exact: true });
  await page.keyboard.press('Tab');
  await expect(explain).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(explain.locator('..').getByText(content.quiz.questions[0].explanation, { exact: true })).toBeVisible();
  expect(await page.evaluate(key => localStorage.getItem(key), recordKey)).toBeNull();
  await toggle.press('Enter');
  await expect(toggle).toHaveAttribute('aria-pressed', 'false');
  await expect(toggle).toBeFocused();
  await expect(choice).toBeChecked();
  await expect(explain).toHaveCount(0);
  await quiz.getByRole('button', { name: 'إرسال الإجابات' }).press('Enter');
  await expect(quiz.getByRole('status', { name: /نتيجة .*فحص ذاتي|نتيجة الفحص الذاتي/ })).toBeVisible();
  await page.reload();
  await expect(quiz.getByText('عرض سجل المحاولات (1)', { exact: true })).toBeVisible();
});

test('a learner who opens a review before scripts arrive can later start the interactive self-check', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  let releaseScripts!: () => void;
  const gate = new Promise<void>(resolve => { releaseScripts = resolve; });
  await page.route('**/_next/**', async route => {
    if (route.request().resourceType() === 'script') await gate;
    await route.continue();
  });
  try {
    const slug = 'project-idea-mvp';
    const content = getTopicLearningContent(slug)!;
    await page.goto(`/learn/${slug}`, { waitUntil: 'commit' });
    const quiz = page.getByRole('region', { name: content.quiz.title, exact: true });
    const explain = quiz.getByText('اقرأ تفسير السؤال 1', { exact: true });
    await explain.press('Enter');
    await expect(explain.locator('..')).toHaveAttribute('open', '');
    releaseScripts();
    const toggle = quiz.getByRole('button', { name: 'مراجعة بدون تسجيل نتيجة' });
    await expect(toggle).toBeVisible();
    await expect(toggle).toHaveAttribute('aria-pressed', 'true');
    await expect(explain).toBeFocused();
    await expect(explain.locator('..')).toHaveAttribute('open', '');
    await toggle.press('Enter');
    await expect(quiz.getByRole('radio').first()).toBeEnabled();
    await expect(toggle).toBeFocused();
  } finally {
    releaseScripts();
  }
});
