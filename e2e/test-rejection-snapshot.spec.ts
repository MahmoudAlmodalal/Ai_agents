import { expect, test } from '@playwright/test';
import { spawnSync } from 'node:child_process';

const route = '/learn/full-stack-journey-testing';
const id = 'test-rejection-snapshot-proof';
const title = 'مختبر الاختبار: نفس الرد ونفس العدد، بس سجل تغيّر';

for (const javaScriptEnabled of [true, false]) {
  test(`rejection snapshot proof at 320px (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto(route + '#' + id);
      const example = page.getByRole('region', { name: title, exact: true });
      await expect(example.getByRole('heading')).toBeFocused();
      const source = await example.locator('pre code').textContent();
      expect(source).toContain('sqlite3.connect(":memory:")');
      expect(source).toContain('SELECT id, item, status FROM loans ORDER BY id');
      const summary = example.locator('summary');
      expect((await summary.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await summary.press('Enter');
      await expect(summary).toBeFocused();
      await expect(example.locator('details')).toContainText('الاختبار الضعيف نجح رغم الخلل');
      await expect(example.locator('details')).toContainText('لا يعني أن سكربت التدريب نفسه تعطل');
      await expect(example).toContainText('لا تختبر HTTP أو المتصفح أو صلاحيات المشروع');
      if (javaScriptEnabled) {
        await context.grantPermissions(['clipboard-read','clipboard-write']);
        await example.getByRole('button', { name: 'نسخ مختبر فحص الصفوف قبل وبعد' }).press('Enter');
        await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe(source);
      }
      await example.getByRole('link', { name: 'ارجع لنفس المثال في فهرس الدرس' }).press('Enter');
      await expect(page.locator('#reader-example-index-link-' + id)).toBeFocused();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally { await context.close(); }
  });
}

test('execute rendered rejection snapshot lab against fresh in-memory SQLite fixtures', async ({ page }) => {
  await page.goto(route + '#' + id);
  const source = await page.getByRole('region', { name: title, exact: true }).locator('pre code').textContent();
  const run = spawnSync('python3', ['-I', '-c', source!], {
    env: { NODE_ENV: 'test', PATH: process.env.PATH! }, encoding: 'utf8', timeout: 5000,
  });
  expect(run.status, run.stderr).toBe(0);
  expect(run.stdout.trim().split('\n')).toEqual([
    'correct / count: Passed',
    'bug / count: Passed',
    'correct / rows: Passed',
    "before: [('L-01', 'CAMERA', 'approved'), ('L-02', 'MIC', 'approved')]",
    "after:  [('L-01', 'CAMERA', 'approved'), ('L-02', 'MIC', 'cancelled')]",
    'bug / rows: Failed: Existing row changed',
  ]);
});
