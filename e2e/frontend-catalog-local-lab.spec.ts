import { expect, test } from '@playwright/test';
import { spawnSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const route = '/learn/frontend-incremental-implementation';
const anchor = 'frontend-catalog-local-lab';
const title = 'مختبر محلي: خمس حالات للكتالوج من ملف HTML مستقل';

for (const javaScriptEnabled of [true, false]) {
  test(`local catalog source and example index are available (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto(route);
      const index = page.locator('#reader-example-index');
      await index.press('Enter');
      await index.locator('..').getByRole('link', { name: title, exact: true }).press('Enter');
      await expect(page).toHaveURL(route + '#' + anchor);
      await expect(page.locator('#' + anchor)).toBeFocused();
      const example = page.getByRole('region', { name: title, exact: true });
      await expect(example).toContainText('لا تحتاج مشروع React أو Node.js أو شبكة');
      await expect(example).toContainText('لا يحاكي سباق الردود');
      await expect(example).toContainText('قراءة الملف وحدها مش تشغيل');
      const code = example.locator('pre code');
      const source = await code.textContent();
      expect(source).toMatch(/^<!doctype html>/);
      expect(source).toContain('</html>');
      await expect(example.locator('ol li')).toHaveCount(5);
      if (javaScriptEnabled) {
        await context.grantPermissions(['clipboard-read', 'clipboard-write']);
        await example.getByRole('button', { name: 'نسخ مختبر حالات الكتالوج' }).press('Enter');
        await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe(source);
      }
      await example.getByRole('link', { name: 'ارجع لنفس المثال في فهرس الدرس' }).press('Enter');
      await expect(page.locator('#reader-example-index-link-' + anchor)).toBeFocused();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
    }
  });
}

test('the exact archived catalog file runs all five scenarios locally without HTTP', async ({ page, browser }, testInfo) => {
  await page.goto('/dashboard');
  const [archive] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: 'تنزيل مواد المسار فقط', exact: true }).click(),
  ]);
  const root = testInfo.outputPath('catalog-archive');
  const extracted = spawnSync('python3', ['-m', 'zipfile', '-e', await archive.path(), root], { encoding: 'utf8' });
  expect(extracted.status, extracted.stderr).toBe(0);
  const readOnly = await browser.newContext({ javaScriptEnabled: false, offline: true, viewport: { width: 320, height: 800 } });
  const local = await browser.newContext({ offline: true, viewport: { width: 320, height: 800 } });
  try {
    const reader = await readOnly.newPage();
    await reader.goto(pathToFileURL(root + '/course/topics/frontend-incremental-implementation/lesson.html').href + '#' + anchor);
    await expect(reader.locator('#frontend-empty-vs-failure').locator('..')).toContainText('الاسترجاع لا يرسل شيئًا ولا يُعيد المحاولة تلقائيًا');
    const section = reader.getByRole('region', { name: title, exact: true });
    const source = await section.locator('pre code').textContent();
    expect(source).toContain('<script>');
    expect(source).not.toContain('&lt;script&gt;');
    const directory = testInfo.outputPath('independent');
    mkdirSync(directory, { recursive: true });
    const filename = directory + '/catalog_states_lab.html';
    writeFileSync(filename, source!, 'utf8');
    const url = pathToFileURL(filename).href;
    const demo = await local.newPage();
    const requests: string[] = [];
    const errors: string[] = [];
    demo.on('request', request => { if (/^https?:/.test(request.url())) requests.push(request.url()); });
    demo.on('pageerror', error => errors.push(error.message));
    await demo.goto(url);
    await expect(demo.locator('#script-note')).toBeHidden();
    const query = demo.getByRole('searchbox', { name: 'كلمة البحث' });
    const fixture = demo.getByRole('combobox', { name: 'بيانات التدريب' });
    const start = demo.getByRole('button', { name: 'ابدأ طلبًا جديدًا' });
    const success = demo.getByRole('button', { name: 'رد ناجح تمثيلي' });
    const fail = demo.getByRole('button', { name: 'رد فاشل تمثيلي' });
    const retry = demo.getByRole('button', { name: 'أعد نفس الطلب' });
    const clear = demo.getByRole('button', { name: 'امسح البحث وابدأ طلبًا جديدًا' });
    const state = demo.getByRole('status');
    const request = demo.locator('#request');
    const rows = demo.getByRole('list', { name: 'المعدات المطابقة' });
    for (const control of [query, fixture, start]) expect((await control.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await fixture.selectOption('empty');
    await start.press('Enter');
    await expect(state).toContainText('جارٍ التحميل');
    await expect(query).toBeDisabled();
    await success.press('Enter');
    await expect(state).toHaveText('القائمة المعروضة فارغة.');
    await expect(clear).toHaveCount(0);
    await expect(retry).toHaveCount(0);
    await fixture.selectOption('present');
    await query.fill('كاميرا');
    await start.press('Enter');
    await expect(rows).toHaveCount(0);
    await success.press('Enter');
    await expect(rows.getByRole('listitem')).toHaveText(['كاميرا — BH-01']);
    await expect(state).toContainText('1 نتيجة');
    await start.press('Enter');
    await fail.press('Enter');
    await expect(state).toHaveText('فشل التحميل؛ عدد النتائج غير معروف.');
    await expect(rows).toHaveCount(0);
    await expect(clear).toHaveCount(0);
    await expect(demo.locator('#result')).toBeFocused();
    const failedRequest = (await request.textContent())!.replace('محاولة 3', 'محاولة 4');
    expect((await retry.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await retry.press('Enter');
    await expect(request).toHaveText(failedRequest);
    await expect(query).toHaveValue('كاميرا');
    await expect(fixture).toHaveValue('present');
    await success.press('Enter');
    await expect(rows.getByRole('listitem')).toHaveText(['كاميرا — BH-01']);
    await query.fill('غير موجود');
    await start.press('Enter');
    await success.press('Enter');
    await expect(state).toHaveText('لا نتائج تطابق البحث.');
    await expect(query).toHaveValue('غير موجود');
    await expect(retry).toHaveCount(0);
    await clear.press('Enter');
    await expect(state).toContainText('جارٍ التحميل');
    await expect(query).toHaveValue('');
    await success.press('Enter');
    await expect(rows.getByRole('listitem')).toHaveText(['كاميرا — BH-01', 'ميكروفون — BH-02']);
    await start.press('Enter');
    await fail.press('Enter');
    await query.fill('ميكروفون');
    await expect(retry).toHaveCount(0);
    await expect(state).toContainText('مدخلات جديدة');
    await start.press('Enter');
    await success.press('Enter');
    await expect(rows.getByRole('listitem')).toHaveText(['ميكروفون — BH-02']);
    await fixture.selectOption('empty');
    await query.fill('كاميرا');
    await start.press('Enter');
    await fail.press('Enter');
    await expect(state).toHaveText('فشل التحميل؛ عدد النتائج غير معروف.');
    await retry.press('Enter');
    await success.press('Enter');
    await expect(state).toHaveText('مصدر العينة فارغ حتى قبل البحث.');
    await expect(clear).toHaveCount(0);
    await expect(retry).toHaveCount(0);
    await expect(rows).toHaveCount(0);
    await expect(query).toHaveValue('كاميرا');
    await fixture.selectOption('present');
    await query.fill('غير موجود');
    await start.press('Enter');
    await success.press('Enter');
    await expect(state).toHaveText('لا نتائج تطابق البحث.');
    await expect(clear).toBeVisible();
    expect(await demo.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    await demo.reload();
    await expect(state).toHaveText('لم تبدأ التجربة.');
    expect(requests).toEqual([]);
    expect(errors).toEqual([]);
    const unrun = await readOnly.newPage();
    await unrun.goto(url);
    await expect(unrun.getByText('التفاعل يحتاج JavaScript؛ التجربة لم تُشغّل.')).toBeVisible();
    await expect(unrun.getByRole('button', { name: 'ابدأ طلبًا جديدًا' })).toBeDisabled();
    await expect(unrun.getByRole('status')).toHaveText('لم تبدأ التجربة.');
    await section.getByRole('link', { name: 'ارجع لنفس المثال في فهرس هذا الملف' }).press('Enter');
    await expect(reader.locator('#archive-example-link-' + anchor)).toBeFocused();
  } finally {
    await local.close();
    await readOnly.close();
  }
});
