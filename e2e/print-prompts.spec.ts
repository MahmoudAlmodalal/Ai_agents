import { test, expect } from '@playwright/test';

test.describe('print rendering of the prompt library page', () => {
  test('catalog tab shows a print button on screen but not on paper', async ({ page }) => {
    await page.goto('/prompts', { waitUntil: 'networkidle' });
    const button = page.getByRole('button', { name: 'طباعة كملف PDF' });
    await expect(button).toBeVisible();
    await page.emulateMedia({ media: 'print' });
    await expect(button).toBeHidden();
    await page.emulateMedia({ media: 'screen' });
  });

  test('scaffolding tab hides the print button', async ({ page }) => {
    await page.goto('/prompts', { waitUntil: 'networkidle' });
    await page.getByRole('button', { name: /السقالات التفاعلية/ }).click();
    await expect(page.getByRole('button', { name: 'طباعة كملف PDF' })).toHaveCount(0);
  });

  test('print output keeps prompt content but drops interactive controls', async ({ page }) => {
    await page.goto('/prompts', { waitUntil: 'networkidle' });
    await page.emulateMedia({ media: 'print' });

    // Content stays: build-path heading and at least one step card.
    await expect(page.getByRole('heading', { name: /مسار البرومبتات/ })).toBeVisible();
    await expect(page.locator('ol[aria-label^="مسار البرومبتات"] li').first()).toBeVisible();

    // Interactive chrome goes away: tabs, search box, view toggle.
    await expect(page.getByRole('button', { name: /السقالات التفاعلية/ })).toBeHidden();
    await expect(page.getByRole('searchbox', { name: 'ابحث في البرومبتات' })).toBeHidden();
    await expect(page.getByRole('group', { name: 'طريقة العرض' })).toBeHidden();
    await page.emulateMedia({ media: 'screen' });
  });
});
