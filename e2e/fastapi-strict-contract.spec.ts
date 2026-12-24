import { expect, test } from '@playwright/test';
import { spawnSync } from 'node:child_process';
const route = '/learn/fastapi-backend';
const id = 'fastapi-strict-contract-proof';
const title = 'مختبر FastAPI: هل النص "2" والعدد 2 نفس الطلب؟';

for (const javaScriptEnabled of [true, false]) {
  test(`FastAPI contract exercise works at 320px (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto(route + '#' + id);
      const example = page.getByRole('region', { name: title, exact: true });
      await expect(example.getByRole('heading')).toBeFocused();
      const source = await example.locator('pre code').textContent();
      expect(source).not.toBeNull();
      const parsed = spawnSync('python3', ['-I', '-c', 'import ast,sys; ast.parse(sys.stdin.read())'], { input: source!, env: { NODE_ENV: 'test', PATH: process.env.PATH! }, encoding: 'utf8', timeout: 5000 });
      expect(parsed.status, parsed.stderr).toBe(0);
      expect(source).toContain('response_model=PreviewOut');
      expect(source).toContain('assert called[before:]');
      await expect(example).toContainText('لا يختبر مفاتيح JSON المكررة');
      const summary = example.locator('summary');
      expect((await summary.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await summary.press('Enter');
      await expect(summary).toBeFocused();
      await expect(example.locator('details')).toContainText('المرن 200، والصارم 422');
      if (javaScriptEnabled) {
        await context.grantPermissions(['clipboard-read', 'clipboard-write']);
        await example.getByRole('button', { name: 'نسخ مختبر عقد FastAPI' }).press('Enter');
        await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe(source);
      }
      await example.getByRole('link', { name: 'ارجع لنفس المثال في فهرس الدرس' }).press('Enter');
      await expect(page.locator('#reader-example-index-link-' + id)).toBeFocused();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
    }
  });
}

test('execute rendered FastAPI example in the locally installed Pydantic v2 runtime', async ({ page }) => {
  test.skip(process.env.AI_FASTAPI_TEST !== '1', 'Enable this optional check in a Python environment with FastAPI, Pydantic v2 and httpx.');
  await page.goto(route + '#' + id);
  const source = await page.getByRole('region', { name: title, exact: true }).locator('pre code').textContent();
  const run = spawnSync('python3', ['-I', '-c', source!], { env: { NODE_ENV: 'test', PATH: process.env.PATH! }, encoding: 'utf8', timeout: 15000 });
  expect(run.status, run.stderr).toBe(0);
  expect(run.stdout.trim().split('\n')).toEqual(['number 200 200','numeric-string 200 422','boolean 200 422','extra 200 422','zero 422 422','fraction 422 422','missing 422 422','accepted responses: exact public fields']);
});
