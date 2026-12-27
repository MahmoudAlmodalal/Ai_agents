import { expect, test } from '@playwright/test';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const slug = 'relational-erd-design';
const route = '/learn/' + slug;
const id = 'erd-partial-unique-proof';
const title = 'مختبر ERD: كيف نمنع تعيينين نشطين ونحتفظ بتاريخ المعدّة؟';
const run = (source: string) => spawnSync('python3', ['-I', '-c', source], {
  env: { NODE_ENV: 'test', PATH: process.env.PATH! }, encoding: 'utf8', timeout: 10000,
});

function verify(source: string) {
  const result = run(source);
  expect(result.status, result.stderr).toBe(0);
  expect(result.stderr).toBe('');
  expect(result.stdout.trim().split('\n')).toEqual([
    'no index: [1, 2, 3, 4, 5]',
    'unique serial: [1, 5]',
    'unique pair: [1, 3, 4, 5]',
    'active only: [1, 2, 3, 5]',
    "after close and reassign: [(1, 'S1', 'closed'), (2, 'S1', 'closed'), (3, 'S1', 'closed'), (4, 'S1', 'out'), (5, 'S2', 'held')]",
    'reopen conflict: rejected; history unchanged',
    'SQLite fixture only; product tests NOT RUN',
  ]);
  for (const [from, to, diagnostic] of [
    ["WHERE state IN ('held', 'out')", "WHERE state = 'held'", "AssertionError: ('active only'"],
    ["WHERE state IN ('held', 'out')", "", "AssertionError: ('active only'"],
    ['state TEXT NOT NULL CHECK', 'state TEXT CHECK', "AssertionError: ('no index'"],
  ]) {
    const changed = source.replace(from, to);
    expect(changed).not.toBe(source);
    const bad = run(changed);
    expect(bad.status).not.toBe(0);
    expect(bad.stderr).toContain(diagnostic);
  }
}

for (const javaScriptEnabled of [true, false]) {
  test('conditional uniqueness preserves history and rejects conflicting updates (scripts ' + javaScriptEnabled + ')', async ({ browser, baseURL }) => {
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
      await expect(lab.locator('details')).toContainText('بعد إغلاق 3 يقبل 4');
      await expect(lab.locator('details')).toContainText('محاولة إعادة فتح 2 تُرفض');
      await expect(lab).toContainText('لم نفحص PostgreSQL أو طلبين متزامنين');
      if (javaScriptEnabled) {
        await context.grantPermissions(['clipboard-read', 'clipboard-write']);
        await lab.getByRole('button', { name: 'نسخ مختبر التفرّد المشروط' }).press('Enter');
        await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe(source);
      }
      await lab.getByRole('link', { name: 'ارجع لنفس المثال في فهرس الدرس' }).press('Enter');
      await expect(page.locator('#reader-example-index-link-' + id)).toBeFocused();
      await lab.getByRole('link', { name: 'راجع الفرق عن التفرّد الدائم (واحد لواحد)' }).press('Enter');
      await expect(page.locator('#erd-one-to-one-proof')).toBeFocused();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
    }
  });
}

test('both extracted archives retain the conditional uniqueness exercise and independent scope', async ({ page, browser }, testInfo) => {
  await page.goto(route + '#' + id);
  const source = (await page.getByRole('region', { name: title, exact: true }).locator('pre code').textContent())!;
  await page.goto('/dashboard');
  await expect(page.getByTestId('archive-readiness')).toContainText('الحزمتان جاهزتان للتجهيز', { timeout: 30000 });
  const context = await browser.newContext({ offline: true, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const reader = await context.newPage();
    const requests: string[] = [];
    reader.on('request', request => { if (/^https?:/.test(request.url())) requests.push(request.url()); });
    for (const [label, kind] of [['تنزيل مواد المسار فقط', 'materials'], ['تنزيل الحزمة مع سجلاتي', 'personal']] as const) {
      const [file] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: label, exact: true }).press('Enter')]);
      const root = testInfo.outputPath(kind);
      const extract = spawnSync('python3', ['-m', 'zipfile', '-e', await file.path(), root], { encoding: 'utf8' });
      expect(extract.status, extract.stderr).toBe(0);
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
      await expect(lab).toContainText('محاولة إعادة فتح 2 تُرفض');
      expect(readFileSync(folder + 'learning-summary.md', 'utf8')).toContain('فهرس فريد مشروط');
      expect(readFileSync(folder + 'rubric-evidence-' + slug + '.md', 'utf8')).toContain('لم يُفحص بعد');
      await lab.getByRole('link', { name: 'ارجع لنفس المثال في فهرس هذا الملف' }).press('Enter');
      await expect(entry).toBeFocused();
      expect(await reader.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
      expect(requests).toEqual([]);
    }
  } finally {
    await context.close();
  }
});
