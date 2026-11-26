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
    // The linked-session banner action is a link, not a button: still chrome on paper.
    await expect(page.locator('section[aria-label="الجلسة التطبيقية المرتبطة"] a', { hasText: 'انتقل إلى الجلسة' })).toBeHidden();
    // ...while the banner's informative text stays.
    await expect(page.locator('section[aria-label="الجلسة التطبيقية المرتبطة"] p')).toBeVisible();
    // Footer and prev/next navigation are link chrome on paper.
    await expect(page.locator('footer')).toBeHidden();
    await expect(page.locator('nav[aria-label="التنقل بين المواضيع"]')).toBeHidden();
    // Table rows are kept whole across page breaks.
    const rowBreak = await page.locator('article.content-area tr').first().evaluate((el) => getComputedStyle(el).breakInside);
    expect(rowBreak).toBe('avoid');
  });

  test('session page prints content without the contents nav', async ({ page }) => {
    await page.goto('/learn/backend-to-production', { waitUntil: 'networkidle' });
    await page.emulateMedia({ media: 'print' });
    await expect(page.locator('article.content-area')).toBeVisible();
    await expect(page.locator('nav[aria-label="محتويات الجلسة"]')).toBeHidden();
    await expect(page.locator('summary', { hasText: 'محتويات الجلسة' })).toBeHidden();
    await expect(page.locator('nav[aria-label="التنقل بعد الجلسة"]')).toBeHidden();
    await expect(page.locator('nav[aria-label="مسار الجلسات التطبيقية"]')).toBeHidden();
  });
});
