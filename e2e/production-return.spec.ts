import { expect, test } from '@playwright/test';

for (const javaScriptEnabled of [true, false]) {
  test(`a production lesson returns to its own card (JavaScript ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 360, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto('/learn/production/17');
      const breadcrumb = page.getByRole('navigation', { name: 'مسار التنقل' });
      await breadcrumb.getByRole('link', { name: 'مسار الإنتاج' }).press('Enter');
      const card = page.locator('#production-lecture-17');
      await expect(page).toHaveURL('/learn/production#production-lecture-17');
      await expect(card).toBeFocused();
      await expect(card).toBeInViewport();
      await expect(card.locator('code')).toHaveText('local-deployment.md');
      await page.goto('/learn/production/20');
      await page.getByRole('link', { name: 'العودة إلى المحاضرات' }).press('Enter');
      await expect(page).toHaveURL('/learn/production#production-lecture-20');
      await expect(page.locator('#production-lecture-20')).toBeFocused();
    } finally {
      await context.close();
    }
  });
}
