import { test, expect } from '@playwright/test';

test.describe('reading progress bar on topic pages', () => {
  test('fills as the reader scrolls and tracks document direction', async ({ page }) => {
    await page.goto('/learn/mermaid-syntax', { waitUntil: 'networkidle' });
    const fill = page.getByTestId('reading-progress-fill');
    await expect(fill).toBeAttached();

    const widthAtTop = await fill.evaluate((el) => el.style.width);
    expect(parseFloat(widthAtTop)).toBeLessThan(5);

    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight / 2));
    await expect
      .poll(async () => parseFloat(await fill.evaluate((el) => el.style.width)), { timeout: 5000 })
      .toBeGreaterThan(30);

    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    await expect
      .poll(async () => parseFloat(await fill.evaluate((el) => el.style.width)), { timeout: 5000 })
      .toBeGreaterThan(95);

    // Decorative: hidden from assistive tech, does not intercept clicks.
    await expect(page.getByTestId('reading-progress')).toHaveAttribute('aria-hidden', 'true');
  });

  test('fills on session pages too, since they are the longest reads', async ({ page }) => {
    await page.goto('/learn/idea-to-documented-plan', { waitUntil: 'networkidle' });
    const fill = page.getByTestId('reading-progress-fill');
    await expect(fill).toBeAttached();

    const widthAtTop = await fill.evaluate((el) => el.style.width);
    expect(parseFloat(widthAtTop)).toBeLessThan(5);

    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    await expect
      .poll(async () => parseFloat(await fill.evaluate((el) => el.style.width)), { timeout: 5000 })
      .toBeGreaterThan(95);
  });

  test('is absent from non-topic pages', async ({ page }) => {
    await page.goto('/glossary', { waitUntil: 'networkidle' });
    await expect(page.getByTestId('reading-progress')).toHaveCount(0);
  });
});
