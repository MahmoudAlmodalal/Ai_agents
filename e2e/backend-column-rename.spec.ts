import { expect, test } from '@playwright/test';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const slug = 'backend-database-deployment';
const route = '/learn/' + slug;
const id = 'backend-column-rename-proof';
const title = 'مختبر الترحيل: نسخنا القيم القديمة، بس هل ضاع آخر تعديل؟';
const run = (source: string) => spawnSync('python3', ['-I', '-c', source], {
  env: { NODE_ENV: 'test', PATH: process.env.PATH! }, encoding: 'utf8', timeout: 10000,
});
function verify(source: string) {
  const result = run(source);
  expect(result.status, result.stderr).toBe(0);
  expect(result.stderr).toBe('');
  expect(result.stdout.trim().split('\n')).toEqual([
    'stale backfill: 4 rows, mismatches [104, 105]',
    'current backfill: 4 rows, mismatches []',
    "current rows: [(101, None, None), (104, 'side door', 'side door'), (105, None, None), (106, 'gate', 'gate')]",
    "overlap writes: [(101, None, None), (104, 'desk two', 'desk two'), (105, None, None), (106, None, None), (107, 'new', 'new')]",
    'new-only write: mismatches [104]',
    'after fixture rollback: mismatches []',
    'SQLite sequential fixture; PostgreSQL/deployment NOT RUN',
  ]);
  for (const [from, to, diagnostic] of [
    ['WHERE pickup_note IS NOT handover_note', 'WHERE pickup_note <> handover_note', "AssertionError: ('stale mismatch'"],
    ['CREATE TRIGGER sync_update AFTER UPDATE OF pickup_note', 'CREATE TRIGGER sync_update AFTER UPDATE OF id', "AssertionError: ('overlap writes'"],
    ['CREATE TRIGGER sync_insert AFTER INSERT ON requests', 'CREATE TRIGGER sync_insert AFTER INSERT ON requests WHEN 0', "AssertionError: ('stale mismatch'"],
    ['db.execute("UPDATE requests SET handover_note=pickup_note")', 'db.executemany("UPDATE requests SET handover_note=? WHERE id=?", snapshot)', "AssertionError: ('current backfill'"],
  ]) {
    const changed = source.replace(from, to);
    expect(changed).not.toBe(source);
    const bad = run(changed);
    expect(bad.status).not.toBe(0);
    expect(bad.stderr).toContain(diagnostic);
    expect(bad.stderr).toContain('AssertionError');
  }
}

for (const javaScriptEnabled of [true, false]) {
  test('actual SQLite migration overlap distinguishes stale snapshots, NULL and premature write switch (scripts ' + javaScriptEnabled + ')', async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto(route + '#' + id);
      const lab = page.getByRole('region', { name: title, exact: true });
      await expect(lab.getByRole('heading')).toBeFocused();
      const source = (await lab.locator('pre code').textContent())!;
      verify(source);
      const summary = lab.locator('summary');
      expect((await summary.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await summary.press('Enter');
      await expect(lab.locator('details')).toContainText('الفرق الفعلي في 104 و105');
      await expect(lab.locator('details')).toContainText('المقارنة العادية <> لا تكفي');
      await expect(lab.locator('details')).toContainText('داخل savepoint في العينة فقط');
      await expect(lab).toContainText('لم نفحص PostgreSQL أو تزامن الطلبات');
      if (javaScriptEnabled) {
        await context.grantPermissions(['clipboard-read', 'clipboard-write']);
        await lab.getByRole('button', { name: 'نسخ مختبر توافق تغيير العمود' }).press('Enter');
        await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe(source);
      }
      await lab.getByRole('link', { name: 'ارجع لنفس المثال في فهرس الدرس' }).press('Enter');
      await expect(page.locator('#reader-example-index-link-' + id)).toBeFocused();
      await lab.getByRole('link', { name: 'راجع خطة تغيير العمود قبل المختبر' }).press('Enter');
      await expect(page.locator('#compatible-column-rename-title')).toBeFocused();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
    }
  });
}

test('both extracted archives preserve SQLite migration overlap and scope', async ({ page, browser }, testInfo) => {
  await page.goto(route + '#' + id);
  const source = (await page.getByRole('region', { name: title, exact: true }).locator('pre code').textContent())!;
  await page.goto('/dashboard');
  await expect(page.getByTestId('archive-readiness')).toContainText('الحزمتان جاهزتان للتجهيز', { timeout: 30000 });
  const context = await browser.newContext({ offline: true, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const reader = await context.newPage();
    const network: string[] = [];
    reader.on('request', request => { if (/^https?:/.test(request.url())) network.push(request.url()); });
    for (const [label, kind] of [['تنزيل مواد المسار فقط','materials'], ['تنزيل الحزمة مع سجلاتي','personal']] as const) {
      const [file] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: label, exact: true }).press('Enter')]);
      const root = testInfo.outputPath(kind);
      const unpack = spawnSync('python3', ['-m','zipfile','-e',await file.path(),root], { encoding: 'utf8' });
      expect(unpack.status, unpack.stderr).toBe(0);
      const folder = root + '/course/topics/' + slug + '/';
      await reader.goto(pathToFileURL(folder + 'lesson.html').href);
      const entry = reader.locator('#archive-example-link-' + id);
      await entry.press('Enter');
      const lab = reader.getByRole('region', { name: title, exact: true });
      await expect(lab.getByRole('heading')).toBeFocused();
      const actual = (await lab.locator('pre code').textContent())!;
      expect(actual).toBe(source);
      verify(actual);
      await lab.locator(':scope > details > summary').press('Enter');
      await expect(lab).toContainText('الفرق الفعلي في 104 و105');
      expect(readFileSync(folder + 'learning-summary.md', 'utf8')).toContain('نسخ لقطة قديمة بعد تعديل ومسح ملاحظة');
      expect(readFileSync(folder + 'rubric-evidence-' + slug + '.md', 'utf8')).toContain('لم يُفحص بعد');
      await lab.getByRole('link', { name: 'ارجع لنفس المثال في فهرس هذا الملف' }).press('Enter');
      await expect(entry).toBeFocused();
      expect(await reader.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
      expect(network).toEqual([]);
    }
  } finally {
    await context.close();
  }
});
