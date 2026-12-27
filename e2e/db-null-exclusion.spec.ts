import { expect, test } from '@playwright/test';
import { spawnSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';

const route = '/learn/database-performance-engineering';
const id = 'db-null-exclusion-proof';
const title = 'مختبر: ليش NOT IN رجّع قائمة فارغة بعد وصول طلب غير مرتبط؟';
function run(source: string) {
  const result = spawnSync('python3', ['-I', '-c', source], { env: { NODE_ENV: 'test', PATH: process.env.PATH! }, encoding: 'utf8', timeout: 15000 });
  expect(result.status, result.stderr).toBe(0);
  expect(result.stderr).toBe('');
  expect(result.stdout.trim().split('\n')).toEqual([
    "no NULL NOT IN: [2, 3, 4] NOT EXISTS: [2, 3, 4] unassigned: 0",
    "with NULL NOT IN: [] NOT EXISTS: [2, 3, 4] unassigned: 1",
    "Predicate: [(1, 0), (2, None), (3, None), (4, None)]",
    "no pending NOT IN: [1, 2, 3, 4] NOT EXISTS: [1, 2, 3, 4] unassigned: 0",
    "all assigned NOT IN: [] NOT EXISTS: [] unassigned: 1",
    "SQLite fixture only; live availability and latency NOT RUN",
  ]);
}

for (const javaScriptEnabled of [true, false]) {
  test(`NULL exclusion distinguishes three-valued predicate and exact IDs (scripts=${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto(route + '#' + id);
      const lab = page.getByRole('region', { name: title, exact: true });
      await expect(lab.getByRole('heading')).toBeFocused();
      const source = (await lab.locator('pre code').textContent())!;
      run(source);
      const mutation=source.replace("SELECT 1 FROM requests r WHERE r.state='pending'","SELECT 1 FROM requests r WHERE 1=1");
      expect(mutation).not.toBe(source);
      const failed=spawnSync('python3',['-I','-c',mutation],{
        env:{NODE_ENV:'test',PATH:process.env.PATH!},encoding:'utf8',timeout:15000,
      });
      expect(failed.status).not.toBe(0);
      expect(failed.stderr).toContain('AssertionError: no NULL');
      const summary = lab.locator('summary');
      expect((await summary.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await summary.press('Enter');
      await expect(lab.locator('details')).toContainText('الطلب غير المرتبط يبقى في العدّاد');
      await expect(lab.locator('details')).toContainText('كل المعدات الأربع تظهر');
      await expect(lab.locator('details')).toContainText('له سبب مختلف');
      await expect(lab).toContainText('لا اختبار PostgreSQL أو قياس زمن أو توفر حقيقي');
      if (javaScriptEnabled) {
        await context.grantPermissions(['clipboard-read','clipboard-write']);
        await lab.getByRole('button', { name: 'نسخ مختبر NULL واستبعاد السجلات' }).press('Enter');
        await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe(source);
      }
      await lab.getByRole('link', { name: 'ارجع لنفس المثال في فهرس الدرس' }).press('Enter');
      await expect(page.locator('#reader-example-index-link-' + id)).toBeFocused();
      await lab.getByRole('link', { name: 'راجع الفرق بين NULL والصفر وغياب الصف' }).press('Enter');
      await expect(page.locator('#db-coverage-aggregate-proof')).toBeFocused();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally { await context.close(); }
  });
}
test('both extracted ZIPs preserve the exact NULL exclusion source and explanation', async ({ page, browser }, testInfo) => {
  await page.goto(route + '#' + id);
  const online = (await page.locator('#' + id).locator('..').locator('pre code').textContent())!;
  await page.goto('/dashboard');
  await expect(page.getByTestId('archive-readiness')).toContainText('الحزمتان جاهزتان للتجهيز', { timeout: 30000 });
  const context = await browser.newContext({ offline: true, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const reader = await context.newPage();
    for (const [label, kind] of [['تنزيل مواد المسار فقط', 'materials'], ['تنزيل الحزمة مع سجلاتي', 'personal']] as const) {
      const [file] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: label, exact: true }).press('Enter')]);
      const root = testInfo.outputPath(kind);
      const unzip = spawnSync('python3', ['-m','zipfile','-e',await file.path(),root], { encoding: 'utf8' });
      expect(unzip.status, unzip.stderr).toBe(0);
      await reader.goto(pathToFileURL(root + '/course/topics/database-performance-engineering/lesson.html').href);
      const entry = reader.locator('#archive-example-link-' + id);
      await entry.press('Enter');
      const lab = reader.getByRole('region', { name: title, exact: true });
      await expect(lab.getByRole('heading')).toBeFocused();
      const source = (await lab.locator('pre code').textContent())!;
      expect(source).toBe(online);
      run(source);
      await lab.locator(':scope > details > summary').press('Enter');
      await expect(lab).toContainText('له سبب مختلف');
      await lab.getByRole('link', { name: 'ارجع لنفس المثال في فهرس هذا الملف', exact: true }).press('Enter');
      await expect(entry).toBeFocused();
      expect(await reader.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    }
  } finally { await context.close(); }
});
