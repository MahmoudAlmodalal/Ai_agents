import { expect, test, type Locator } from '@playwright/test';

const filenames = ['app/layout-lab/Counter.jsx', 'app/layout-lab/layout.jsx', 'app/layout-lab/one/page.jsx', 'app/layout-lab/two/page.jsx'];
async function verifyHeaderNames(example: Locator) {
  const labels = example.locator('.code-header .code-lang');
  await expect(labels).toHaveCount(filenames.length);
  for (const [i, filename] of filenames.entries()) {
    const label = labels.nth(i);
    await expect(label).toHaveText(filename);
    await expect(label).toHaveCSS('text-transform', 'none');
    await expect(label).toHaveCSS('direction', 'ltr');
    // innerText reflects rendered CSS case, not just the original DOM string.
    expect(await label.innerText()).toBe(filename);
    const fits = await label.evaluate(el => {
      const range = document.createRange();
      range.selectNodeContents(el);
      const header = el.closest('.code-header')!.getBoundingClientRect();
      return Array.from(range.getClientRects()).every(r => r.left >= header.left && r.right <= header.right);
    });
    expect(fits, filename).toBe(true);
  }
}

for (const javaScriptEnabled of [true, false]) {
  test(`exact JSX filenames retain visible case at 320px and in print (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }, testInfo) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto('/learn/nextjs-app-router#next-navigation-state-example');
      const example = page.locator('#next-navigation-state-example').locator('..');
      if (javaScriptEnabled) await expect(example.locator('button.copy-btn').first()).toBeVisible();
      await verifyHeaderNames(example);
      const first = example.locator('.code-container').first();
      const original = await first.locator('pre code').textContent();
      await first.locator('.code-header').screenshot({ path: testInfo.outputPath('exact-file-case-320.png') });
      if (javaScriptEnabled) {
        const toggle = first.getByRole('button', { name: /^لفّ السطور:/ });
        await expect(toggle).toBeVisible();
        expect((await toggle.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        const pre = first.locator('pre');
        await pre.evaluate(node => { node.scrollLeft = 30; });
        const before = await pre.evaluate(node => node.scrollLeft);
        expect(before).toBeGreaterThan(0);
        await toggle.press('Enter');
        await expect(toggle).toBeFocused();
        await expect(toggle).toHaveAttribute('aria-pressed', 'true');
        await expect.poll(() => pre.evaluate(node => node.scrollWidth - node.clientWidth)).toBeLessThanOrEqual(1);
        await toggle.press('Space');
        await expect(toggle).toHaveAttribute('aria-pressed', 'false');
        expect(await pre.evaluate(node => node.scrollLeft)).toBe(before);
        await verifyHeaderNames(example);
      } else await expect(first.getByRole('button')).toHaveCount(0);
      expect(await first.locator('pre code').textContent()).toBe(original);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
      await page.emulateMedia({ media: 'print' });
      await verifyHeaderNames(example);
      expect(await first.locator('pre code').textContent()).toBe(original);
    } finally { await context.close(); }
  });
}

test('quick preview uses the same exact visible labels without opening a lesson', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/');
  const search = page.getByRole('button', { name: 'البحث', exact: true });
  await expect(search).toBeEnabled();
  await search.press('Enter');
  await expect(page.getByRole('searchbox', { name: 'ابحث في المواضيع', exact: true })).toBeVisible();
  await page.getByRole('searchbox', { name: 'ابحث في المواضيع', exact: true }).fill('درس 33');
  const card = page.locator('article.topic-card').filter({ has: page.locator('a[data-catalog-result="nextjs-app-router:read"]') });
  const opener = card.getByRole('button', { name: 'معاينة سريعة' });
  await expect(opener).toBeVisible();
  const beforeUrl = page.url();
  await opener.press('Enter');
  const dialog = page.getByRole('dialog');
  const example = dialog.locator('#next-navigation-state-example').locator('..');
  await verifyHeaderNames(example);
  await page.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0);
  await expect(opener).toBeFocused();
  await expect(page).toHaveURL(beforeUrl);
});
