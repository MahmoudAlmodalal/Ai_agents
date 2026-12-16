import { expect, test } from '@playwright/test';

test('Back restores an expanded catalog at the exact lesson link without changing the URL', async ({ page, context }) => {
  await page.setViewportSize({ width: 320, height: 820 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const catalog = page.getByRole('group', { name: 'المواضيع', exact: true });
  const cards = catalog.locator('article.topic-card');
  await expect(cards).toHaveCount(9);
  await page.getByRole('button', { name: /^عرض باقي المواضيع/ }).press('Enter');
  await expect(cards).toHaveCount(58);
  const target = catalog.locator('[data-catalog-result="react-components-state:read"]');
  await target.press('Enter');
  await expect(page).toHaveURL('/learn/react-components-state');
  await page.goBack();
  await expect(page).toHaveURL('/');
  await expect(cards).toHaveCount(58);
  await expect(target).toBeFocused();
  await expect(target).toBeInViewport();
  await expect(page.getByRole('button', { name: 'طي القائمة والعودة للمواضيع التأسيسية الأولى' })).toHaveAttribute('aria-expanded', 'true');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  const separate = await context.newPage();
  try {
    await separate.goto('/');
    await expect(separate.getByRole('group', { name: 'المواضيع', exact: true }).locator('article.topic-card')).toHaveCount(9);
  } finally {
    await separate.close();
  }
});

test('Back from a filtered result keeps the query but does not put it in the URL', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 820 });
  await page.goto('/');
  const searchButton = page.getByRole('button', { name: 'البحث', exact: true });
  await expect(searchButton).toHaveAttribute('aria-keyshortcuts', 'Alt+/');
  await searchButton.press('Enter');
  const query = page.getByRole('searchbox', { name: 'ابحث في المواضيع', exact: true });
  await query.fill('درس ٣١');
  const target = page.locator('[data-catalog-result="react-components-state:title"]');
  await target.press('Enter');
  await expect(page).toHaveURL('/learn/react-components-state');
  await page.goBack();
  await expect(page).toHaveURL('/');
  await expect(target).toBeFocused();
  await expect(page.locator('#topics article.topic-card')).toHaveCount(1);
  await searchButton.press('Enter');
  await expect(query).toHaveValue('درس ٣١');
});
