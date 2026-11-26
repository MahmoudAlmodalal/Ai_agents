import { test, expect } from '@playwright/test';

test('session page offers a print/PDF button that invokes printing and hides itself in print', async ({ page }) => {
  await page.addInitScript(() => {
    (window as unknown as { __printCalls: number }).__printCalls = 0;
    window.print = () => {
      (window as unknown as { __printCalls: number }).__printCalls += 1;
    };
  });
  await page.goto('/learn/backend-to-production', { waitUntil: 'networkidle' });
  const button = page.locator('div[aria-label="أدوات قراءة الجلسة"] button', { hasText: 'طباعة كملف PDF' });
  await expect(button).toBeVisible();
  await button.click();
  expect(await page.evaluate(() => (window as unknown as { __printCalls: number }).__printCalls)).toBe(1);
  await page.emulateMedia({ media: 'print' });
  await expect(button).toBeHidden();
});
