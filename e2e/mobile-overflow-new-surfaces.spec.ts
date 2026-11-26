import { test, expect } from '@playwright/test';

const pages = [
  { path: '/learn/backend-architecture-api-contracts', name: 'topic page with session banner' },
  { path: '/learn', name: 'learn index with session cards' },
  { path: '/dashboard', name: 'dashboard sessions section' },
  { path: '/prompts/prompt-12-erd-dbml-mermaid', name: 'prompt page with session backlinks' },
  { path: '/', name: 'home' },
];

for (const { path, name } of pages) {
  test(`no horizontal overflow on mobile: ${name}`, async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 720 });
    await page.goto(path);
    await page.waitForTimeout(400);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow, `horizontal overflow of ${overflow}px on ${path}`).toBeLessThanOrEqual(0);
  });
}

test('topic session banner is fully visible on mobile', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 720 });
  await page.goto('/learn/backend-architecture-api-contracts');
  const banner = page.getByRole('region', { name: 'الجلسة التطبيقية المرتبطة' });
  await expect(banner).toBeVisible();
  await expect(banner.getByRole('link', { name: 'انتقل إلى الجلسة' })).toBeVisible();
});
