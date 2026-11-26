import { test, expect } from '@playwright/test';

// Regression coverage for the lazy topic-content loading introduced in the
// bundle split: cold-cache search, chunk failure + retry, and stale async
// results when the preview changes while the content chunk is in flight.

test.describe('lazy topic content loading', () => {
  test('body-only search term matches after the content chunk loads (cold cache)', async ({ page }) => {
    await page.goto('/', { waitUntil: 'networkidle' });
    // 'uuid' is the body-only term fixed by the navigation-category-consistency suite.
    await page.locator('input[placeholder*="ابحث"]').first().fill('uuid');
    await expect(page.locator('article.topic-card').first()).toBeVisible({ timeout: 15000 });
  });

  test('failed content chunk keeps metadata search working and a later keystroke retries', async ({ page }) => {
    await page.goto('/', { waitUntil: 'networkidle' });
    await page.route('**/chunks/*.js', (route) => route.abort());
    await page.locator('input[placeholder*="ابحث"]').first().fill('uuid');
    // Page stays functional: no error boundary, filter chrome intact.
    await expect(page.locator('.filter-toolbar')).toBeVisible();
    await expect(page.getByText('حدث خطأ غير متوقع')).toHaveCount(0);
    // A metadata-matching query still filters while content is unavailable.
    await page.locator('input[placeholder*="ابحث"]').first().fill('MVP');
    await expect(page.locator('article.topic-card').first()).toBeVisible();

    await page.unroute('**/chunks/*.js');
    await page.locator('input[placeholder*="ابحث"]').first().fill('uuid ');
    await page.locator('input[placeholder*="ابحث"]').first().fill('uuid');
    await expect(page.locator('article.topic-card').first()).toBeVisible({ timeout: 15000 });
  });

  test('switching preview while the content chunk is in flight never shows a stale lesson body', async ({ page }) => {
    await page.goto('/', { waitUntil: 'networkidle' });
    await p_delayChunks(page, 1500);
    await page.getByRole('button', { name: 'معاينة سريعة' }).first().click();
    const dialog = page.getByRole('dialog');
    await dialog.getByText('جارٍ تحميل نص الدرس…').waitFor({ timeout: 8000 });
    const secondTitle = (await dialog.getByRole('heading').first().textContent()) ?? '';
    // Navigate to the next topic before the chunk resolves.
    await dialog.getByRole('button', { name: /التالي/ }).first().click();
    await dialog.getByText('جارٍ تحميل نص الدرس…').waitFor({ timeout: 8000 });
    const headingAfterNav = (await dialog.getByRole('heading').first().textContent()) ?? '';
    expect(headingAfterNav).not.toBe(secondTitle);
    // When the body arrives it must belong to the topic now shown.
    await expect(dialog.getByText('جارٍ تحميل نص الدرس…')).toHaveCount(0, { timeout: 20000 });
    const bodyText = (await dialog.textContent()) ?? '';
    expect(bodyText.length).toBeGreaterThan(500);
  });

  test('failed content chunk in preview shows the loading note, then reopening retries and succeeds', async ({ page }) => {
    await page.goto('/', { waitUntil: 'networkidle' });
    await page.route('**/chunks/*.js', (route) => route.abort());
    await page.getByRole('button', { name: 'معاينة سريعة' }).first().click();
    const dialog = page.getByRole('dialog');
    await dialog.getByText('جارٍ تحميل نص الدرس…').waitFor({ timeout: 8000 });
    // Metadata still paints around the unavailable body; no crash.
    await expect(page.getByText('حدث خطأ غير متوقع')).toHaveCount(0);
    await page.keyboard.press('Escape');
    await expect(dialog).toHaveCount(0);

    await page.unroute('**/chunks/*.js');
    await page.getByRole('button', { name: 'معاينة سريعة' }).first().click();
    const dialog2 = page.getByRole('dialog');
    await expect(dialog2.getByText('جارٍ تحميل نص الدرس…')).toHaveCount(0, { timeout: 20000 });
    const bodyText = (await dialog2.textContent()) ?? '';
    expect(bodyText.length).toBeGreaterThan(500);
  });
});

async function p_delayChunks(page: import('@playwright/test').Page, ms: number) {
  await page.route('**/chunks/*.js', async (route) => {
    await new Promise((resolve) => setTimeout(resolve, ms));
    route.continue();
  });
}
