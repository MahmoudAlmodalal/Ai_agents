import { expect, test } from '@playwright/test';
import { spawnSync } from 'node:child_process';
const route = '/learn/auth-permissions';
const id = 'auth-scoped-pages-proof';
const title = 'مختبر: صفحة الطلبات تعرض طلباتي فقط، شو عن العدد الكلي؟';

for (const javaScriptEnabled of [true, false]) {
  test(`scoped list and detail permissions lesson at 320px (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto(route + '#' + id);
      const example = page.getByRole('region', { name: title, exact: true });
      await expect(example.getByRole('heading')).toBeFocused();
      const code = await example.locator('pre code').textContent();
      expect(code).toContain('"total": len(scoped)');
      expect(code).toContain('app.dependency_overrides.clear()');
      const parsed = spawnSync('python3', ['-I', '-c', 'import ast,sys; ast.parse(sys.stdin.read())'], {input: code!, env: { NODE_ENV: 'test', PATH: process.env.PATH! }, encoding: 'utf8', timeout: 5000});
      expect(parsed.status, parsed.stderr).toBe(0);
      await expect(example).toContainText('لا يوجد JWT أو قاعدة بيانات أو حفظ');
      const summary = example.locator('summary');
      expect((await summary.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await summary.press('Enter');
      await expect(summary).toBeFocused();
      await expect(example.locator('details')).toContainText('نفس رمز وجسم 404');
      await expect(example.locator('details')).toContainText('لا يثبت ذلك عدم كشف الوجود عبر التوقيت');
      await example.getByRole('link', { name: 'ارجع لنفس المثال في فهرس الدرس' }).press('Enter');
      await expect(page.locator('#reader-example-index-link-' + id)).toBeFocused();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
    }
  });
}

test('execute the rendered scoped authorization fixture using FastAPI TestClient', async ({ page }) => {
  test.skip(process.env.AI_FASTAPI_TEST !== '1', 'Requires an installed FastAPI and httpx test runtime.');
  await page.goto(route + '#' + id);
  const code = await page.getByRole('region', { name: title, exact: true }).locator('pre code').textContent();
  const run = spawnSync('python3', ['-I', '-c', code!], { env: { NODE_ENV: 'test', PATH: process.env.PATH! }, encoding: 'utf8', timeout: 15000 });
  expect(run.status, run.stderr).toBe(0);
  expect(run.stdout.trim().split('\n')).toEqual(['anonymous: 401','A two scoped pages; own 200; other and missing 404','B two scoped pages; own 200; other and missing 404','C: empty scope, total 0','non-student route: 403','override removed: 401']);
});
