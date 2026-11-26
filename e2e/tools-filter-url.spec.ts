import { test, expect } from '@playwright/test';

test.describe('tools directory filter URL sync', () => {
  test('search updates the URL and a reload restores it', async ({ page }) => {
    await page.goto('/tools', { waitUntil: 'networkidle' });
    await page.getByRole('searchbox', { name: 'ابحث في الأدوات ودليل الوكلاء' }).fill('Cursor');
    await expect(page).toHaveURL(/[?&]q=Cursor/);

    await page.reload({ waitUntil: 'networkidle' });
    await expect(page.getByRole('searchbox', { name: 'ابحث في الأدوات ودليل الوكلاء' })).toHaveValue('Cursor');
    await expect(page).toHaveURL(/[?&]q=Cursor/);
  });

  test('a direct category param loads the filtered directory', async ({ page }) => {
    await page.goto('/tools?category=free-tier', { waitUntil: 'networkidle' });
    await expect(page).toHaveURL(/[?&]category=free-tier/);
    await expect(page.getByText(/عدّاد وكلاء البرمجة المعروضين: \d+ من 13 وكيل/)).toBeVisible();
  });

  test('selecting a category chip updates the URL', async ({ page }) => {
    await page.goto('/tools', { waitUntil: 'networkidle' });
    await page.getByRole('button', { name: /وكيل مستقل \(\d+\)/ }).click();
    await expect(page).toHaveURL(/[?&]category=autonomous-agent/);
  });
});
