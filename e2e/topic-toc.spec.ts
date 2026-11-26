import { test, expect } from '@playwright/test';

test.describe('topic table of contents', () => {
  test('topic page shows a contents nav that deep-links to sections', async ({ page }) => {
    await page.goto('/learn/discovery-grill-me', { waitUntil: 'networkidle' });
    const nav = page.locator('nav[aria-label="محتويات الموضوع"]');
    await expect(nav).toBeVisible();
    const links = nav.locator('a[href^="#topic-section-"]');
    expect(await links.count()).toBeGreaterThanOrEqual(2);
    const second = links.nth(1);
    const href = await second.getAttribute('href');
    expect(href).toBe('#topic-section-2');
    await second.click();
    await page.waitForTimeout(1500); // smooth scroll settles
    expect(page.url()).toContain('#topic-section-2');
    const rectTop = await page.evaluate(() => document.getElementById('topic-section-2')?.getBoundingClientRect().top ?? -1);
    expect(rectTop).toBeGreaterThan(0);
    expect(rectTop).toBeLessThan(250);
    // scroll-spy marks the reached section
    await expect(links.nth(1)).toHaveAttribute('aria-current', 'location');
  });

  test('deep link into a topic section lands on the section', async ({ page }) => {
    await page.goto('/learn/discovery-grill-me#topic-section-1', { waitUntil: 'networkidle' });
    await page.waitForTimeout(1500);
    const rectTop = await page.evaluate(() => document.getElementById('topic-section-1')?.getBoundingClientRect().top ?? -1);
    expect(rectTop).toBeGreaterThan(0);
    expect(rectTop).toBeLessThan(250);
  });

  test('session contents nav keeps its session label and anchors', async ({ page }) => {
    await page.goto('/learn/backend-to-production', { waitUntil: 'networkidle' });
    const nav = page.locator('nav[aria-label="محتويات الجلسة"]');
    await expect(nav).toBeVisible();
    await expect(nav.locator('a[href="#foundation"]')).toBeVisible();
  });
});
