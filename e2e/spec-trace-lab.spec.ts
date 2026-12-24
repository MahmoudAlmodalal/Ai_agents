import { expect, test } from '@playwright/test';
import { spawnSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const route = '/learn/spec-kit-workflow';
const anchor = 'spec-trace-local-lab';
const title = 'مختبر محلي: تتبّع المعيار من المواصفة إلى دليل الفحص';

for (const javaScriptEnabled of [true, false]) {
  test(`spec trace lab is readable and returns to its exact index (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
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
      await expect(example).toContainText('ليس محلّل Spec Kit الحقيقي');
      await expect(example).toContainText('ولا يقرأ المستودع');
      await expect(example).toContainText('وجود روابط متطابقة لا يثبت الاتساق الدلالي');
      const code = example.locator('pre code');
      await expect(code).toBeVisible();
      if (javaScriptEnabled) {
        await context.grantPermissions(['clipboard-read', 'clipboard-write']);
        await example.getByRole('button', { name: 'نسخ مختبر تتبع المواصفة' }).press('Enter');
        await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe(await code.textContent());
      }
      await example.getByRole('link', { name: 'ارجع لنفس المثال في فهرس الدرس' }).press('Enter');
      await expect(page).toHaveURL(route + '#reader-example-index-link-' + anchor);
      await expect(page.locator('#reader-example-index-link-' + anchor)).toBeFocused();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
    }
  });
}

test('the extracted Spec Kit trace lab executes exact source and distinguishes synthetic report identity', async ({ page, browser }, testInfo) => {
  await page.goto('/dashboard');
  const [archive] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: 'تنزيل مواد المسار فقط', exact: true }).click(),
  ]);
  const root = testInfo.outputPath('trace-archive');
  const extract = spawnSync('python3', ['-m', 'zipfile', '-e', await archive.path(), root], { encoding: 'utf8' });
  expect(extract.status, extract.stderr).toBe(0);
  const context = await browser.newContext({ javaScriptEnabled: false, offline: true, viewport: { width: 320, height: 800 } });
  try {
    const reader = await context.newPage();
    await reader.goto(pathToFileURL(root + '/course/topics/spec-kit-workflow/lesson.html').href + '#' + anchor);
    const section = reader.getByRole('region', { name: title, exact: true });
    const code = await section.locator('pre code').textContent();
    expect(code).toContain('product-test=not-run');
    const directory = testInfo.outputPath('training');
    mkdirSync(directory, { recursive: true });
    const file = directory + '/spec_trace_lab.py';
    const run = (source: string) => {
      writeFileSync(file, source, 'utf8');
      return spawnSync('python3', [file], { cwd: directory, encoding: 'utf8', timeout: 5000, env: { NODE_ENV: 'test', PATH: process.env.PATH!, HOME: directory, PYTHONNOUSERSITE: '1' } });
    };
    const result = run(code!);
    expect(result.status, result.stderr).toBe(0);
    expect(result.stdout.trim().split('\n')).toEqual([
      'No plan missing-current-plan not-evaluated product-test=not-run',
      'No task missing-current-task not-evaluated product-test=not-run',
      'Other feature missing-current-task not-evaluated product-test=not-run',
      'Old task missing-current-task not-evaluated product-test=not-run',
      'No report trace-present not-recorded product-test=not-run',
      'Old report trace-present different-criterion-or-revision product-test=not-run',
      'Other build trace-present different-build product-test=not-run',
      'Mismatch trace-present recorded-mismatch product-test=not-run',
      'Match trace-present recorded-match product-test=not-run',
    ]);
    const edited = code!.replace('"observed": ("BH-01", "BH-02"),', '"observed": ("BH-01", "BH-02", "BH-03"),');
    expect(edited).not.toBe(code);
    const mutated = run(edited);
    expect(mutated.status).not.toBe(0);
    expect(mutated.stderr).toContain('AssertionError');
    const back = section.getByRole('link', { name: 'ارجع لنفس المثال في فهرس هذا الملف' });
    await back.press('Enter');
    await expect(reader.locator('#archive-example-link-' + anchor)).toBeFocused();
    expect(await reader.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});
