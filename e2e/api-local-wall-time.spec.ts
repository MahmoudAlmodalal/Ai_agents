import { expect, test } from '@playwright/test';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { getTopicLearningContent } from '../src/lib/learningContent';
import { observeWorkerReadiness } from './support/worker-readiness';

const slug = 'backend-architecture-api-contracts';
const route = '/learn/' + slug;
const id = 'api-local-wall-time-proof';
const title = 'مختبر الموعد: نفس الساعة المحلية ممكن ما تكون موجودة أو تصير مرتين';

function run(source: string) {
  return spawnSync('python3', ['-I', '-c', source], {
    env: { NODE_ENV: 'test', PATH: process.env.PATH! }, encoding: 'utf8', timeout: 5000,
  });
}

function verify(source: string) {
  const observed = run(source);
  expect(observed.status, observed.stderr).toBe(0);
  expect(observed.stderr).toBe('');
  expect(observed.stdout.trim().split('\n')).toEqual([
    "winter: unique ['2025-01-15T09:00:00+00:00']",
    "spring before: unique ['2025-03-30T00:30:00+00:00']",
    'spring gap: nonexistent []',
    "spring after: unique ['2025-03-30T01:30:00+00:00']",
    "autumn overlap: ambiguous ['2025-10-26T00:30:00+00:00', '2025-10-26T01:30:00+00:00']",
    "autumn after: unique ['2025-10-26T02:30:00+00:00']",
    'same-zone local equality: True; local key count: 1; first value overwritten',
    'UTC key count: 2; folds recovered: 0, 1',
    'autumn local seconds: 0; elapsed seconds: 3600',
    'spring local seconds: 7200; elapsed seconds: 3600',
    'Historical fixture only; scheduling, HTTP and storage NOT RUN',
  ]);
  for (const [changed, failure] of [
    [source.replace('if back == wall:', 'if True:'), "AssertionError: ('spring gap'"],
    [source.replace('for fold in (0, 1):', 'for fold in (0,):'), "AssertionError: ('autumn overlap'"],
    [source.replace('candidates = set()', 'candidates = []').replace('candidates.add(utc)', 'candidates.append(utc)'), "AssertionError: ('winter'"],
    [source.replace('ZoneInfo("Europe/Berlin")', 'ZoneInfo("Fixture/Absent-Zone")'), 'NOT RUN: zone database unavailable'],
    [source.replace('instant_keys = {early_utc: "early", late_utc: "late"}','instant_keys = {early: "early", late: "late"}'), 'AssertionError'],
    [source.replace('overlap_elapsed = (late_utc - early_utc).total_seconds()', 'overlap_elapsed = (late - early).total_seconds()'), 'AssertionError'],
    [source.replace('spring_elapsed = (spring_after.astimezone(timezone.utc)\n                  - spring_before.astimezone(timezone.utc)).total_seconds()', 'spring_elapsed = (spring_after - spring_before).total_seconds()'), 'AssertionError'],
  ]) {
    expect(changed).not.toBe(source);
    const rejected = run(changed);
    expect(rejected.status).not.toBe(0);
    expect(rejected.stderr).toContain(failure);
    expect(rejected.stdout).not.toContain('Historical fixture only');
  }
}

for (const javaScriptEnabled of [true, false]) {
  test('actual ZoneInfo round trips distinguish unique, nonexistent and ambiguous wall times scripts ' + javaScriptEnabled, async ({ browser, baseURL }) => {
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
      await expect(lab.locator('details')).toContainText('لا نُنشئ مسودة موعد');
      await expect(lab.locator('details')).toContainText('الاختيار معلّق حتى يحدد المستخدم المقصود');
      await expect(lab.locator('details')).toContainText('المفتاح المحلي في القاموس يترك عنصرًا واحدًا');
      await expect(lab.locator('details')).toContainText('بين اللحظتين في UTC يساوي 3600 ثانية');
      await expect(lab).toContainText('لم نفحص قواعد سنة مستقبلية');
      if (javaScriptEnabled) {
        await context.grantPermissions(['clipboard-read', 'clipboard-write']);
        await lab.getByRole('button', { name: 'نسخ مختبر الساعة المحلية' }).press('Enter');
        await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe(source);
      }
      await lab.getByRole('link', { name: 'ارجع لنفس المثال في فهرس الدرس' }).press('Enter');
      await expect(page.locator('#reader-example-index-link-' + id)).toBeFocused();
      await lab.getByRole('link', { name: 'ارجع لتمييز اليوم التقويمي عن اللحظة' }).press('Enter');
      await expect(page.locator('#api-calendar-date-proof')).toBeFocused();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
      await page.evaluate(() => { document.documentElement.style.fontSize = '32px'; });
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally { await context.close(); }
  });
}

test('saved wall-time lesson retains both instant identities and elapsed times without network', async ({ page, context, baseURL }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  const readiness = observeWorkerReadiness(page, new URL(baseURL!).origin);
  await page.goto(route + '#' + id);
  const source = (await page.getByRole('region', { name: title, exact: true }).locator('pre code').textContent())!;
  await readiness.wait();
  await page.getByRole('button', { name: 'حفظ للمطالعة بدون إنترنت', exact: true }).click();
  const saved = page.getByRole('button', { name: 'إزالة النسخة المحفوظة بدون إنترنت', exact: true });
  const error = page.locator('[aria-label="أدوات قراءة الموضوع"]').getByRole('alert');
  await expect(saved.or(error)).toBeVisible({ timeout: 90000 });
  if (await error.isVisible()) throw Error(await error.innerText());
  const fresh = await context.newPage();
  await fresh.setViewportSize({ width: 320, height: 800 });
  const cdp = await context.newCDPSession(fresh);
  await cdp.send('Network.enable');
  await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });
  await page.close();
  await context.setOffline(true);
  expect((await fresh.goto(route + '#' + id))?.fromServiceWorker()).toBe(true);
  const lab = fresh.getByRole('region', { name: title, exact: true });
  await expect(lab.getByRole('heading')).toBeFocused();
  const cached = (await lab.locator('pre code').textContent())!;
  expect(cached).toBe(source);
  verify(cached);
  await lab.locator('summary').press('Enter');
  await expect(lab.locator('details')).toContainText('المفتاح المحلي في القاموس يترك عنصرًا واحدًا');
  await expect(fresh.locator('.learning-activities')).toHaveAttribute('data-offline-content-version', String(getTopicLearningContent(slug)!.contentVersion));
  expect(await fresh.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('both actual extracted archives retain the historical wall-time fixture and limitations', async ({ page, browser }, testInfo) => {
  await page.goto(route + '#' + id);
  const source = (await page.getByRole('region', { name: title, exact: true }).locator('pre code').textContent())!;
  await page.goto('/dashboard');
  await expect(page.getByTestId('archive-readiness')).toContainText('الحزمتان جاهزتان للتجهيز', { timeout: 30000 });
  const context = await browser.newContext({ offline: true, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const reader = await context.newPage(), network: string[] = [];
    reader.on('request', r => { if (/^https?:/.test(r.url())) network.push(r.url()); });
    for (const [label, kind] of [['تنزيل مواد المسار فقط', 'materials'], ['تنزيل الحزمة مع سجلاتي', 'personal']] as const) {
      const [file] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: label, exact: true }).press('Enter')]);
      const root = testInfo.outputPath(kind);
      const extracted = spawnSync('python3', ['-m','zipfile','-e',await file.path(),root], { encoding: 'utf8' });
      expect(extracted.status, extracted.stderr).toBe(0);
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
      await expect(lab).toContainText('الاختيار معلّق حتى يحدد المستخدم المقصود');
      await expect(lab).toContainText('المفتاح المحلي في القاموس يترك عنصرًا واحدًا');
      await expect(lab).toContainText('بين اللحظتين في UTC يساوي 3600 ثانية');
      expect(readFileSync(folder + 'learning-summary.md', 'utf8')).toContain('صفر أو مرشح واحد أو مرشحان من لحظات UTC');
      expect(readFileSync(folder + 'rubric-evidence-' + slug + '.md', 'utf8')).toContain('لم يُفحص بعد');
      await lab.getByRole('link', { name: 'ارجع لنفس المثال في فهرس هذا الملف' }).press('Enter');
      await expect(entry).toBeFocused();
      expect(await reader.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
      expect(network).toEqual([]);
    }
  } finally { await context.close(); }
});
