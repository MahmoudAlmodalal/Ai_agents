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

test('Enter keeps focus in prompt search when there is no result', async ({ page }) => {
  await page.goto('/prompts');
  const search = page.getByRole('searchbox', { name: 'ابحث في البرومبتات' });
  await search.fill('عبارة غير موجودة zzyxx');
  await expect(page.getByRole('heading', { name: 'لا توجد نتائج مطابقة' })).toBeVisible();
  await search.press('Enter');
  await expect(search).toBeFocused();
  await expect(search).toHaveValue('عبارة غير موجودة zzyxx');
  await expect(page).toHaveURL('/prompts');
});
