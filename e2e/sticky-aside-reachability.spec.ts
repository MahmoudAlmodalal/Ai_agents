import { test, expect } from '@playwright/test';

test('topic aside: every checklist item and link reachable on a short viewport', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 480 });
  await page.goto('/learn/backend-architecture-api-contracts');
  const aside = page.locator('aside').first();
  // Pin the aside, then scroll it internally to the very bottom
  await page.evaluate(() => window.scrollTo({ top: document.body.scrollHeight * 0.5, behavior: 'instant' }));
  await page.waitForTimeout(200);
  const metrics = await aside.evaluate((el) => {
    el.scrollTop = el.scrollHeight;
    return { scrollTop: el.scrollTop, scrollHeight: el.scrollHeight, clientHeight: el.clientHeight };
  });
  expect(metrics.scrollHeight).toBeGreaterThan(metrics.clientHeight);
  expect(metrics.scrollTop).toBeGreaterThan(0);
  // The last aside element is now inside the viewport
  const lastLink = aside.getByRole('link', { name: 'دليل الأدوات' });
  await expect(lastLink).toBeVisible();
  const box = await lastLink.boundingBox();
  expect(box!.y).toBeGreaterThanOrEqual(0);
  expect(box!.y + box!.height).toBeLessThanOrEqual(480);
});

test('session aside: last TOC entry reachable on a short viewport', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 480 });
  await page.goto('/learn/idea-to-documented-plan');
  const aside = page.locator('aside').first();
  await aside.evaluate((el) => { el.scrollTop = el.scrollHeight; });
  const lastEntry = aside.getByRole('link', { name: /الخلاصة/ }).first();
  await expect(lastEntry).toBeVisible();
  const box = await lastEntry.boundingBox();
  expect(box!.y + box!.height).toBeLessThanOrEqual(480);
});

test('mobile keeps the non-sticky flow (aside not pinned, no internal scroll)', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 720 });
  await page.goto('/learn/backend-architecture-api-contracts');
  const aside = page.locator('aside').first();
  const position = await aside.evaluate((el) => getComputedStyle(el).position);
  expect(position).toBe('static');
  await expect(aside.getByText('قائمة تحقق التطبيق')).toBeVisible();
});
