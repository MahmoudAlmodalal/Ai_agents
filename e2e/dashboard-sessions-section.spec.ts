import { test, expect } from '@playwright/test';

test('dashboard sessions section shows self-reported progress after checking items', async ({ page }) => {
  await page.goto('/learn/stitch-to-frontend');
  const boxes = page.locator('#checklist .checklist-item input[type="checkbox"]');
  await boxes.nth(0).check();
  await boxes.nth(1).check();

  await page.goto('/dashboard');
  const section = page.getByTestId('section-sessions');
  await expect(section).toBeVisible();
  await expect(section.getByText('حددت 2 من')).toBeVisible();
  await expect(section.getByText(/ذاتيًا/).first()).toBeVisible();
  await expect(section.getByText('لم تُحدد أي بند في هذه الجلسة بعد.').first()).toBeVisible();
  const link = section.getByRole('link', { name: /Stitch/ }).first();
  await link.click();
  await expect(page).toHaveURL(/\/learn\/stitch-to-frontend$/);
});

test('dashboard sessions section shows empty labels for a fresh visitor', async ({ page }) => {
  await page.goto('/dashboard');
  const section = page.getByTestId('section-sessions');
  await expect(section.getByText('لم تُحدد أي بند في هذه الجلسة بعد.')).toHaveCount(3);
});
