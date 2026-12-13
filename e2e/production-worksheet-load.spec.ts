import { expect, test } from '@playwright/test';

const deepLinks = [
  [15, 'qa-proof-stubbed-response', 'محدودية الردّ التمثيلي'],
  [15, 'qa-evidence-worksheet', 'قالب أدلة الاختبار'],
  [18, 'release-decision-worksheet', 'قالب قرار الإصدار'],
] as const;

for (const [lesson, id, label] of deepLinks) {
  test(`slow scripts keep ${label} visible when opened from a direct link`, async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 800 });
    let release!: () => void;
    const scripts = new Promise<void>(resolve => { release = resolve; });
    await page.route(url => url.pathname.startsWith('/_next/static/') && url.pathname.endsWith('.js'), async route => {
      await scripts;
      await route.continue();
    });
    const summary = page.locator(`#${id}`);
    try {
      await page.goto(`/learn/production/${lesson}#${id}`, { waitUntil: 'commit' });
      await expect(summary).toBeAttached();
    } finally {
      release();
    }
    await expect(summary.locator('..')).toHaveAttribute('open', '');
    await expect(summary).toBeFocused();
    await expect(summary).toBeInViewport();
    await expect.poll(() => summary.evaluate(node => node.getBoundingClientRect().top >=
      (document.querySelector('.site-header-main')?.getBoundingClientRect().bottom ?? 0)
    )).toBe(true);
  });
}
