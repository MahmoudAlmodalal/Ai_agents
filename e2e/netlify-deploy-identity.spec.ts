import { expect, test } from '@playwright/test';
import { spawnSync } from 'node:child_process';

const route = '/learn/netlify-frontend-deployment';
const id = 'netlify-deploy-identity-proof';
const title = 'مختبر المعاينة: نفس الرابط، لكن مش نفس الإصدار دائمًا';

for (const javaScriptEnabled of [true, false]) {
  test(`deploy identity reader at 320px (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto(route + '#' + id);
      const lab = page.getByRole('region', { name: title, exact: true });
      await expect(lab.getByRole('heading')).toBeFocused();
      const source = await lab.locator('pre code').textContent();
      expect(source).toContain('server.listen(0, "127.0.0.1")');
      expect(source).toContain('assert.equal(missing.status, 404)');
      const summary = lab.locator('summary');
      expect((await summary.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await summary.press('Enter');
      await expect(summary).toBeFocused();
      await expect(lab.locator('details')).toContainText('المعاينة ما زالت 200 من A/c1');
      await expect(lab.locator('details')).toContainText('لم نغيّر مؤشر الإنتاج');
      await expect(lab).toContainText('لا نبني أو ننشر تطبيقًا');
      await expect(page.getByRole('link', { name: 'مختبر Next.js المحلي لقيمة البناء' })).toHaveAttribute('href', '/learn/vercel-frontend-deployment#next-public-build-proof');
      if (javaScriptEnabled) {
        await context.grantPermissions(['clipboard-read','clipboard-write']);
        await lab.getByRole('button', { name: 'نسخ مختبر هوية النشر' }).press('Enter');
        await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe(source);
      }
      await lab.getByRole('link', { name: 'ارجع لنفس المثال في فهرس الدرس' }).press('Enter');
      await expect(page.locator('#reader-example-index-link-' + id)).toBeFocused();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally { await context.close(); }
  });
}

test('execute rendered deploy identity model using only its loopback HTTP server', async ({ page }) => {
  await page.goto(route + '#' + id);
  const source = await page.getByRole('region', { name: title, exact: true }).locator('pre code').textContent();
  const run = spawnSync(process.execPath, ['--input-type=module'], {
    input: source!, env: { NODE_ENV: 'test', PATH: process.env.PATH! }, encoding: 'utf8', timeout: 20000,
  });
  expect(run.status, run.stderr).toBe(0);
  expect(run.stdout.trim().split('\n')).toEqual([
    'reviewed: A | c1 | preview',
    'recorded permalink: A | c1 | preview',
    'candidate failed: A | c1 | preview',
    'preview updated: B | c2 | preview',
    'old permalink: A | c1 | preview',
    'new permalink: B | c2 | preview',
    'production unchanged: P | p0 | production',
  ]);
});
