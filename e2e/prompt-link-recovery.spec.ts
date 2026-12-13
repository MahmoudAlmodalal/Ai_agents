import { expect, test } from '@playwright/test';

test.use({ javaScriptEnabled: false, viewport: { width: 320, height: 780 } });

test('a stale prompt link returns a usable 404 and can recover a published prompt using only the keyboard', async ({ page }) => {
  const missing = await page.goto('/prompts/not-a-published-prompt-xyz');
  expect(missing?.status()).toBe(404);
  await expect(page).toHaveTitle('الصفحة غير موجودة | Ai_agents');
  await expect(page.getByRole('main').getByRole('heading', { name: 'الصفحة غير موجودة' })).toBeVisible();
  const recovery = page.getByRole('navigation', { name: 'روابط تساعدك تكمل' });
  const catalogLink = recovery.getByRole('link', { name: /مكتبة البرومبتات/ });
  await expect(catalogLink).toHaveAttribute('href', '/prompts#prompt-catalog');
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  await catalogLink.press('Enter');
  await expect(page).toHaveURL(/\/prompts#prompt-catalog$/);
  const catalog = page.locator('#prompt-catalog');
  await expect(catalog).toBeVisible();
  const realPrompt = catalog.locator('a[href="/prompts/prompt-04-github-documentation-setup"]').first();
  await expect(realPrompt).toBeVisible();
  await realPrompt.press('Enter');
  await expect(page).toHaveURL(/\/prompts\/prompt-04-github-documentation-setup$/);
  await expect(page.getByRole('heading', { level: 1, name: 'إعداد توثيق GitHub' })).toBeVisible();
});
