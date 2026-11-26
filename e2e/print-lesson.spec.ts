import { test, expect } from '@playwright/test';

test.describe('print rendering of lesson pages', () => {
  test('topic page prints content without navigation chrome', async ({ page }) => {
    await page.goto('/learn/discovery-grill-me', { waitUntil: 'networkidle' });
    await page.emulateMedia({ media: 'print' });
    await expect(page.locator('article.content-area')).toBeVisible();
    await expect(page.locator('header.learning-reader-header h1')).toBeVisible();
    await expect(page.locator('nav[aria-label="محتويات الموضوع"]')).toBeHidden();
    await expect(page.locator('summary', { hasText: 'محتويات الموضوع' })).toBeHidden();
    await expect(page.locator('header.sticky')).toBeHidden();
    await expect(page.locator('article.content-area button').first()).toBeHidden();
  });

  test('session page prints content without the contents nav', async ({ page }) => {
    await page.goto('/learn/backend-to-production', { waitUntil: 'networkidle' });
    await page.emulateMedia({ media: 'print' });
    await expect(page.locator('article.content-area')).toBeVisible();
    await expect(page.locator('nav[aria-label="محتويات الجلسة"]')).toBeHidden();
    await expect(page.locator('summary', { hasText: 'محتويات الجلسة' })).toBeHidden();
  });
});
