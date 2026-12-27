import { expect, test } from '@playwright/test';
import { spawnSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';

const route = '/learn/database-performance-engineering';
const id = 'db-coverage-aggregate-proof';
const title = 'مختبر: مجموع الطلبات صفر، ولا فترات ما انقاست؟';
function run(source: string) {
  const result = spawnSync('python3', ['-I', '-c', source], { env: { NODE_ENV: 'test', PATH: process.env.PATH! }, encoding: 'utf8', timeout: 15000 });
  expect(result.status, result.stderr).toBe(0);
  expect(result.stderr).toBe('');
  expect(result.stdout.trim().split('\n')).toEqual([
    "A slots: [('A', 1, 'measured', 0), ('A', 2, 'missing-row', None), ('A', 3, 'unknown-value', None), ('A', 4, 'measured', 3)]",
    "('A', 4, 3, 2, 1, 1, 3, 3, None)",
    "('B', 2, 2, 2, 0, 0, 0, 0, 0)",
    "('C', 2, 0, 0, 2, 0, None, 0, None)",
    "('D', 2, 2, 2, 0, 0, 5, 5, 5)",
    'SQLite fixtures only; real telemetry / PostgreSQL / speed: NOT RUN',
  ]);
}

for (const javaScriptEnabled of [true, false]) {
  test(`coverage aggregate keeps unknown rows distinct from zero (scripts=${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto(route + '#' + id);
      const lab = page.getByRole('region', { name: title, exact: true });
      await expect(lab.getByRole('heading')).toBeFocused();
      const source = (await lab.locator('pre code').textContent())!;
      run(source);
      const summary = lab.locator('summary');
      expect((await summary.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await summary.press('Enter');
      await expect(lab.locator('details')).toContainText('المجموع الجزئي 3، والمجموع الكامل غير معلوم');
      await expect(lab.locator('details')).toContainText('المجموع الكامل صفر مؤكّد');
      await expect(lab.locator('details')).toContainText('المجموع الجزئي والكامل غير معلومَين');
      await expect(lab).toContainText('هذه رحلة اختبار منفصلة لم تُنفّذ هنا');
      if (javaScriptEnabled) {
        await context.grantPermissions(['clipboard-read','clipboard-write']);
        await lab.getByRole('button', { name: 'نسخ مختبر تغطية الفترات' }).press('Enter');
        await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe(source);
      }
      await lab.getByRole('link', { name: 'ارجع لنفس المثال في فهرس الدرس' }).press('Enter');
      await expect(page.locator('#reader-example-index-link-' + id)).toBeFocused();
      await lab.getByRole('link', { name: 'مختبر التجميع قبل الربط' }).press('Enter');
      await expect(page.locator('#db-join-aggregate-proof')).toBeFocused();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
      await lab.getByRole('link', { name: 'مثال حدود تغطية القياس في المحاضرة 19' }).press('Enter');
      await expect(page).toHaveURL('/learn/production/19#incident-coverage-example');
      await expect(page.locator('#incident-coverage-example')).toBeVisible();
    } finally { await context.close(); }
  });
}
test('both extracted ZIPs preserve the exact coverage aggregate source and explanation', async ({ page, browser }, testInfo) => {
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
      await expect(lab).toContainText('المجموع الجزئي والكامل غير معلومَين');
      await lab.getByRole('link', { name: 'ارجع لنفس المثال في فهرس هذا الملف', exact: true }).press('Enter');
      await expect(entry).toBeFocused();
      expect(await reader.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    }
  } finally { await context.close(); }
});
