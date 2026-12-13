import { expect, test } from '@playwright/test';

test('the negative state-transition exercise separates the response from both data checks', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/state-diagram#state-rejected-handover-proof');
    const exercise = page.getByRole('region', { name: 'ظهر رفض التسليم، هل ظلّ الطلب والمخزون زي ما كانوا؟' });
    const solution = exercise.getByText('اكشف شو لازم نعيد قراءته بعد الرفض', { exact: true });
    const answer = solution.locator('..');
    await expect(answer).not.toHaveAttribute('open', '');
    await solution.press('Enter');
    await expect(solution).toBeFocused();
    await expect(answer.getByRole('listitem')).toHaveCount(3);
    await expect(answer.getByRole('listitem').nth(0)).toContainText('الرد:');
    await expect(answer.getByRole('listitem').nth(1)).toContainText('يبقى Rejected');
    await expect(answer.getByRole('listitem').nth(2)).toContainText('تبقى ٣ وما تنضاف حركة تسليم');
    await expect(answer).toContainText('النتيجة الفعلية: لم يُنفّذ');
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);

    await exercise.getByRole('link', { name: 'وثّق المتوقع والمشاهد في قالب دليل الاختبار', exact: true }).press('Enter');
    await expect(page).toHaveURL('/learn/production/15#qa-evidence-worksheet');
    await expect(page.locator('#qa-evidence-worksheet')).toBeInViewport();
  } finally {
    await context.close();
  }
});
