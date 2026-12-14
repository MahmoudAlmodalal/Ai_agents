import { expect, test } from '@playwright/test';

test('a learner opens the worksheet index from the production track and from the portfolio', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto('/learn/production');
  const list = page.getByRole('region', { name: 'قوالب مسار الإنتاج داخل المحاضرات' });
  const link = page.getByRole('link', { name: 'تصفّح قوالب المحاضرات', exact: true });
  expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await link.press('Enter');
  await expect(page).toHaveURL('/templates#production-worksheets');
  await expect(list).toBeInViewport();
  await expect(list.getByRole('list').getByRole('link')).toHaveCount(7);
  await page.goBack();
  await expect(page).toHaveURL('/learn/production');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('من مشروع يعمل');

  const portfolio = page.getByRole('region', { name: 'اجمع أدلة مشروعك لملف الإنجاز' });
  await portfolio.getByRole('link', { name: 'افتح قائمة قوالب الإنتاج' }).press('Enter');
  await expect(page).toHaveURL('/templates#production-worksheets');
  await expect(list).toBeInViewport();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
});
