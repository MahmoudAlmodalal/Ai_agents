import { expect, test } from '@playwright/test';

for (const javaScriptEnabled of [true, false]) {
  test(`model reference and personal comparison connect by keyboard (JavaScript ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto('/models');
      const jump = page.getByRole('link', { name: 'انتقل لجدول الموديلات ↓', exact: true });
      expect((await jump.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await jump.press('Enter');
      await expect(page).toHaveURL('/models#model-comparison-title');
      const heading = page.getByRole('heading', { name: /جدول المقارنة الكامل/ });
      await expect(heading).toBeFocused();
      await expect(heading).toBeInViewport();
      await expect.poll(() => heading.evaluate(node => node.getBoundingClientRect().top -
        (document.querySelector('.site-header-main')?.getBoundingClientRect().bottom ?? 0))).toBeGreaterThanOrEqual(0);
      const comparison = page.getByRole('region', { name: 'جدول الموديلات قابل للتمرير' });
      await page.keyboard.press('Tab');
      await expect(comparison).toBeFocused();
      await expect(comparison).toHaveAccessibleDescription(/مش قياس مستقل.*حرّكه بالأسهم/);
      const left = await comparison.evaluate(el => el.scrollLeft);
      await page.keyboard.press('ArrowLeft');
      await expect.poll(() => comparison.evaluate(el => el.scrollLeft)).not.toBe(left);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);

      const back = page.getByRole('link', { name: 'ارجع لقالب تجربة موديلين على مهمّتك' });
      expect((await back.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await back.press('Enter');
      await expect(page).toHaveURL('/models#model-trial-template');
      const summary = page.locator('summary#model-trial-template');
      await expect(summary).toBeFocused();
      const details = summary.locator('..');
      if (!javaScriptEnabled && !(await details.evaluate(node => (node as HTMLDetailsElement).open))) await summary.press('Enter');
      await expect(details.getByRole('link', { name: /تنزيل قالب المقارنة/ })).toBeVisible();
    } finally {
      await context.close();
    }
  });
}
