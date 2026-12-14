import { expect, test } from '@playwright/test';

test('without JavaScript the test-level exercise reveals each answer by keyboard', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/15');
    const practice = page.getByRole('region', { name: 'أي اختبار يعطيك الدليل اللي بدك إياه؟' });
    await expect(practice.getByText('وضع القراءة:', { exact: true })).toBeVisible();
    await expect(practice.getByRole('radio')).toHaveCount(0);
    await expect(practice.getByRole('button', { name: 'تحقّق من اختياري' })).toHaveCount(0);
    const answers = [
      ['قاعدة الاسم', 'اختبار وحدة', 'يعزل الدالّة'],
      ['الحفظ الفعلي', 'اختبار تكامل', 'الخدمة وقاعدة البيانات مع بعض'],
      ['النتيجة في المتصفح', 'اختبار من طرف لطرف', 'ما بيثبت إن القائمة تحدّثت'],
    ] as const;
    for (const [name, label, reasoning] of answers) {
      const card = practice.getByRole('article').filter({ has: page.getByRole('heading', { name, exact: true }) });
      const summary = card.locator('summary');
      await expect(summary).toHaveAccessibleName(`اقرأ نوع الاختبار المناسب ${name}`);
      expect((await summary.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await expect(summary.locator('..').locator('p')).toBeHidden();
      await summary.press('Enter');
      await expect(summary).toBeFocused();
      const answer = summary.locator('..').locator('p');
      await expect(answer).toBeVisible();
      await expect(answer).toContainText(label);
      await expect(answer).toContainText(reasoning);
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});
