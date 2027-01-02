import { expect, test } from '@playwright/test';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { getTopicLearningContent } from '../src/lib/learningContent';

const slug = 'frontend-backend-integration';
const route = '/learn/' + slug;
const id = 'api-accepted-job-proof';
const title = 'مختبر HTTP: رد 202، هل ملف التقرير صار جاهزًا؟';

function run(source: string) {
  return spawnSync(process.execPath, ['--input-type=module'], {
    input: source, env: { NODE_ENV: 'test', PATH: process.env.PATH! }, encoding: 'utf8', timeout: 15000,
  });
}
function verify(source: string) {
  const result = run(source);
  expect(result.status, result.stderr).toBe(0);
  expect(result.stderr).toBe('');
  expect(result.stdout.trim().split('\n')).toEqual([
    'J1: 202 accepted, 200 pending; not completed',
    'J1: 200 ready status; file not checked',
    'J2: 202 accepted, 200 failed status',
    'J3: 503 status unavailable; outcome unknown',
    'J3: 200 wrong job ID; outcome unknown',
    'J3: 200 wrong-media; outcome unknown',
    'J3: 200 array-status; outcome unknown',
    'J3: 200 null-body; outcome unknown',
    'J3: 200 malformed-json; outcome unknown',
    'J3: 200 missing-status; outcome unknown',
    'J3: 200 unknown-status; outcome unknown',
    'J3: 200 inherited-key; outcome unknown',
    'J3: same job read again: 200 JSON with charset, ready status; file not checked',
    'POST=3, GET=13; no automatic resubmission',
  ]);
  for (const mutated of [
    source.replace('state: "ACCEPTED" };','state: "READY" };'),
    source.replace('queued: "PENDING"','queued: "READY"'),
    source.replace('failed: "FAILED"','failed: "READY"'),
    source.replace('if (response.status !== 200) return unknown;','if (response.status !== 200) return { jobId, state: "FAILED" };'),
    source.replace('if (body.jobId !== jobId) return unknown;','if (false) return unknown;'),
    source.replace('if (media !== "application/json") return unknown;', 'if (false) return unknown;'),
    source.replace('if (typeof body.status !== "string") return unknown;', 'if (false) return unknown;'),
    source.replace('if (!Object.hasOwn(states, body.status)) return unknown;', 'if (!(body.status in states)) return unknown;'),
    source.replace('if (!Object.hasOwn(states, body.status)) return unknown;', 'if (!Object.hasOwn(states, body.status)) return { jobId, state: "FAILED" };'),

  ]) {
    expect(mutated).not.toBe(source);
    const failed = run(mutated);
    expect(failed.status).not.toBe(0);
    expect(failed.stderr).toContain('AssertionError');
    expect(failed.stdout).not.toContain('POST=3, GET=13');
  }
}

for (const javaScriptEnabled of [true, false]) {
  test('HTTP 202 accepts the operation without proving completion (scripts ' + javaScriptEnabled + ')', async ({ browser, baseURL }) => {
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
      await expect(lab.getByRole('listitem')).toHaveCount(5);
      await expect(lab.locator('details')).toContainText('فشل المهمة معلوم من قيمة الحالة المطابقة للمعرّف');
      await expect(lab.locator('details')).toContainText('بدون إعادة إرسال POST بسبب فشل قراءة الحالة');
      await expect(lab.locator('details')).toContainText('سبعة ردود 200 إضافية');
      await expect(lab.locator('details')).toContainText('لا نعتبر مصفوفة ready نصًا صالحًا');
      await expect(lab.locator('details')).toContainText('ثلاث عشرة GET');
      await expect(lab).toContainText('لم نفحص طابورًا أو عاملًا');
      if (javaScriptEnabled) {
        await context.grantPermissions(['clipboard-read', 'clipboard-write']);
        await lab.getByRole('button', { name: 'نسخ مختبر قبول المهمة ومتابعة حالتها' }).press('Enter');
        await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe(source);
      }
      await lab.getByRole('link', { name: 'ارجع لنفس المثال في فهرس الدرس' }).press('Enter');
      await expect(page.locator('#reader-example-index-link-' + id)).toBeFocused();
      await lab.getByRole('link', { name: 'راجع حدود إعادة القراءة والمهلة' }).press('Enter');
      await expect(page.locator('#api-rate-retry-proof')).toBeFocused();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally { await context.close(); }
  });
}

test('a saved integration lesson preserves the actual 202 example and version offline', async ({ page, context }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto(route + '#' + id);
  const source = (await page.getByRole('region', { name: title, exact: true }).locator('pre code').textContent())!;
  await expect.poll(() => page.evaluate(() => Boolean(navigator.serviceWorker?.controller)), { timeout: 20000 }).toBe(true);
  await page.getByRole('button', { name: 'حفظ للمطالعة بدون إنترنت', exact: true }).click();
  const saved = page.getByRole('button', { name: 'إزالة النسخة المحفوظة بدون إنترنت', exact: true });
  const error = page.locator('[aria-label="أدوات قراءة الموضوع"]').getByRole('alert');
  await expect(saved.or(error)).toBeVisible({ timeout: 90000 });
  if (await error.isVisible()) throw new Error('Save refused: ' + await error.innerText());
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
  expect(await lab.locator('pre code').textContent()).toBe(source);
  verify(source);
  await lab.locator('summary').press('Enter');
  await expect(lab.locator('details')).toContainText('في الحالتين النتيجة UNKNOWN');
  await expect(fresh.locator('.learning-activities')).toHaveAttribute('data-offline-content-version', String(getTopicLearningContent(slug)!.contentVersion));
  expect(await fresh.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('both extracted archives preserve the same 202 example, source and blank rubric', async ({ page, browser }, testInfo) => {
  await page.goto(route + '#' + id);
  const source = (await page.getByRole('region', { name: title, exact: true }).locator('pre code').textContent())!;
  await page.goto('/dashboard');
  await expect(page.getByTestId('archive-readiness')).toContainText('الحزمتان جاهزتان للتجهيز', { timeout: 30000 });
  const context = await browser.newContext({ offline: true, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const reader = await context.newPage(), network: string[] = [];
    reader.on('request', req => { if (/^https?:/.test(req.url())) network.push(req.url()); });
    for (const [label, kind] of [['تنزيل مواد المسار فقط', 'materials'], ['تنزيل الحزمة مع سجلاتي', 'personal']] as const) {
      const [file] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: label, exact: true }).press('Enter')]);
      const root = testInfo.outputPath(kind);
      const unzip = spawnSync('python3', ['-m', 'zipfile', '-e', await file.path(), root], { encoding: 'utf8' });
      expect(unzip.status, unzip.stderr).toBe(0);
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
      await expect(lab).toContainText('في الحالتين النتيجة UNKNOWN');
      expect(readFileSync(folder + 'learning-summary.md', 'utf8')).toContain('قبول المهمة لا يعني اكتمالها');
      expect(readFileSync(folder + 'learning-summary.md', 'utf8')).toContain('سبعة ردود 200 إضافية تبقى UNKNOWN');
      expect(readFileSync(folder + 'rubric-evidence-' + slug + '.md', 'utf8')).toContain('لم يُفحص بعد');
      await lab.getByRole('link', { name: 'ارجع لنفس المثال في فهرس هذا الملف' }).press('Enter');
      await expect(entry).toBeFocused();
      expect(await reader.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    }
    expect(network).toEqual([]);
  } finally { await context.close(); }
});
