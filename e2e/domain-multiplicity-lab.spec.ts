import { expect, test } from '@playwright/test';
import { spawnSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const route = '/learn/conceptual-domain-model';
const anchor = 'domain-multiplicity-local-lab';
const title = 'مختبر محلي: هل العينة تثبت تعددية العلاقة؟';

for (const javaScriptEnabled of [true, false]) {
  test(`Domain multiplicity lab is readable from the exact index (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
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
      await expect(example).toContainText('لا نستخرج قاعدة من العينة');
      await expect(example).toContainText('ليست فحصًا لقاعدة بيانات أو سياسة فعلية');
      const code = example.locator('pre code');
      await expect(code).toBeVisible();
      await expect(code).toContainText('approved_max is None');
      await expect(example).toContainText('صفر مرصود للطلب B لا يعني أنه لا يرتبط بأي معدة');
      if (javaScriptEnabled) {
        await context.grantPermissions(['clipboard-read', 'clipboard-write']);
        await example.getByRole('button', { name: 'نسخ مختبر تعددية Domain Model' }).press('Enter');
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

test('the actual extracted Domain Model lab preserves open rules and identifies sample conflicts', async ({ page, browser }, testInfo) => {
  await page.goto('/dashboard');
  const [archive] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: 'تنزيل مواد المسار فقط', exact: true }).click(),
  ]);
  const root = testInfo.outputPath('domain-archive');
  const extracted = spawnSync('python3', ['-m', 'zipfile', '-e', await archive.path(), root], { encoding: 'utf8' });
  expect(extracted.status, extracted.stderr).toBe(0);
  const context = await browser.newContext({ offline: true, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const reader = await context.newPage();
    await reader.goto(pathToFileURL(root + '/course/topics/conceptual-domain-model/lesson.html').href + '#' + anchor);
    const section = reader.getByRole('region', { name: title, exact: true });
    const code = await section.locator('pre code').textContent();
    expect(code).toContain('approved_max is None');
    const directory = testInfo.outputPath('training');
    mkdirSync(directory, { recursive: true });
    const filename = directory + '/domain_multiplicity_lab.py';
    const run = (source: string) => {
      writeFileSync(filename, source, 'utf8');
      return spawnSync('python3', [filename], { cwd: directory, encoding: 'utf8', timeout: 5000, env: { NODE_ENV: 'test', PATH: process.env.PATH!, HOME: directory, PYTHONNOUSERSITE: '1' } });
    };
    const result = run(code!);
    expect(result.status, result.stderr).toBe(0);
    expect(result.stdout.trim().split('\n')).toEqual([
      'one-each, open rule-open (1, 1) product-test=not-run',
      'two-on-A, open rule-open (2, 1) product-test=not-run',
      'one-each, max-one sample-consistent (1, 1) product-test=not-run',
      'two-on-A, max-one sample-conflict (2, 1) product-test=not-run',
      'missing links incomplete-sample (1, 0) product-test=not-run',
      'partial conflict sample-conflict (2, 0) product-test=not-run',
      'repeated pair sample-consistent (1, 1) product-test=not-run',
      'unexpected request invalid-sample None product-test=not-run',
    ]);
    for (const [from, to, failure] of [
      ['return ("rule-open", observed)', 'return ("sample-consistent", observed)', "AssertionError: ('one-each, open'"],
      ['count > approved_max', 'count >= approved_max', "AssertionError: ('one-each, max-one'"],
      ['return ("incomplete-sample", observed)', 'return ("sample-consistent", observed)', "AssertionError: ('missing links'"],
      ['related = {request: set()', 'related = {request: list()', null],
    ] as const) {
      let edited = code!.replace(from, to);
      if (failure === null) edited = edited.replace('related[request].add(equipment)', 'related[request].append(equipment)');
      expect(edited).not.toBe(code);
      const rejected = run(edited);
      expect(rejected.status).not.toBe(0);
      expect(rejected.stderr).toContain(failure ?? "AssertionError: ('repeated pair'");
    }
    await section.getByRole('link', { name: 'ارجع لنفس المثال في فهرس هذا الملف' }).press('Enter');
    await expect(reader.locator('#archive-example-link-' + anchor)).toBeFocused();
    expect(await reader.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});
