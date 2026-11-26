import { test, expect } from '@playwright/test';

test('dashboard lists session checklist progress with a working link', async ({ page }) => {
  await page.goto('/learn/backend-to-production');
  const boxes = page.locator('.checklist-card input[type="checkbox"]');
  await boxes.first().check();
  await boxes.nth(2).check();
  await expect(boxes.nth(2)).toBeChecked();

  await page.goto('/dashboard');
  const section = page.getByTestId('section-checklists');
  await expect(section.getByText('من الواجهة الجاهزة إلى Backend منشور')).toBeVisible();
  await expect(section.getByText('قائمة جلسة تطبيقية')).toBeVisible();

  await section.getByRole('link', { name: 'من الواجهة الجاهزة إلى Backend منشور' }).click();
  await expect(page).toHaveURL(/\/learn\/backend-to-production$/);
  await expect(page.locator('.checklist-card input[type="checkbox"]').first()).toBeChecked();
});
