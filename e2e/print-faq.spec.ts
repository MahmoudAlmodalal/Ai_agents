import { test, expect } from '@playwright/test';

test.describe('print rendering of the FAQ page', () => {
  test('faq disclosures open before printing and restore after', async ({ page }) => {
    await page.goto('/faq', { waitUntil: 'networkidle' });

    // On screen the disclosures stay as the user left them.
    await expect(page.locator('details.faq-item').first()).not.toHaveAttribute('open', '');

    // The print pipeline fires beforeprint: every answer becomes visible on paper.
    await page.evaluate(() => window.dispatchEvent(new Event('beforeprint')));
    await expect(page.locator('details.faq-item[open]')).toHaveCount(13);
    await expect(page.locator('details.faq-item p').first()).toBeVisible();

    // afterprint closes only the ones the expander opened.
    await page.evaluate(() => window.dispatchEvent(new Event('afterprint')));
    await expect(page.locator('details.faq-item[open]')).toHaveCount(0);
  });

  test('faq print keeps user-opened disclosures open after printing', async ({ page }) => {
    await page.goto('/faq', { waitUntil: 'networkidle' });
    await page.locator('details.faq-item summary').first().click();
    await page.evaluate(() => window.dispatchEvent(new Event('beforeprint')));
    await page.evaluate(() => window.dispatchEvent(new Event('afterprint')));
    // The one the user opened stays open; the rest return to closed.
    await expect(page.locator('details.faq-item[open]')).toHaveCount(1);
  });

  test('glossary and faq show a print button on screen but not on paper', async ({ page }) => {
    for (const route of ['/glossary', '/faq']) {
      await page.goto(route, { waitUntil: 'networkidle' });
      const button = page.getByRole('button', { name: 'طباعة كملف PDF' });
      await expect(button).toBeVisible();
      await page.emulateMedia({ media: 'print' });
      await expect(button).toBeHidden();
      await page.emulateMedia({ media: 'screen' });
    }
  });
});
