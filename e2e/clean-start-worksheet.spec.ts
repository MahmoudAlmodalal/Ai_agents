import { expect, test } from '@playwright/test';

test('the clean-start deliverable points to a selectable unrun worksheet when clipboard is denied', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', { value: { writeText: () => Promise.reject(new Error('Blocked')) } });
  });
  await page.goto('/learn/production/17');
  await page.getByRole('link', { name: 'افتح قالب تجربة التشغيل' }).press('Enter');
  await expect(page).toHaveURL('/learn/production/17#clean-start-worksheet');
  const summary = page.locator('#clean-start-worksheet');
  await expect(summary).toBeFocused();
  await expect(summary).toBeInViewport();
  const details = summary.locator('..');
  const field = details.getByRole('textbox', { name: 'قالب Markdown' });
  await expect(field).toHaveValue(/لم تُنفّذ التجربة/);
  const copy = details.getByRole('button', { name: 'نسخ القالب' });
  await expect(copy).toBeEnabled();
  await copy.press('Enter');
  await expect(field).toBeFocused();
  await expect(details.getByRole('status')).toContainText('تعذّر النسخ التلقائي');
  await expect(details.getByRole('status')).not.toContainText('تم نسخ');
  const selected = await field.evaluate((el: HTMLTextAreaElement) => el.value.slice(el.selectionStart, el.selectionEnd));
  expect(selected).toBe(await field.inputValue());
});

test('the clean-start worksheet remains readable and keyboard-selectable without JavaScript', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 360, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/17#clean-start-worksheet');
    const summary = page.locator('#clean-start-worksheet');
    await summary.press('Enter');
    await page.keyboard.press('Tab');
    const details = summary.locator('..');
    const field = details.getByRole('textbox', { name: 'قالب Markdown' });
    await expect(field).toBeFocused();
    await expect(field).toHaveAttribute('readonly', '');
    await expect(field).toHaveValue(/أين لازم ينحفظ السجل/);
    await expect(details.getByRole('button', { name: 'نسخ القالب' })).toBeDisabled();
  } finally {
    await context.close();
  }
});
