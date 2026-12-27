import { expect, test } from '@playwright/test';
import { spawnSync } from 'node:child_process';
const route = '/learn/services-selectors';
const id = 'services-on-commit-proof';
const title = 'مختبر Django: متى نطلق التنبيه بعد الحفظ؟';

for (const javaScriptEnabled of [true, false]) {
  test(`on_commit lesson is usable at 320px (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto(route + '#' + id);
      const example = page.getByRole('region', { name: title, exact: true });
      await expect(example.getByRole('heading')).toBeFocused();
      const source = await example.locator('pre code').textContent();
      expect(source).toContain('"NAME": ":memory:"');
      const parse = spawnSync('python3', ['-I', '-c', 'import ast,sys; ast.parse(sys.stdin.read())'], { input: source!, env: { NODE_ENV: 'test', PATH: process.env.PATH!}, encoding: 'utf8', timeout: 5000 });
      expect(parse.status, parse.stderr).toBe(0);
      const summary = example.locator('summary');
      expect((await summary.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await summary.press('Enter');
      await expect(summary).toBeFocused();
      await expect(example.locator('details')).toContainText('لا تعاود تنفيذ عملية الحفظ');
      await expect(example).toContainText('لا بريد أو شبكة أو خدمة فعلية');
      if (javaScriptEnabled) {
        await context.grantPermissions(['clipboard-read','clipboard-write']);
        await example.getByRole('button', { name: 'نسخ مختبر on_commit' }).press('Enter');
        await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe(source);
      }
      await example.getByRole('link', { name: 'ارجع لنفس المثال في فهرس الدرس' }).press('Enter');
      await expect(page.locator('#reader-example-index-link-' + id)).toBeFocused();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally { await context.close(); }
  });
}
test('execute rendered on_commit example with an isolated Django 5.2 runtime', async ({ page }) => {
  test.skip(!process.env.AI_DJANGO_TEST_PATH, 'Supply a separate Django 5.2 package directory to run this optional integration check.');
  await page.goto(route + '#' + id);
  const source = await page.getByRole('region', { name: title, exact: true }).locator('pre code').textContent();
  const run = spawnSync('python3', ['-s', '-c', 'import django; assert django.VERSION[:2] == (5, 2)\n' + source], { env: { NODE_ENV: 'test', PATH: process.env.PATH!, PYTHONPATH: process.env.AI_DJANGO_TEST_PATH!}, encoding: 'utf8', timeout: 10000 });
  expect(run.status, run.stderr).toBe(0);
  expect(run.stdout.trim().split('\n')).toEqual(['commit: row and callback','rollback: neither new row nor callback','savepoint: outer only','callback failure: committed row remains']);
});
