import { expect, test } from '@playwright/test';
import { spawnSync } from 'node:child_process';

const route = '/learn/linux-server-operations';
const id = 'linux-parent-traversal-proof';
const title = 'مختبر Linux: الملف قابل للقراءة، بس المجلد الأب يمنع الوصول';

for (const javaScriptEnabled of [true, false]) {
  test(`Linux path traversal reader at 320px (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto(route + '#' + id);
      const lab = page.getByRole('region', { name: title, exact: true });
      await expect(lab.getByRole('heading')).toBeFocused();
      const source = await lab.locator('pre code').textContent();
      expect(source).toContain('os.geteuid() == 0');
      expect(source).toContain('TemporaryDirectory(prefix="path-proof-")');
      expect(source).toContain('sample.chmod(0o600)');
      const summary = lab.locator('summary');
      expect((await summary.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await summary.press('Enter');
      await expect(summary).toBeFocused();
      await expect(lab.locator('details')).toContainText('400: list=ok, open=denied');
      await expect(lab.locator('details')).toContainText('100: list=denied, open=ok');
      await expect(lab).toContainText('لا تفترض أن نجاح حسابك يثبت نجاحها');
      if (javaScriptEnabled) {
        await context.grantPermissions(['clipboard-read','clipboard-write']);
        await lab.getByRole('button', { name: 'نسخ مختبر عبور المجلد' }).press('Enter');
        await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe(source);
      }
      await lab.getByRole('link', { name: 'ارجع لنفس المثال في فهرس الدرس' }).press('Enter');
      await expect(page.locator('#reader-example-index-link-' + id)).toBeFocused();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally { await context.close(); }
  });
}

test('execute rendered directory traversal lab with the current non-root Linux account', async ({ page }) => {
  test.skip(process.platform !== 'linux' || process.geteuid?.() === 0, 'Requires a non-root Linux account on a POSIX filesystem.');
  await page.goto(route + '#' + id);
  const source = await page.getByRole('region', { name: title, exact: true }).locator('pre code').textContent();
  const run = spawnSync('python3', ['-I', '-c', source!], {
    env: { NODE_ENV: 'test', PATH: process.env.PATH! }, encoding: 'utf8', timeout: 5000,
  });
  expect(run.status, run.stderr).toBe(0);
  expect(run.stdout.trim().split('\n')).toEqual([
    'file before: 600',
    '700: list=ok, open=ok',
    '400: list=ok, open=denied',
    '100: list=denied, open=ok',
    'file after: 600',
  ]);
});
