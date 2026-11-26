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

  test('filter chips expose pressed state to assistive technology', async ({ page }) => {
    await page.goto('/', { waitUntil: 'networkidle' });
    const toolbar = page.locator('.filter-toolbar');

    const allCategoriesChip = toolbar.getByRole('button', { name: /^كافة الأقسام/ });
    await expect(allCategoriesChip).toHaveAttribute('aria-pressed', 'true');

    const dbChip = toolbar.getByRole('button', { name: /قواعد البيانات والأداء/ });
    await expect(dbChip).toHaveAttribute('aria-pressed', 'false');
    await dbChip.click();
    await expect(dbChip).toHaveAttribute('aria-pressed', 'true');
    await expect(allCategoriesChip).toHaveAttribute('aria-pressed', 'false');

    const favChip = toolbar.getByRole('button', { name: /^المفضلة \d+$/ });
    await expect(favChip).toHaveAttribute('aria-pressed', 'false');
    await favChip.click();
    await expect(favChip).toHaveAttribute('aria-pressed', 'true');
    await expect(dbChip).toHaveAttribute('aria-pressed', 'false');
    await favChip.click();

    const allTypesChip = toolbar.getByRole('button', { name: 'الكل', exact: true });
    const promptChip = toolbar.getByRole('button', { name: 'برومبتات' });
    await expect(allTypesChip).toHaveAttribute('aria-pressed', 'true');
    await expect(promptChip).toHaveAttribute('aria-pressed', 'false');
    await promptChip.click();
    await expect(promptChip).toHaveAttribute('aria-pressed', 'true');
    await expect(allTypesChip).toHaveAttribute('aria-pressed', 'false');
  });

  test('resetting filters cleans the URL back to the bare path', async ({ page }) => {
    await page.goto('/?q=ERD&category=database', { waitUntil: 'networkidle' });
    await expect(page).toHaveURL(/[?&]q=ERD/);
    await page.locator('.filter-toolbar').getByRole('button', { name: 'مسح' }).click();
    await expect(page).not.toHaveURL(/[?&]q=/);
    await expect(page).not.toHaveURL(/[?&]category=/);
  });
});
