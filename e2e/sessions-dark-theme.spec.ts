import { test, expect } from '@playwright/test';

for (const slug of ['idea-to-documented-plan', 'backend-to-production']) {
  test(`session ${slug} renders cleanly in dark theme`, async ({ page }) => {
    const pageErrors: string[] = [];
    page.on('pageerror', (error) => pageErrors.push(error.message));

    await page.goto(`/learn/${slug}`);
    await page.getByRole('button', { name: 'التحويل إلى النمط الليلي' }).first().click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    await expect.poll(() => page.evaluate(() => getComputedStyle(document.body).backgroundColor)).toBe('rgb(16, 22, 19)');

    await page.screenshot({ path: `/home/sandbox/shots/${slug}-dark-top.png` });
    await page.locator('#checklist').scrollIntoViewIfNeeded();
    await expect(page.locator('.checklist-card input[type="checkbox"]').first()).toBeVisible();
    await page.screenshot({ path: `/home/sandbox/shots/${slug}-dark-checklist.png` });

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth
    );
    expect(overflow).toBeLessThanOrEqual(1);
    expect(pageErrors).toEqual([]);
  });
}
