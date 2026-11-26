import { test, expect } from '@playwright/test';

test.describe('home catalog filter URL sync', () => {
  test('search and category selections update the URL and survive reload', async ({ page }) => {
    await page.goto('/', { waitUntil: 'networkidle' });
    await page.locator('input[placeholder*="ابحث"]').first().fill('ERD');
    await expect(page).toHaveURL(/[?&]q=ERD/);

    await page.getByRole('button', { name: /قواعد البيانات والأداء/ }).first().click();
    await expect(page).toHaveURL(/[?&]category=database/);

    await page.reload({ waitUntil: 'networkidle' });
    await expect(page.locator('input[placeholder*="ابحث"]').first()).toHaveValue('ERD');
    await expect(page).toHaveURL(/[?&]q=ERD/);
    await expect(page).toHaveURL(/[?&]category=database/);
    await expect(page.locator('.filter-toolbar').getByRole('button', { name: 'مسح' })).toBeVisible();
  });

  test('direct filter params load the matching catalog state', async ({ page }) => {
    await page.goto('/?category=database&type=prompt', { waitUntil: 'networkidle' });
    const cards = page.locator('article.topic-card');
    await expect(cards.first()).toBeVisible();
    await expect(page.locator('.filter-toolbar').getByRole('button', { name: 'مسح' })).toBeVisible();
    await expect(page).toHaveURL(/[?&]category=database/);
    await expect(page).toHaveURL(/[?&]type=prompt/);
  });

  test('favorites param activates the favorites-only view', async ({ page }) => {
    await page.goto('/', { waitUntil: 'networkidle' });
    await page.locator('article.topic-card').first().getByRole('button', { name: 'حفظ في المفضلة' }).click();
    await page.getByRole('button', { name: /^المفضلة \d+$/ }).click();
    await expect(page).toHaveURL(/[?&]favorites=1/);

    await page.reload({ waitUntil: 'networkidle' });
    await expect(page).toHaveURL(/[?&]favorites=1/);
    await expect(page.locator('article.topic-card')).toHaveCount(1);
  });

  test('resetting filters cleans the URL back to the bare path', async ({ page }) => {
    await page.goto('/?q=ERD&category=database', { waitUntil: 'networkidle' });
    await expect(page).toHaveURL(/[?&]q=ERD/);
    await page.locator('.filter-toolbar').getByRole('button', { name: 'مسح' }).click();
    await expect(page).not.toHaveURL(/[?&]q=/);
    await expect(page).not.toHaveURL(/[?&]category=/);
  });
});
