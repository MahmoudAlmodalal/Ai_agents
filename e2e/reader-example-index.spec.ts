import { expect, test } from '@playwright/test';

for (const javaScriptEnabled of [true, false]) {
  test(`the local example index opens the exact authored heading without saving a marker (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto('/learn/srs');
      const contents = page.getByRole('navigation', { name: 'داخل الموضوع' });
      const summary = contents.locator('summary').filter({ hasText: 'أمثلة وتمارين داخل الدرس' });
      await expect(summary).toBeVisible();
      expect((await summary.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      const index = summary.locator('..');
      await expect(index.getByRole('link')).toHaveCount(0);
      await summary.press('Enter');
      await expect(summary).toBeFocused();
      const entries = index.getByRole('link');
      await expect(entries).toHaveCount(2);
      await page.keyboard.press('Tab');
      await expect(entries.first()).toBeFocused();
      const exact = index.getByRole('link', { name: 'من قرار المتطلبات إلى اختبار تقدر تراجعه', exact: true });
      expect((await exact.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await exact.press('Enter');
      await expect(page).toHaveURL('/learn/srs#srs-trace-evidence-title');
      const destination = page.locator('#srs-trace-evidence-title');
      await expect(destination).toBeInViewport();
      await expect.poll(() => destination.evaluate(node => node.getBoundingClientRect().top >=
        (document.querySelector('.site-header-main')?.getBoundingClientRect().bottom ?? 0))).toBe(true);
      await expect(destination).toBeFocused();
      expect(await page.evaluate(() => localStorage.getItem('ai-agents-reader-place-v1:srs'))).toBeNull();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
      await page.emulateMedia({ media: 'print' });
      await expect(summary).toBeHidden();
      await expect(destination).toBeVisible();
    } finally {
      await context.close();
    }
  });
}

test('the separately rendered React simulation appears in the index and still opens a written example without scripts', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/react-components-state');
    const index = page.getByRole('navigation', { name: 'داخل الموضوع' }).locator('summary').filter({ hasText: 'أمثلة وتمارين داخل الدرس' });
    await index.press('Enter');
    await index.locator('..').getByRole('link', { name: 'جرّب توصل ردود البحث بترتيب مختلف', exact: true }).press('Enter');
    await expect(page).toHaveURL('/learn/react-components-state#react-search-practice');
    await expect(page.locator('#react-search-practice')).toBeFocused();
    await expect(page.getByText('اقرأ ترتيب الردود بدون تشغيل المحاكاة', { exact: true })).toBeVisible();
  } finally {
    await context.close();
  }
});
