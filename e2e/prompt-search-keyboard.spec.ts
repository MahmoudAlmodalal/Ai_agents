import { expect, test } from '@playwright/test';

for (const display of ['قائمة مرقّمة', 'شبكة']) {
  test(`Enter moves from prompt search to the first ${display} result without opening it`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    await page.goto('/prompts');
    await page.getByRole('group', { name: 'طريقة العرض' }).getByRole('button', { name: display }).click();
    const search = page.getByRole('searchbox', { name: 'ابحث في البرومبتات' });
    await expect(search).toHaveAccessibleDescription(/Enter.*أول نتيجة/);
    await search.fill('٢٦');
    const result = page.locator('#prompt-catalog a[href^="/prompts/"]');
    await expect(result).toHaveCount(1);
    await expect(result).toHaveAttribute('href', '/prompts/prompt-31-frontend-phased-implementation-plan');
    await search.press('Enter');
    await expect(page).toHaveURL('/prompts');
    await expect(result).toBeFocused();
    await expect(result).toBeInViewport();
    await result.press('Enter');
    await expect(page).toHaveURL('/prompts/prompt-31-frontend-phased-implementation-plan');
  });
}

test('Enter offers a suggestion without applying it, and Escape returns to the exact query', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/prompts');
  const search = page.getByRole('searchbox', { name: 'ابحث في البرومبتات' });
  await search.fill('عبارة غير موجودة zzyxx');
  await expect(page.getByRole('heading', { name: 'لا توجد نتائج مطابقة' })).toBeVisible();
  const suggestion = page.getByRole('group', { name: 'أمثلة للبحث في البرومبتات' }).getByRole('button').first();
  await page.keyboard.down('Enter');
  await expect(suggestion).toBeFocused();
  await page.keyboard.down('Enter');
  await page.keyboard.up('Enter');
  await expect(search).toHaveValue('عبارة غير موجودة zzyxx');
  await expect(suggestion).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(search).toBeFocused();
  await expect(search).toHaveValue('عبارة غير موجودة zzyxx');
  await page.keyboard.press('Enter');
  await expect(suggestion).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(search).toBeFocused();
  await expect(search).toHaveValue('٢٦');
  await expect(page.locator('#prompt-catalog a[href^="/prompts/"]')).toHaveCount(1);
  await expect(page).toHaveURL('/prompts');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('the prompt search field has a touch-sized clear action that keeps filters and display', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/prompts');
  const search = page.getByRole('searchbox', { name: 'ابحث في البرومبتات' });
  const clear = page.getByRole('button', { name: 'امسح عبارة البحث', exact: true });
  const operation = page.getByRole('combobox', { name: 'صفِّ حسب نوع العملية' });
  const topic = page.getByRole('combobox', { name: 'صفِّ حسب توفر الموضوع المرتبط' });
  const grid = page.getByRole('group', { name: 'طريقة العرض' }).getByRole('button', { name: 'شبكة' });
  await expect(clear).toHaveCount(0);
  await operation.selectOption('توليد مخطط');
  await topic.selectOption('available');
  await grid.press('Enter');
  const links = page.locator('#prompt-catalog a[href^="/prompts/"]');
  const ids = () => links.evaluateAll(items => items.map(item => item.getAttribute('href')));
  const filtered = await ids();
  expect(filtered.length).toBeGreaterThan(0);
  await search.fill('SRS');
  expect((await clear.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await expect(clear).toHaveAccessibleDescription(/بيترك الفلاتر وطريقة العرض/);
  await page.keyboard.press('Tab');
  await expect(clear).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(search).toBeFocused();
  await expect(search).toHaveValue('');
  await expect(clear).toHaveCount(0);
  await expect(operation).toHaveValue('توليد مخطط');
  await expect(topic).toHaveValue('available');
  await expect(grid).toHaveAttribute('aria-pressed', 'true');
  expect(await ids()).toEqual(filtered);
  await expect(page).toHaveURL('/prompts');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});
