import { expect, test } from '@playwright/test';
import { spawnSync } from 'node:child_process';

const route = '/learn/backend-database-deployment';
const id = 'backend-schema-readiness-proof';
const title = 'مختبر الجاهزية: SELECT 1 نجح، بس المخطط مش جاهز';

for (const javaScriptEnabled of [true, false]) {
  test(`schema readiness reader at 320px (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto(route + '#' + id);
      const lab = page.getByRole('region', { name: title, exact: true });
      await expect(lab.getByRole('heading')).toBeFocused();
      const source = await lab.locator('pre code').textContent();
      expect(source).toContain('SELECT id, status FROM loans LIMIT 0');
      expect(source).toContain('PRAGMA query_only = ON');
      expect(source).toContain('sqlite3.connect(":memory:", check_same_thread=False)');
      const parse = spawnSync('python3', ['-I','-c','import ast,sys; ast.parse(sys.stdin.read())'], {
        input: source!, env: { NODE_ENV: 'test', PATH: process.env.PATH! }, encoding: 'utf8', timeout: 5000,
      });
      expect(parse.status, parse.stderr).toBe(0);
      const summary = lab.locator('summary');
      expect((await summary.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await summary.press('Enter');
      await expect(summary).toBeFocused();
      await expect(lab.locator('details')).toContainText('الجدول موجود، لكن العمود status غير موجود');
      await expect(lab.locator('details')).toContainText('لا تُعدّل قاعدة البيانات تلقائيًا من مسار الصحة');
      await expect(lab).toContainText('لا إثبات مطابقة المخطط كله أو هدف قاعدة البيانات');
      if (javaScriptEnabled) {
        await context.grantPermissions(['clipboard-read','clipboard-write']);
        await lab.getByRole('button', { name: 'نسخ مختبر جاهزية المخطط' }).press('Enter');
        await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe(source);
      }
      await lab.getByRole('link', { name: 'ارجع لنفس المثال في فهرس الدرس' }).press('Enter');
      await expect(page.locator('#reader-example-index-link-' + id)).toBeFocused();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally { await context.close(); }
  });
}

test('execute rendered FastAPI schema readiness lab with actual local SQLite', async ({ page }) => {
  test.skip(process.env.AI_FASTAPI_TEST !== '1', 'Opt in when a compatible FastAPI and TestClient runtime is installed.');
  await page.goto(route + '#' + id);
  const source = await page.getByRole('region', { name: title, exact: true }).locator('pre code').textContent();
  const run = spawnSync('python3', ['-I', '-c', source!], {
    env: { NODE_ENV: 'test', PATH: process.env.PATH! }, encoding: 'utf8', timeout: 15000,
  });
  expect(run.status, run.stderr).toBe(0);
  expect(run.stdout.trim().split('\n')).toEqual([
    'closed connection: 200 | 503 | 503',
    'missing table: 200 | 200 | 503',
    'old schema: 200 | 200 | 503',
    'required columns: 200 | 200 | 200',
  ]);
});
