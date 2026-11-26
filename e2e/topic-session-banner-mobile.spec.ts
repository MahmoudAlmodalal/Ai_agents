import { test, expect } from '@playwright/test';

test('linked-session banner text gets a full row on mobile instead of a squeezed column', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/learn/discovery-grill-me', { waitUntil: 'networkidle' });
  const banner = page.locator('section[aria-label="الجلسة التطبيقية المرتبطة"]');
  await expect(banner).toBeVisible();
  const bannerWidth = (await banner.boundingBox())!.width;
  const textWidth = (await banner.locator('p').boundingBox())!.width;
  expect(textWidth).toBeGreaterThan(bannerWidth * 0.85);
  expect(textWidth).toBeLessThanOrEqual(bannerWidth);
});

test('desktop keeps the banner text and button on one row', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.goto('/learn/discovery-grill-me', { waitUntil: 'networkidle' });
  const banner = page.locator('section[aria-label="الجلسة التطبيقية المرتبطة"]');
  const p = banner.locator('p');
  const button = banner.locator('a', { hasText: 'انتقل إلى الجلسة' });
  const pBox = (await p.boundingBox())!;
  const btnBox = (await button.boundingBox())!;
  expect(Math.abs(pBox.y - btnBox.y)).toBeLessThan(30);
  expect(pBox.width).toBeGreaterThan(300);
});
