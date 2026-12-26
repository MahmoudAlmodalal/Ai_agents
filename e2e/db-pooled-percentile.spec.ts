import { expect, test } from '@playwright/test';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const slug = 'database-performance-engineering';
const route = '/learn/' + slug;
const id = 'db-pooled-percentile-proof';
const title = 'مختبر الأداء: عندي p95 لكل مجموعة، هل متوسطهما هو p95 الكلي؟';
const run = (source: string) => spawnSync('python3', ['-I','-c',source], {
  env: { NODE_ENV: 'test', PATH: process.env.PATH! }, encoding: 'utf8', timeout: 5000,
});

function verify(source: string) {
  const result = run(source);
  expect(result.status, result.stderr).toBe(0);
  expect(result.stderr).toBe('');
  expect(result.stdout.trim().split('\n')).toEqual([
    'low-tail: A=100/100ms B=10/1000ms mean=550ms weighted=181.82ms',
    'pooled=100ms within=109/110 pass=True',
    'higher-tail: A=100/100ms B=10/1000ms mean=550ms weighted=181.82ms',
    'pooled=1000ms within=95/110 pass=False',
    'empty: P95 UNKNOWN; no measured samples',
    'Synthetic samples only; live performance NOT MEASURED',
  ]);
  for (const [before, after, diagnostic] of [
    ['pooled = p95(combined)', 'pooled = (pa + pb) / 2', "AssertionError: ('low-tail', 'combined'"],
    ['pooled = p95(combined)', 'pooled = (len(a) * pa + len(b) * pb) / len(combined)', "AssertionError: ('low-tail', 'combined'"],
    ['sorted(values)[rank - 1]', 'sorted(values)[min(rank, len(values) - 1)]', "AssertionError: ('higher-tail', 'groups'"],
  ]) {
    const changed = source.replace(before, after);
    expect(changed).not.toBe(source);
    const bad = run(changed);
    expect(bad.status).not.toBe(0);
    expect(bad.stderr).toContain(diagnostic);
  }
}

for (const javaScriptEnabled of [true, false]) {
  test('actual Python pooled p95 differs despite identical group percentiles and counts scripts ' + javaScriptEnabled, async ({ browser, baseURL }) => {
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
      await expect(lab.locator('details')).toContainText('109/110');
      await expect(lab.locator('details')).toContainText('95/110');
      await expect(lab.locator('details')).toContainText('المئين مجهول وليس صفرًا');
      await expect(lab).toContainText('p95 الكلي غير مؤكّد');
      if (javaScriptEnabled) {
        await context.grantPermissions(['clipboard-read', 'clipboard-write']);
        await lab.getByRole('button', { name: 'نسخ مختبر المئين المجمّع' }).press('Enter');
        await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe(source);
      }
      await lab.getByRole('link', { name: 'ارجع لنفس المثال في فهرس الدرس' }).press('Enter');
      await expect(page.locator('#reader-example-index-link-' + id)).toBeFocused();
      await lab.getByRole('link', { name: 'راجع طريقة حساب المئين في محاضرة 19 عند الاتصال' }).press('Enter');
      await expect(page).toHaveURL('/learn/production/19#incident-latency-percentile');
      await expect(page.locator('#incident-latency-percentile')).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally { await context.close(); }
  });
}

test('both extracted archives preserve pooled p95 fixture without a live measurement claim', async ({ page, browser }, testInfo) => {
  await page.goto(route + '#' + id);
  const source = (await page.getByRole('region', { name: title, exact: true }).locator('pre code').textContent())!;
  await page.goto('/dashboard');
  await expect(page.getByTestId('archive-readiness')).toContainText('الحزمتان جاهزتان للتجهيز', { timeout: 30000 });
  const context = await browser.newContext({ offline: true, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const reader = await context.newPage();
    const network: string[] = [];
    reader.on('request', r => { if (/^https?:/.test(r.url())) network.push(r.url()); });
    for (const [label, kind] of [['تنزيل مواد المسار فقط', 'materials'], ['تنزيل الحزمة مع سجلاتي', 'personal']] as const) {
      const [file] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: label, exact: true }).press('Enter')]);
      const root = testInfo.outputPath(kind);
      const unpack = spawnSync('python3',['-m','zipfile','-e',await file.path(),root],{encoding:'utf8'});
      expect(unpack.status,unpack.stderr).toBe(0);
      const folder = root + '/course/topics/' + slug + '/';
      await reader.goto(pathToFileURL(folder + 'lesson.html').href);
      const entry = reader.locator('#archive-example-link-' + id);
      await entry.press('Enter');
      const lab = reader.getByRole('region', { name: title, exact: true });
      await expect(lab.getByRole('heading')).toBeFocused();
      const code = (await lab.locator('pre code').textContent())!;
      expect(code).toBe(source);
      verify(code);
      await lab.locator(':scope > details > summary').press('Enter');
      await expect(lab).toContainText('المئين مجهول وليس صفرًا');
      expect(readFileSync(folder + 'learning-summary.md','utf8')).toContain('لا تجمع p95 بالمتوسط البسيط أو المرجّح');
      expect(readFileSync(folder + 'rubric-evidence-' + slug + '.md','utf8')).toContain('لم يُفحص بعد');
      await lab.getByRole('link', { name: 'ارجع لنفس المثال في فهرس هذا الملف' }).press('Enter');
      await expect(entry).toBeFocused();
      expect(await reader.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
      expect(network).toEqual([]);
    }
  } finally { await context.close(); }
});
