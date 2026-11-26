import { test, expect } from '@playwright/test';

test.describe('prompt library filter URL sync', () => {
  test('typing a search updates the URL and a reload restores it', async ({ page }) => {
    await page.goto('/prompts', { waitUntil: 'networkidle' });
    await page.getByRole('searchbox', { name: 'ابحث في البرومبتات' }).fill('PRD');
    await expect(page).toHaveURL(/[?&]q=PRD/);

    await page.reload({ waitUntil: 'networkidle' });
    await expect(page.getByRole('searchbox', { name: 'ابحث في البرومبتات' })).toHaveValue('PRD');
    await expect(page.getByText(/يعرض \d+ من 42 برومبتًا/)).toBeVisible();
    await expect(page.getByText('يعرض 42 من 42 برومبتًا')).toHaveCount(0);
  });

  test('non-default view and tab params load the matching state', async ({ page }) => {
    await page.goto('/prompts?view=grid', { waitUntil: 'networkidle' });
    await expect(page.getByRole('button', { name: 'شبكة' })).toHaveAttribute('aria-pressed', 'true');

    await page.goto('/prompts?tab=scaffolding', { waitUntil: 'networkidle' });
    await expect(page.getByRole('button', { name: /السقالات التفاعلية/ })).toHaveClass(/border-emerald-500/);
  });

  test('invalid filter params fall back to defaults and clean the URL', async ({ page }) => {
    await page.goto('/prompts?category=bogus&view=wrong', { waitUntil: 'networkidle' });
    await expect(page.getByText('يعرض 42 من 42 برومبتًا')).toBeVisible();
    await expect(page.getByRole('button', { name: 'قائمة مرقّمة' })).toHaveAttribute('aria-pressed', 'true');
    await expect(page).not.toHaveURL(/category=bogus/);
  });

  test('selecting a category updates the URL with an encoded value', async ({ page }) => {
    await page.goto('/prompts', { waitUntil: 'networkidle' });
    const select = page.getByRole('combobox', { name: 'صفِّ حسب التصنيف' });
    await select.selectOption({ index: 1 });
    await expect(page).toHaveURL(/[?&]category=/);
  });
});
