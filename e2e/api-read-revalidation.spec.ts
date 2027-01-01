import { expect, test } from '@playwright/test';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { getTopicLearningContent } from '../src/lib/learningContent';

const slug = 'frontend-backend-integration';
const route = '/learn/' + slug;
const id = 'api-read-revalidation-proof';
const title = 'مختبر HTTP: رد 304 بلا جسم، هل القائمة فاضية؟';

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
    'GET: 200 v1 Camera',
    'Conditional GET: 304 empty body, Camera retained',
    '304 without stored bytes: unknown, not empty',
    'Explicit unconditional GET: 200 v1 Camera',
    '304 same tag, different path: unknown, not Camera',
    'Explicit accessories GET: 200 v1 Cable',
    '304 matching accessories path and tag: Cable retained',
    'Old validator: 200 v2 Mic',
    '200 []: actual empty catalog',
    'Filtered Camera: 200 v1',
    '304 same pathname and tag, different query: unknown, not Camera',
    'Explicit filtered Cable GET: 200 v1',
    '304 exact query and tag: Cable retained; GET=13, no HTTP writes',
    'Same URL, English tag sent for Arabic: 200 locale-ar; distinct variants',
    'Path-only cache lost English: 200 locale-en, not 304',
    '304 exact language and tag: both variants retained; GET=18, no HTTP writes',
  ]);
  for (const mutated of [
    source.replace('if (sent === currentTag)', 'if (false)'),
    source.replace('return stored?.path === reply.path && stored.tag === reply.tag ? stored : null;', 'return stored?.path === reply.path && stored.tag === reply.tag ? stored : { path: reply.path, tag: reply.tag, items: [] };'),
    source.replace('stored?.path === reply.path && stored.tag === reply.tag','stored?.tag === reply.tag'),
    source.replace('if (reply.status === 304)', 'if (reply.ok && reply.status === 304)'),
    source.replace('items = [{ id: "EQ-2", name: "Mic" }];\n  revision++;', 'items = [{ id: "EQ-2", name: "Mic" }];'),
    source.replace('path: url.pathname + url.search,','path: url.pathname,'),
    source.replace('stored?.path === reply.path && stored.tag === reply.tag','stored?.path.split("?")[0] === reply.path.split("?")[0] && stored.tag === reply.tag'),
    source.replace('Vary: "Accept-Language"','Vary: "Accept-Encoding"'),
    source.replace('JSON.stringify([path, language])','JSON.stringify([path])'),
    source.replace(`tag: '"locale-ar"'`,`tag: '"locale-en"'`),

  ]) {
    expect(mutated).not.toBe(source);
    const failed = run(mutated);
    expect(failed.status).not.toBe(0);
    expect(failed.stderr).toContain('AssertionError');
    expect(failed.stdout).not.toContain('GET=18');
  }
}

for (const javaScriptEnabled of [true, false]) {
  test('HTTP 304 reuses the matching retained representation, not an empty list (scripts ' + javaScriptEnabled + ')', async ({ browser, baseURL }) => {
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
      await expect(lab.getByRole('listitem')).toHaveCount(8);
      await expect(lab.locator('details')).toContainText('العلامة ليست معرّفًا عالميًا للمورد');
      await expect(lab.locator('details')).toContainText('عنوان الطلب الكامل مختلف');
      await expect(lab.locator('details')).toContainText('مجموع الجزء الأول 13 قراءة');
      await expect(lab.locator('details')).toContainText('خانة بعنوان الطلب وحده فتستبدل الإنجليزية بالعربية');
      await expect(lab.locator('details')).toContainText('المجموع 18 بلا كتابة');
      await page.evaluate(()=>document.documentElement.style.fontSize='32px');
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
      await page.evaluate(()=>document.documentElement.style.fontSize='16px');
      await expect(lab.locator('details')).toContainText('التمثيل المحلي مفقود. النتيجة غير متاحة، مش قائمة فارغة');
      await expect(lab.locator('details')).toContainText('لا تفترض أن كل Fetch يرى 304');
      await expect(lab).toContainText('لم نفحص مخبأ المتصفح أو الوسيط');
      if (javaScriptEnabled) {
        await context.grantPermissions(['clipboard-read', 'clipboard-write']);
        await lab.getByRole('button', { name: 'نسخ مختبر إعادة التحقق من القراءة' }).press('Enter');
        await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe(source);
      }
      await lab.getByRole('link', { name: 'ارجع لنفس المثال في فهرس الدرس' }).press('Enter');
      await expect(page.locator('#reader-example-index-link-' + id)).toBeFocused();
      await lab.getByRole('link', { name: 'قارن If-None-Match للقراءة مع If-Match للتعديل' }).press('Enter');
      await expect(page.locator('#integration-conditional-write-proof')).toBeFocused();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally { await context.close(); }
  });
}

test('a saved integration lesson preserves the actual 304 example and version offline', async ({ page, context }) => {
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
  await expect(lab.locator('details')).toContainText('التمثيل المحلي مفقود');
  await expect(lab.locator('details')).toContainText('العلامة ليست معرّفًا عالميًا للمورد');
  await expect(lab.locator('details')).toContainText('عنوان الطلب الكامل مختلف');
  await expect(lab.locator('details')).toContainText('خانة بعنوان الطلب وحده فتستبدل الإنجليزية بالعربية');
  await expect(fresh.locator('.learning-activities')).toHaveAttribute('data-offline-content-version', String(getTopicLearningContent(slug)!.contentVersion));
  expect(await fresh.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('both extracted archives preserve the same 304 example, source and blank rubric', async ({ page, browser }, testInfo) => {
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
      await expect(lab).toContainText('التمثيل المحلي مفقود');
      await expect(lab).toContainText('العلامة ليست معرّفًا عالميًا للمورد');
      expect(readFileSync(folder + 'learning-summary.md', 'utf8')).toContain('ثمانية عشر طلب HTTP محليًا بلا كتابة');
      expect(readFileSync(folder + 'learning-summary.md', 'utf8')).toContain('304 لاستعلام مختلف لا يجيز عرض Camera');
      expect(readFileSync(folder + 'learning-summary.md', 'utf8')).toContain('المفتاح الذي يضم اللغة يحافظ على التمثيلين عند 304');
      await expect(lab).toContainText('خانة بعنوان الطلب وحده فتستبدل الإنجليزية بالعربية');
      expect(readFileSync(folder + 'learning-summary.md', 'utf8')).toContain('304 لمسار آخر لا يجيز إعادة استعمال التمثيل');
      expect(readFileSync(folder + 'rubric-evidence-' + slug + '.md', 'utf8')).toContain('لم يُفحص بعد');
      await lab.getByRole('link', { name: 'ارجع لنفس المثال في فهرس هذا الملف' }).press('Enter');
      await expect(entry).toBeFocused();
      expect(await reader.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    }
    expect(network).toEqual([]);
  } finally { await context.close(); }
});
