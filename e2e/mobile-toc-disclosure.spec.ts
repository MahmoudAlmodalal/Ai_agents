import { test, expect } from '@playwright/test';

const MOBILE = { width: 390, height: 844 };

test.describe('mobile contents disclosure', () => {
  test('topic page shows a collapsible contents panel above the article on mobile', async ({ page }) => {
    await page.setViewportSize(MOBILE);
    await page.goto('/learn/discovery-grill-me', { waitUntil: 'networkidle' });
    const summary = page.locator('summary', { hasText: 'محتويات الموضوع' });
    await expect(summary).toBeVisible();
    // The panel sits before the article content.
    const summaryTop = (await summary.boundingBox())!.y;
    const articleTop = (await page.locator('article.content-area').boundingBox())!.y;
    expect(summaryTop).toBeLessThan(articleTop);
    // The aside instance is hidden on mobile.
    await expect(page.locator('nav[aria-label="محتويات الموضوع"]')).toBeHidden();
    // Opening the panel reveals working deep links.
    await summary.click();
    const second = page.locator('details a[href="#topic-section-2"]');
    await expect(second).toBeVisible();
    await second.click();
    await page.waitForTimeout(1200);
    expect(page.url()).toContain('#topic-section-2');
  });

  test('session page shows the disclosure on mobile with session anchors', async ({ page }) => {
    await page.setViewportSize(MOBILE);
    await page.goto('/learn/backend-to-production', { waitUntil: 'networkidle' });
    const summary = page.locator('summary', { hasText: 'محتويات الجلسة' });
    await expect(summary).toBeVisible();
    await expect(page.locator('nav[aria-label="محتويات الجلسة"]')).toBeHidden();
    await summary.click();
    await expect(page.locator('details a[href="#foundation"]')).toBeVisible();
  });

  test('topic with authored heading ids deep-links from the mobile disclosure', async ({ page }) => {
    await page.setViewportSize(MOBILE);
    await page.goto('/learn/project-idea-mvp', { waitUntil: 'networkidle' });
    const summary = page.locator('summary', { hasText: 'محتويات الموضوع' });
    await expect(summary).toBeVisible();
    await summary.click();
    const link = page.locator('details a[href="#idea-mistakes-title"]');
    await expect(link).toBeVisible();
    await link.click();
    await page.waitForTimeout(1200);
    expect(page.url()).toContain('#idea-mistakes-title');
    const top = await page.evaluate(() => document.getElementById('idea-mistakes-title')?.getBoundingClientRect().top ?? -1);
    expect(top).toBeGreaterThan(0);
    expect(top).toBeLessThan(250);
  });

  test('desktop keeps the aside nav and hides the disclosure', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 720 });
    await page.goto('/learn/discovery-grill-me', { waitUntil: 'networkidle' });
    await expect(page.locator('nav[aria-label="محتويات الموضوع"]')).toBeVisible();
    await expect(page.locator('summary', { hasText: 'محتويات الموضوع' })).toBeHidden();
    await page.goto('/learn/backend-to-production', { waitUntil: 'networkidle' });
    await expect(page.locator('nav[aria-label="محتويات الجلسة"]')).toBeVisible();
    await expect(page.locator('summary', { hasText: 'محتويات الجلسة' })).toBeHidden();
  });
});
