import { expect, test } from '@playwright/test';

test('the incident example separates overall change from the same device rates without JavaScript', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 360, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/19');
    const example = page.getByRole('region', { name: 'أخطاء أقل، بس نسبة الفشل أعلى؟' });
    const summary = example.getByText('كيف ترتفع النسبة الكلّية ونسبة الفشل ثابتة بكل نوع جهاز؟', { exact: true });
    const panel = summary.locator('..');
    await expect(panel.getByText('الكمبيوتر', { exact: true })).toBeHidden();
    expect((await summary.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await summary.press('Enter');
    await expect(summary).toBeFocused();
    await expect(panel).toContainText('عدد المحاولات الفاشلة ٩ من ١٬٨٠٠');
    await expect(panel).toContainText('عدد المحاولات الفاشلة ١ من ٢٠٠');
    await expect(panel.getByText(/٥٫٥/)).toHaveCount(2);
    await expect(panel.getByText(/٠٫٥/)).toHaveCount(2);
    await expect(panel).toContainText('من ١٠٪ إلى ٥٠٪');
    await expect(panel).toContainText('مش إثبات لسبب المشكلة');
    const chart = example.getByRole('figure', { name: 'نسبة فشل الحفظ لكل فترة' });
    await expect(chart).toContainText('٢٠ محاولة فاشلة من ٢٬٠٠٠ محاولة');
    await expect(chart).toContainText('١٢ محاولة فاشلة من ٤٠٠ محاولة');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
  } finally {
    await context.close();
  }
});
