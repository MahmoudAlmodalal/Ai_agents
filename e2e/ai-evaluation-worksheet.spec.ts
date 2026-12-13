import { expect, test } from '@playwright/test';

test('the AI evaluation worksheet keeps the simpler path and a blank observed result', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto('/learn/production/16');
  await page.getByRole('link', { name: 'افتح قالب تقييم الميزة' }).press('Enter');
  await expect(page).toHaveURL('/learn/production/16#ai-evaluation-worksheet');
  const summary = page.locator('#ai-evaluation-worksheet');
  await expect(summary).toBeFocused();
  await expect(summary).toBeInViewport();
  const details = summary.locator('..');
  const field = details.getByRole('textbox', { name: 'قالب Markdown' });
  await expect(field).toHaveValue(/الحالة: لم تُختبر/);
  const template = await field.inputValue();
  expect(template).toContain('إذا ما اخترت نموذجًا');
  expect(template).toContain('فحص الصيغة وفحص المعنى');
  expect(template).toContain('هل تعدّلت البيانات قبل موافقة المستخدم؟');
  await details.getByRole('button', { name: 'نسخ القالب' }).click();
  await expect(details.getByRole('status')).toHaveText('تم نسخ القالب.');
  await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe(template);
});
