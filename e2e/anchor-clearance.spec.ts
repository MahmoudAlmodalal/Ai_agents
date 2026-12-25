import { expect, test, type Locator } from '@playwright/test';

// An element can be "in the viewport" but entirely behind a sticky header.
// Measure the actual top and bottom relative to the live header rectangle.
async function visibleBelowHeader(target: Locator) {
  await expect(target).toBeFocused();
  await expect.poll(() => target.evaluate(element => {
    const header = document.querySelector('.site-header-main')!;
    return element.getBoundingClientRect().top - header.getBoundingClientRect().bottom;
  })).toBeGreaterThanOrEqual(0);
  await expect.poll(() => target.evaluate(element => element.getBoundingClientRect().bottom)).toBeLessThanOrEqual(800);
}

for (const javaScriptEnabled of [true, false]) {
  test(`first lab shortcut remains below sticky header on return and direct fragment (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }, testInfo) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto('/start');
      const shortcut = page.locator('#shortcut-start-local-lab');
      await shortcut.press('Enter');
      const title = page.locator('#start-local-lab');
      await visibleBelowHeader(title);
      const starter = page.getByRole('region', { name: 'جرّب مختبرًا صغيرًا قبل مشروعك' });
      await starter.getByRole('link', { name: 'ارجع لاختصار أول مختبر' }).press('Enter');
      await expect(page).toHaveURL('/start#shortcut-start-local-lab');
      await visibleBelowHeader(shortcut);
      await page.screenshot({ path: testInfo.outputPath('start-return-320.png') });
      await page.goto('/learn');
      await page.goto('/start#shortcut-start-local-lab');
      await visibleBelowHeader(shortcut);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally { await context.close(); }
  });

  test(`PDF review link opens its nested heading below the sticky header (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }, testInfo) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto('/learn/production/20#demo-pin-evidence');
      const summary = page.locator('#demo-pin-evidence');
      const details = summary.locator('..');
      if (!(await details.evaluate(node => (node as HTMLDetailsElement).open))) await summary.press('Enter');
      await details.getByRole('link', { name: 'راجع فحص البحث والنسخ من ملف PDF' }).press('Enter');
      await expect(page).toHaveURL('/learn/production/18#release-pdf-text-layer');
      const heading = page.locator('#release-pdf-text-layer');
      await visibleBelowHeader(heading);
      await expect(heading.locator('..')).toContainText('النسخ لم يُفحص');
      await page.screenshot({ path: testInfo.outputPath('pdf-heading-320.png') });
      await page.goto('/learn/production');
      await page.goto('/learn/production/18#release-pdf-text-layer');
      await visibleBelowHeader(heading);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally { await context.close(); }
  });
}
