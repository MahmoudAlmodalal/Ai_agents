import { test, expect } from '@playwright/test';

test('topic aside stays visible while the article is scrolled (large screens)', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.goto('/learn/backend-architecture-api-contracts');
  const aside = page.locator('aside').first();
  await expect(aside.getByText('قائمة تحقق التطبيق')).toBeVisible();
  await page.evaluate(() => window.scrollTo({ top: document.body.scrollHeight * 0.6, behavior: 'instant' }));
  await page.waitForTimeout(300);
  await expect(aside.getByText('قائمة تحقق التطبيق')).toBeVisible();
  const box = await aside.boundingBox();
  expect(box).not.toBeNull();
  expect(box!.y).toBeGreaterThan(0);
  expect(box!.y).toBeLessThan(200);
});
