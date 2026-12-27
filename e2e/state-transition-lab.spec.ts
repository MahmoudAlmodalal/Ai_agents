import { expect, test } from '@playwright/test';
import { spawnSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const route = '/learn/state-diagram';
const anchor = 'state-transition-local-lab';
const title = 'مختبر محلي: هل الحالة النهائية تثبت صحة الانتقالات؟';

for (const javaScriptEnabled of [true, false]) {
  test(`State transition history lab is readable from the exact index (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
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
      await expect(example).toContainText('صحة آخر حالة وحدها لا تثبت صحة المسار');
      await expect(example).toContainText('هذا ليس سجل BorrowHub حقيقيًا');
      const code = example.locator('pre code');
      await expect(code).toBeVisible();
      await expect(code).toContainText('RULES.get((current, event))');
      await expect(example).toContainText('سجل ناقص لا يعني أن التسليم لم يحصل');
      if (javaScriptEnabled) {
        await context.grantPermissions(['clipboard-read', 'clipboard-write']);
        await example.getByRole('button', { name: 'نسخ مختبر سجل الانتقالات' }).press('Enter');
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

test('the actual extracted State lab reviews transitions rather than just the final status', async ({ page, browser }, testInfo) => {
  await page.goto('/dashboard');
  const [archive] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: 'تنزيل مواد المسار فقط', exact: true }).click(),
  ]);
  const root = testInfo.outputPath('state-archive');
  const extracted = spawnSync('python3', ['-m', 'zipfile', '-e', await archive.path(), root], { encoding: 'utf8' });
  expect(extracted.status, extracted.stderr).toBe(0);
  const context = await browser.newContext({ offline: true, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const reader = await context.newPage();
    await reader.goto(pathToFileURL(root + '/course/topics/state-diagram/lesson.html').href + '#' + anchor);
    const section = reader.getByRole('region', { name: title, exact: true });
    const code = await section.locator('pre code').textContent();
    expect(code).toContain('RULES.get((current, event))');
    const directory = testInfo.outputPath('training');
    mkdirSync(directory, { recursive: true });
    const filename = directory + '/state_transition_lab.py';
    const run = (source: string) => {
      writeFileSync(filename, source, 'utf8');
      return spawnSync('python3', [filename], { cwd: directory, encoding: 'utf8', timeout: 5000, env: { NODE_ENV: 'test', PATH: process.env.PATH!, HOME: directory, PYTHONNOUSERSITE: '1' } });
    };
    const result = run(code!);
    expect(result.status, result.stderr).toBe(0);
    expect(result.stdout.trim().split('\n')).toEqual([
      'valid-history consistent product-test=not-run',
      'skipped-handover invalid-transition product-test=not-run',
      'student-handover wrong-actor product-test=not-run',
      'failed-guard failed-guard product-test=not-run',
      'unknown-guard unknown-guard product-test=not-run',
      'wrong-target wrong-target product-test=not-run',
      'broken-chain broken-chain product-test=not-run',
      'different-request wrong-request product-test=not-run',
      'missing-history incomplete-evidence product-test=not-run',
      'snapshot-mismatch snapshot-mismatch product-test=not-run',
      'still-approved consistent product-test=not-run',
    ]);
    for (const [from, to, failure] of [
      ['if actor != required_actor:', 'if False:', "AssertionError: ('student-handover'"],
      ['if guard is None:\n            return "unknown-guard"', 'if guard is None:\n            guard = True', "AssertionError: ('unknown-guard'"],
      ['if request != REQUEST:', 'if False:', "AssertionError: ('different-request'"],
      ['if after != target:', 'if False:', "AssertionError: ('wrong-target'"],
      ['("Approved", "handover"): ("staff", "Active"),', '("Approved", "inspect-return"): ("staff", "Returned"),\n    ("Approved", "handover"): ("staff", "Active"),', "AssertionError: ('skipped-handover'"],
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
