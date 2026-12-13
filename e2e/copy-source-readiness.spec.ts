import { expect, test } from '@playwright/test';

test('a visible source stays readable before copying is available', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  let resume = () => {};
  const wait = new Promise<void>(resolve => { resume = resolve; });
  await page.route(url => url.pathname.includes('/_next/static/chunks/') && url.pathname.endsWith('.js'), async route => {
    await wait;
    await route.continue();
  });
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', { value: { writeText: () => Promise.reject(new Error('Blocked')) } });
  });
  await page.goto('/models', { waitUntil: 'commit' });
  const summary = page.locator('#model-trial-template');
  const worksheet = summary.locator('..');
  const copy = worksheet.getByRole('button', { name: 'نسخ المسودة' });
  try {
    await summary.press('Enter');
    await expect(worksheet.locator('pre')).toContainText('نتيجة التجربة: لم يُختبر');
    await expect(copy).toBeVisible();
    await expect(copy).toBeDisabled();
  } finally {
    resume();
  }
  await expect(copy).toBeEnabled();
  await copy.press('Enter');
  await expect(worksheet.getByRole('status')).toContainText('تعذر النسخ التلقائي');
  await expect(worksheet.getByRole('textbox', { name: 'نص المسودة للنسخ اليدوي' })).toHaveValue(await worksheet.locator('pre').textContent() ?? '');
});
