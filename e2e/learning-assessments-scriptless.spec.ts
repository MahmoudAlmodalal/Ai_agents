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
