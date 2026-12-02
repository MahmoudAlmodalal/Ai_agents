import { expect, test } from '@playwright/test';

test('the homepage entry leads to seven ordered lessons and a complete next/previous flow', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('link', { name: 'افتح مسار الإنتاج' }).click();
  await expect(page).toHaveURL(/\/learn\/production$/);
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
  const list = page.getByRole('region', { name: 'سبع خطوات لتسليم منتج' });
  await expect(list.getByRole('link')).toHaveCount(7);
  await page.getByRole('link', { name: 'ابدأ بالمحاضرة ١٤' }).click();
  for (let number = 14; number <= 20; number++) {
    await expect(page).toHaveURL(new RegExp('/learn/production/' + number + '$'));
    await expect(page.getByRole('heading', { name: 'طبّق على مشروعك' })).toBeVisible();
    await expect(page.getByRole('heading', { name: /مخرج المحاضرة/ })).toBeVisible();
    await expect(page.getByRole('list', { name: 'تسلسل المثال' })).toBeVisible();
    if (number < 20) await page.getByRole('link', { name: /المحاضرة التالية/ }).click();
  }
  await page.getByRole('link', { name: /المحاضرة السابقة/ }).click();
  await expect(page).toHaveURL(/\/learn\/production\/19$/);
});

test('the track fits a 390px screen and exposes working lesson links', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/learn');
  await page.getByRole('link', { name: 'افتح مسار الإنتاج' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  const fits = () => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);
  expect(await fits()).toBe(true);
  await page.locator('#lectures').getByRole('link').last().click();
  await expect(page).toHaveURL(/\/learn\/production\/20$/);
  expect(await fits()).toBe(true);
  await page.getByRole('link', { name: 'العودة إلى المحاضرات' }).click();
  await expect(page).toHaveURL(/\/learn\/production$/);
});
