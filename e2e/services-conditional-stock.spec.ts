import { expect, test } from '@playwright/test';
import { spawnSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';

const route = '/learn/services-selectors';
const id = 'services-conditional-stock-proof';
const title = 'مختبر: طلبان قرؤوا آخر وحدة. هل القيد يكفي؟';
function run(source: string) {
  const result = spawnSync('python3', ['-I', '-c', source], { env: { NODE_ENV: 'test', PATH: process.env.PATH! }, encoding: 'utf8', timeout: 15000 });
  expect(result.status, result.stderr).toBe(0);
  expect(result.stderr).toBe('');
  expect(result.stdout.trim().split('\n')).toEqual([
    "stale: reads=1,1; rows=1,1; stock=0; movements=['REQ-A', 'REQ-B']; balance=False; integrity=ok",
    "guarded: reads=1,1; rows=1,0; stock=0; movements=['REQ-A']; balance=True; integrity=ok",
    'temporary SQLite only; simultaneous writes / PostgreSQL / HTTP: NOT RUN',
  ]);
}

for (const javaScriptEnabled of [true, false]) {
  test(`stock allocation through two SQLite connections is readable and runnable (scripts=${javaScriptEnabled})`, async ({ browser, baseURL }) => {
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
      await expect(lab.locator('details')).toContainText('rowcount = 1');
      await expect(lab.locator('details')).toContainText('الإسناد الثاني لا يغيّر قيمة الصفر');
      await expect(lab.locator('details')).toContainText('شرط التوازن فشل');
      await expect(lab).toContainText('ليس اختبار كتابتين متزامنتين أو قفل صفوف');
      if (javaScriptEnabled) {
        await context.grantPermissions(['clipboard-read','clipboard-write']);
        await lab.getByRole('button', { name: 'نسخ مختبر التخصيص الشرطي' }).press('Enter');
        await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe(source);
      }
      await lab.getByRole('link', { name: 'ارجع لنفس المثال في فهرس الدرس' }).press('Enter');
      await expect(page.locator('#reader-example-index-link-' + id)).toBeFocused();
      await lab.getByRole('link', { name: 'مختبر التراجع إذا فشلت كتابة الحركة' }).press('Enter');
      await expect(page.locator('#services-transaction-rollback-lab')).toBeFocused();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally { await context.close(); }
  });
}

test('both actual extracted ZIPs preserve the exact conditional stock experiment', async ({ page, browser }, testInfo) => {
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
      await reader.goto(pathToFileURL(root + '/course/topics/services-selectors/lesson.html').href);
      const entry = reader.locator('#archive-example-link-' + id);
      await entry.press('Enter');
      const lab = reader.getByRole('region', { name: title, exact: true });
      await expect(lab.getByRole('heading')).toBeFocused();
      const source = (await lab.locator('pre code').textContent())!;
      expect(source).toBe(online);
      run(source);
      await lab.locator(':scope > details > summary').press('Enter');
      await expect(lab).toContainText('شرط التوازن فشل');
      await lab.getByRole('link', { name: 'ارجع لنفس المثال في فهرس هذا الملف', exact: true }).press('Enter');
      await expect(entry).toBeFocused();
      expect(await reader.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    }
  } finally { await context.close(); }
});
