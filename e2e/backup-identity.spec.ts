import { expect, test } from '@playwright/test';
import { spawnSync } from 'node:child_process';

const route = '/learn/project-operations-runbook';
const id = 'backup-identity-proof';
const title = 'مختبر النسخ: ملفان سليمان وبنفس الاسم، مين النسخة المطلوبة؟';

for (const javaScriptEnabled of [true, false]) {
  test(`backup identity reader at 320px (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto(route + '#' + id);
      const lab = page.getByRole('region', { name: title, exact: true });
      await expect(lab.getByRole('heading')).toBeFocused();
      const source = await lab.locator('pre code').textContent();
      expect(source).toContain('hashlib.sha256(path.read_bytes())');
      expect(source).toContain('manifest["sha256"]');
      expect(source).toContain('assert not restored.exists()');
      const summary = lab.locator('summary');
      expect((await summary.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await summary.press('Enter');
      await expect(summary).toBeFocused();
      await expect(lab.locator('details')).toContainText('integrity=ok | count=2 | match=False');
      await expect(lab.locator('details')).toContainText('نرفض استعادته قبل إنشاء ملف الهدف');
      await expect(lab).toContainText('لا تعتبرهما دليلًا مستقلًا');
      await expect(lab).toContainText('لا نقيس RPO/RTO');
      if (javaScriptEnabled) {
        await context.grantPermissions(['clipboard-read','clipboard-write']);
        await lab.getByRole('button', { name: 'نسخ مختبر هوية النسخة الاحتياطية' }).press('Enter');
        await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe(source);
      }
      await lab.getByRole('link', { name: 'ارجع لنفس المثال في فهرس الدرس' }).press('Enter');
      await expect(page.locator('#reader-example-index-link-' + id)).toBeFocused();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally { await context.close(); }
  });
}

test('execute rendered backup identity lab against distinct synthetic SQLite files', async ({ page }) => {
  await page.goto(route + '#' + id);
  const source = await page.getByRole('region', { name: title, exact: true }).locator('pre code').textContent();
  const run = spawnSync('python3', ['-I','-c',source!], {
    env: { NODE_ENV: 'test', PATH: process.env.PATH! }, encoding: 'utf8', timeout: 5000,
  });
  expect(run.status, run.stderr).toBe(0);
  expect(run.stdout.trim().split('\n')).toEqual([
    'Requested: A-001 test-a',
    'wrong file: integrity=ok | count=2 | match=False',
    'rejected before restore',
    'correct file: integrity=ok | count=2 | match=True',
    "restored: [(1, 'Test A camera'), (2, 'Test A mic')]",
  ]);
});
