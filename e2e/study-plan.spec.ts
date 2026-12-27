import { test, expect } from '@playwright/test';

test('student explicitly marks an item, resumes from dashboard and reschedules the rest', async ({ page }) => {
  await page.goto('/plan');
  await page.getByLabel('تاريخ البداية').fill('2024-02-15');
  await page.getByRole('button', { name: 'عاين الخطة' }).click();
  const completed = page.getByRole('checkbox', { name: /^أنجزت/ });
  await expect(completed).toHaveCount(77);
  await expect(completed.first()).not.toBeChecked();
  await completed.first().check();
  await page.getByRole('button', { name: 'احفظ الخطة على هذا المتصفح' }).click();
  await page.goto('/dashboard');
  await page.getByRole('link', { name: 'خطة اليوم', exact: true }).click();
  await expect(completed.first()).toBeChecked();
  await page.getByLabel('تاريخ البداية').fill('2028-03-01');
  await page.getByRole('button', { name: 'أعد جدولة المتبقي' }).click();
  await expect(completed).toHaveCount(76);
  await expect(page.getByText('أنجزت قبل إعادة الجدولة (1)')).toBeVisible();
});

test('local storage refusal keeps a downloadable plan', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', { get() { throw new DOMException('Blocked', 'SecurityError'); } });
  });
  await page.goto('/plan');
  await page.getByRole('button', { name: 'عاين الخطة' }).click();
  await page.getByRole('button', { name: 'احفظ الخطة على هذا المتصفح' }).click();
  await expect(page.getByText(/تعذّر الحفظ. نزّل المعاينة/)).toBeVisible();
  const download = page.waitForEvent('download');
  await page.getByRole('link', { name: 'تنزيل الخطة نصيًا' }).click();
  expect((await download).suggestedFilename()).toBe('study-plan.txt');
});
