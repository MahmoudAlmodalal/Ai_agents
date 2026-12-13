import { expect, test } from '@playwright/test';

const anchor = '#incident-runbook-worksheet';

test('the incident deliverable opens and copies a blank observation record', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto('/learn/production/19');
  await page.getByRole('link', { name: 'افتح قالب سجلّ الملاحظة' }).press('Enter');
  await expect(page).toHaveURL(`/learn/production/19${anchor}`);
  const summary = page.locator(anchor);
  await expect(summary).toBeFocused();
  await expect(summary).toBeInViewport();
  const details = summary.locator('..');
  const source = details.getByRole('textbox', { name: 'قالب Markdown' });
  await expect(source).toHaveValue(/السبب: غير مؤكّد/);
  expect(await source.inputValue()).toContain('عند غياب البيانات لا تكتب ٠٪');
  expect(await source.inputValue()).not.toContain('١٬٨٠٠');
  await details.getByRole('button', { name: 'نسخ القالب' }).click();
  await expect(details.getByRole('status')).toHaveText('تم نسخ القالب.');
  await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe(await source.inputValue());
});

test('the runbook text is available for manual copy without JavaScript', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 360, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/19');
    await page.getByRole('link', { name: 'افتح قالب سجلّ الملاحظة' }).press('Enter');
    await expect(page).toHaveURL(`/learn/production/19${anchor}`);
    const summary = page.locator(anchor);
    await summary.press('Enter');
    const details = summary.locator('..');
    const source = details.getByRole('textbox', { name: 'قالب Markdown' });
    await expect(source).toBeVisible();
    await expect(source).toHaveAttribute('readonly', '');
    await expect(details.getByRole('button', { name: 'نسخ القالب' })).toBeDisabled();
    expect(await source.inputValue()).toContain('السبب: غير مؤكّد');
  } finally {
    await context.close();
  }
});
