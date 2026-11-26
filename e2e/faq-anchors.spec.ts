import { test, expect } from '@playwright/test';

test.describe('faq deep-link anchors', () => {
  test('every faq disclosure carries a unique anchor id', async ({ page }) => {
    await page.goto('/faq', { waitUntil: 'networkidle' });
    const ids = await page.locator('details.faq-item[id]').evaluateAll((els) => els.map((el) => el.id));
    expect(ids.length).toBe(13);
    expect(new Set(ids).size).toBe(13);
    expect(ids[0]).toBe('faq-1');
  });

  test('a faq fragment lands open below the sticky header', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/faq#faq-3', { waitUntil: 'networkidle' });
    const item = page.locator('#faq-3');
    await expect(item).toHaveAttribute('open', '');
    await expect(item.locator('p').first()).toBeVisible();
    const top = await item.evaluate((el) => el.getBoundingClientRect().top);
    expect(top).toBeGreaterThanOrEqual(60);
    expect(top).toBeLessThan(300);
  });

  test('non-matching fragments leave all disclosures closed', async ({ page }) => {
    await page.goto('/faq#nope', { waitUntil: 'networkidle' });
    await expect(page.locator('details.faq-item[open]')).toHaveCount(0);
  });
});
