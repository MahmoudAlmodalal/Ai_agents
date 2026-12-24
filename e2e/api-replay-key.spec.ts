import { expect, test } from '@playwright/test';
import { spawnSync } from 'node:child_process';

const route = '/learn/frontend-backend-integration';
const id = 'api-replay-key-proof';
const title = 'مختبر HTTP: نفس المفتاح، مش عملية جديدة';

for (const javaScriptEnabled of [true, false]) {
  test(`idempotency contract and limits at 320px (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto(route + '#' + id);
      const example = page.getByRole('region', { name: title, exact: true });
      await expect(example.getByRole('heading')).toBeFocused();
      const source = await example.locator('pre code').textContent();
      expect(source).toContain('records.set(key, record)');
      expect(source).toContain('return response.destroy()');
      const summary = example.locator('summary');
      expect((await summary.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await summary.press('Enter');
      await expect(summary).toBeFocused();
      await expect(example.locator('details')).toContainText('المفتاح الجديد قد ينشئ عملية ثانية');
      await expect(example).toContainText('لا يثبت التزامن أو الاستمرار بعد إعادة التشغيل');
      if (javaScriptEnabled) {
        await context.grantPermissions(['clipboard-read','clipboard-write']);
        await example.getByRole('button', { name: 'نسخ مختبر مفتاح منع التكرار' }).press('Enter');
        await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe(source);
      }
      await example.getByRole('link', { name: 'ارجع لنفس المثال في فهرس الدرس' }).press('Enter');
      await expect(page.locator('#reader-example-index-link-' + id)).toBeFocused();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally { await context.close(); }
  });
}

test('execute the rendered HTTP replay lab against its own loopback server', async ({ page }) => {
  await page.goto(route + '#' + id);
  const source = await page.getByRole('region', { name: title, exact: true }).locator('pre code').textContent();
  const result = spawnSync(process.execPath, ['--input-type=module'], {
    input: source!, env: { NODE_ENV: 'test', PATH: process.env.PATH! }, encoding: 'utf8', timeout: 20000,
  });
  expect(result.status, result.stderr).toBe(0);
  expect(result.stdout.trim().split('\n')).toEqual([
    'lost response: one record already stored',
    'read: 200 | id 1 | one record',
    'same key + same body: 201 | id 1 | one record',
    'same key + changed body: 409 | original remains',
    'new key + same body: 201 | id 2 | two records',
  ]);
});
