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

test.describe('restoration yields to stronger claims on the opening position', () => {
  test('explicit hash/deep links land on the anchor, not the saved position', async ({ page }) => {
    await page.goto('/learn/backend-to-production', { waitUntil: 'networkidle' });
    await page.evaluate(() => window.scrollTo({ top: 2000, behavior: 'instant' }));
    await page.waitForTimeout(700);
    expect(await page.evaluate(() => window.localStorage.getItem('reading-position-v1:backend-to-production'))).not.toBeNull();
    await page.goto('/learn/backend-to-production#foundation', { waitUntil: 'networkidle' });
    // The site sets scroll-behavior: smooth, so the browser animates the
    // anchor jump; wait for it to settle, then check the element sits at
    // the top of the viewport (below the sticky header), not at the saved
    // reading position.
    await page.waitForTimeout(1600);
    const rectTop = await page.evaluate(() => document.getElementById('foundation')?.getBoundingClientRect().top ?? -1);
    expect(rectTop).toBeGreaterThan(0);
    expect(rectTop).toBeLessThan(250);
    const y = await page.evaluate(() => window.scrollY);
    expect(Math.abs(y - 2000)).toBeGreaterThan(400); // not the saved position
  });

  test('browser back/forward restoration wins over the saved position', async ({ page }) => {
    await page.goto('/learn/project-idea-mvp', { waitUntil: 'networkidle' });
    await page.evaluate(() => window.scrollTo({ top: 1500, behavior: 'instant' }));
    await page.waitForTimeout(700);
    await page.goto('/', { waitUntil: 'networkidle' });
    // Change the stored value to something far from 1500; the component is
    // not mounted on the home page, so nothing rewrites it there.
    await page.evaluate(() => window.localStorage.setItem('reading-position-v1:project-idea-mvp', '3200'));
    await page.goBack({ waitUntil: 'networkidle' });
    await page.waitForTimeout(900); // allow any smooth restoration to settle
    const y = await page.evaluate(() => window.scrollY);
    expect(y).toBeLessThan(2600);
    expect(y).toBeGreaterThan(1100);
  });
});
