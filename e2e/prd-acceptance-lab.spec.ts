import { expect, test } from '@playwright/test';
import { spawnSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const route = '/learn/prd-specification';
const anchor = 'prd-acceptance-local-lab';
const title = 'مختبر محلي: احسب نتيجة شرط البحث من السجل الكامل';

for (const javaScriptEnabled of [true, false]) {
  test(`PRD acceptance lab is readable from the exact index (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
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
      await expect(example).toContainText('رد خاطئ سريع يُحسب فشلًا');
      await expect(example).toContainText('لا يقيس زمن أي طلب فعلي');
      const code = example.locator('pre code');
      await expect(code).toBeVisible();
      await expect(code).toContainText('ms <= 2000');
      await expect(example).toContainText('لا نعطي حكم قبول نهائي قبل اكتمال السجل');
      await expect(example).toContainText('صحة السجل قبل الحكم');
      await expect(example).toContainText('ولا تحوّل فساد السجل إلى نجاح أو فشل مختلق');
      if (javaScriptEnabled) {
        await context.grantPermissions(['clipboard-read', 'clipboard-write']);
        await example.getByRole('button', { name: 'نسخ مختبر معيار PRD' }).press('Enter');
        await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe(await code.textContent());
      }
      await example.getByRole('link', { name: 'ارجع لنفس المثال في فهرس الدرس' }).press('Enter');
      await expect(page.locator('#reader-example-index-link-' + anchor)).toBeFocused();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
    }
  });
}

test('the actual extracted PRD lab checks 21 record sets and detects changed validation and time boundaries', async ({ page, browser }, testInfo) => {
  await page.goto('/dashboard');
  const [archive] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: 'تنزيل مواد المسار فقط', exact: true }).click(),
  ]);
  const root = testInfo.outputPath('prd-archive');
  const extracted = spawnSync('python3', ['-m', 'zipfile', '-e', await archive.path(), root], { encoding: 'utf8' });
  expect(extracted.status, extracted.stderr).toBe(0);
  const context = await browser.newContext({ offline: true, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const reader = await context.newPage();
    await reader.goto(pathToFileURL(root + '/course/topics/prd-specification/lesson.html').href + '#' + anchor);
    const section = reader.getByRole('region', { name: title, exact: true });
    const code = await section.locator('pre code').textContent();
    expect(code).toContain('ms <= 2000');
    const directory = testInfo.outputPath('training');
    mkdirSync(directory, { recursive: true });
    const filename = directory + '/prd_acceptance_lab.py';
    const run = (source: string) => {
      writeFileSync(filename, source, 'utf8');
      return spawnSync('python3', [filename], { cwd: directory, encoding: 'utf8', timeout: 5000, env: { NODE_ENV: 'test', PATH: process.env.PATH!, HOME: directory, PYTHONNOUSERSITE: '1' } });
    };
    const result = run(code!);
    expect(result.status, result.stderr).toBe(0);
    expect(result.stdout.trim().split('\n')).toEqual([
      'A criterion-not-met (94, 4, 2, 0) product-test=not-run',
      'B criterion-not-met (96, 0, 4, 0) product-test=not-run',
      'C boundaries criterion-met (95, 3, 2, 0) product-test=not-run',
      'Fast wrong result criterion-not-met (94, 3, 3, 0) product-test=not-run',
      'Missing last outcomes incomplete-records (95, 3, 0, 2) product-test=not-run',
      'Unknown time incomplete-records (95, 3, 1, 1) product-test=not-run',
      'Duplicate attempt ID invalid-ids None product-test=not-run',
      'Different conditions conditions-unconfirmed (95, 3, 2, 0) product-test=not-run',
      'Boolean attempt ID invalid-ids None product-test=not-run',
      'Float attempt ID invalid-ids None product-test=not-run',
      'Text attempt ID invalid-ids None product-test=not-run',
      'List attempt ID invalid-ids None product-test=not-run',
      'Missing records invalid-records None product-test=not-run',
      'Truncated row invalid-records None product-test=not-run',
      'Negative error time incomplete-records (95, 3, 1, 1) product-test=not-run',
      'Float error time incomplete-records (95, 3, 1, 1) product-test=not-run',
      'Boolean time incomplete-records (95, 3, 1, 1) product-test=not-run',
      'Numeric correctness incomplete-records (95, 3, 1, 1) product-test=not-run',
      'Text conditions conditions-unconfirmed (95, 3, 2, 0) product-test=not-run',
      'Numeric conditions conditions-unconfirmed (95, 3, 2, 0) product-test=not-run',
      'Missing conditions conditions-unconfirmed (95, 3, 2, 0) product-test=not-run',
    ]);
    for (const [from, to, failure] of [
      ['elif ms <= 2000:', 'elif ms < 2000:', "AssertionError: ('A'"],
      ['if any(type(i) is not int for i in ids):', 'if False:', "AssertionError: ('Boolean attempt ID'"],
      ['if scope_ok is not True:', 'if not scope_ok:', "AssertionError: ('Text conditions'"],
      ['if ms is not None and (type(ms) is not int or ms < 0):', 'if False:', "AssertionError: ('Negative error time'"],
      ['elif correct is not True or ms is None:', 'elif not correct or ms is None:', "AssertionError: ('Numeric correctness'"],
      ['if not isinstance(rows, list) or any(', 'if False and any(', 'TypeError'],
    ]) {
      const edited = code!.replace(from, to);
      expect(edited).not.toBe(code);
      const rejected = run(edited);
      expect(rejected.status).not.toBe(0);
      expect(rejected.stderr).toContain(failure);
    }
    await section.getByRole('link', { name: 'ارجع لنفس المثال في فهرس هذا الملف' }).press('Enter');
    await expect(reader.locator('#archive-example-link-' + anchor)).toBeFocused();
    expect(await reader.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});
