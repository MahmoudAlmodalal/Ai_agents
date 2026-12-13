import { expect, test } from '@playwright/test';

test('the final demo links to an unfilled case-study script that copies exactly', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto('/learn/production/20');
  await page.getByRole('link', { name: 'افتح مسودة عرض مشروعك' }).press('Enter');
  const summary = page.locator('#demo-case-study-worksheet');
  await expect(page).toHaveURL('/learn/production/20#demo-case-study-worksheet');
  await expect(summary).toBeFocused();
  await expect(summary).toBeInViewport();
  const panel = summary.locator('..');
  const field = panel.getByRole('textbox', { name: 'قالب Markdown' });
  await expect(field).toHaveValue(/طريقة العرض: لم يُعرض بعد/);
  const source = await field.inputValue();
  for (const range of ['0:00–0:25', '0:25–1:35', '1:35–2:30', '2:30–3:00']) expect(source).toContain(range);
  expect(source).toContain('إن استُخدم البديل');
  expect(source).toContain('ما لم يُختبر');
  expect(source).not.toContain('طالب الجامعة');
  await panel.getByRole('button', { name: 'نسخ القالب' }).click();
  await expect(panel.getByRole('status')).toHaveText('تم نسخ القالب.');
  await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe(source);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
});

test('without JavaScript the demo worksheet text remains keyboard-selectable', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 360, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/20#demo-case-study-worksheet');
    const summary = page.locator('#demo-case-study-worksheet');
    await summary.press('Enter');
    await page.keyboard.press('Tab');
    const field = summary.locator('..').getByRole('textbox', { name: 'قالب Markdown' });
    await expect(field).toBeFocused();
    await expect(field).toHaveValue(/لم يُعرض بعد/);
    await expect(field).toHaveAttribute('readonly', '');
  } finally {
    await context.close();
  }
});

test('the Demo Day lesson opens the exact production worksheet by keyboard', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto('/learn/project-demo-day');
  await page.getByRole('link', { name: 'افتح مسودة عرض الثلاث دقائق' }).press('Enter');
  await expect(page).toHaveURL('/learn/production/20#demo-case-study-worksheet');
  const summary = page.locator('#demo-case-study-worksheet');
  await expect(summary).toBeFocused();
  await expect(summary.locator('..').getByRole('textbox', { name: 'قالب Markdown' })).toHaveValue(/لم يُعرض بعد/);
});
