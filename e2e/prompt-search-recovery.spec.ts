import { expect, test } from '@playwright/test';

test('a prompt search with no results lets the learner clear only the phrase or reset everything', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/prompts');
  const search = page.getByRole('searchbox', { name: 'ابحث في البرومبتات' });
  const operation = page.getByRole('combobox', { name: 'صفِّ حسب نوع العملية' });
  const empty = page.getByRole('heading', { name: 'لا توجد نتائج مطابقة' });
  await operation.selectOption('توليد مخطط');
  await search.fill('عبارة غير موجودة zzyxx');
  await expect(empty).toBeVisible();
  await page.getByRole('button', { name: 'امسح عبارة البحث فقط' }).press('Enter');
  await expect(search).toBeFocused();
  await expect(search).toHaveValue('');
  await expect(operation).toHaveValue('توليد مخطط');
  await expect(empty).toBeHidden();

  await search.fill('عبارة غير موجودة zzyxx');
  await search.press('Escape');
  await expect(search).toBeFocused();
  await expect(search).toHaveValue('');
  await expect(operation).toHaveValue('توليد مخطط');

  await search.fill('عبارة غير موجودة zzyxx');
  await page.getByRole('button', { name: 'إعادة ضبط البحث والتصفية' }).press('Enter');
  await expect(search).toBeFocused();
  await expect(search).toHaveValue('');
  await expect(operation).toHaveValue('all');
  await expect(empty).toBeHidden();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});
