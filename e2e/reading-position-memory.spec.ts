import { test, expect } from '@playwright/test';

test.describe('reading position memory', () => {
  test('returns the visitor to where they stopped reading on a topic page', async ({ page }) => {
    await page.goto('/learn/project-idea-mvp', { waitUntil: 'networkidle' });
    expect(page.url()).toContain('/learn/project-idea-mvp');
    await page.evaluate(() => window.scrollTo({ top: 1500, behavior: 'instant' }));
    await page.waitForTimeout(700); // allow the throttled save to land
    expect(await page.evaluate(() => window.localStorage.getItem('reading-position-v1:project-idea-mvp'))).not.toBeNull();
    await page.reload({ waitUntil: 'networkidle' });
    await page.waitForTimeout(400); // restore runs shortly after mount
    const y = await page.evaluate(() => window.scrollY);
    expect(y).toBeGreaterThan(1200);
    expect(y).toBeLessThan(1900);
  });

  test('remembers positions independently per page', async ({ page }) => {
    await page.goto('/learn/backend-to-production', { waitUntil: 'networkidle' });
    expect(page.url()).toContain('/learn/backend-to-production');
    await page.evaluate(() => window.scrollTo({ top: 2000, behavior: 'instant' }));
    await page.waitForTimeout(700);
    await page.goto('/learn/discovery-grill-me', { waitUntil: 'networkidle' });
    expect(page.url()).toContain('/learn/discovery-grill-me');
    await page.evaluate(() => window.scrollTo({ top: 800, behavior: 'instant' }));
    await page.waitForTimeout(700);
    // Revisiting each page restores its own saved position.
    await page.goto('/learn/backend-to-production', { waitUntil: 'networkidle' });
    await page.waitForTimeout(400);
    const sessionY = await page.evaluate(() => window.scrollY);
    expect(sessionY).toBeGreaterThan(1700);
    expect(sessionY).toBeLessThan(2400);
    await page.goto('/learn/discovery-grill-me', { waitUntil: 'networkidle' });
    await page.waitForTimeout(400);
    const topicY = await page.evaluate(() => window.scrollY);
    expect(topicY).toBeGreaterThan(600);
    expect(topicY).toBeLessThan(1100);
  });

  test('does not restore after the visitor returned to the top', async ({ page }) => {
    await page.goto('/learn/project-idea-mvp', { waitUntil: 'networkidle' });
    await page.evaluate(() => window.scrollTo({ top: 1500, behavior: 'instant' }));
    await page.waitForTimeout(700);
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
    await page.waitForTimeout(700);
    await page.reload({ waitUntil: 'networkidle' });
    await page.waitForTimeout(400);
    expect(await page.evaluate(() => window.scrollY)).toBe(0);
  });
});
