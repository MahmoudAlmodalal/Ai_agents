import { expect, test } from '@playwright/test';
import { spawnSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const route = '/learn/class-diagram-design';
const anchor = 'class-operation-local-lab';
const title = 'مختبر محلي: هل العملية موجودة عند الكلاس المستقبِل؟';

for (const javaScriptEnabled of [true, false]) {
  test(`Class operation contract lab is readable from the exact index (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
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
      await expect(example).toContainText('لا يكفي وجود LoanRequest أو تشابه الأسماء');
      await expect(example).toContainText('لا نستدعي أي طريقة حقيقية');
      const code = example.locator('pre code');
      await expect(code).toBeVisible();
      await expect(code).toContainText('parameters != PARAMETERS');
      await expect(example).toContainText('غياب قرار الربط أو جزء من المخطط لا يعني أن العملية غير موجودة');
      if (javaScriptEnabled) {
        await context.grantPermissions(['clipboard-read', 'clipboard-write']);
        await example.getByRole('button', { name: 'نسخ مختبر مسؤولية العملية' }).press('Enter');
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

test('the actual extracted Class lab checks receiver and semantic operation signature', async ({ page, browser }, testInfo) => {
  await page.goto('/dashboard');
  const [archive] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: 'تنزيل مواد المسار فقط', exact: true }).click(),
  ]);
  const root = testInfo.outputPath('class-archive');
  const extracted = spawnSync('python3', ['-m', 'zipfile', '-e', await archive.path(), root], { encoding: 'utf8' });
  expect(extracted.status, extracted.stderr).toBe(0);
  const context = await browser.newContext({ offline: true, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const reader = await context.newPage();
    await reader.goto(pathToFileURL(root + '/course/topics/class-diagram-design/lesson.html').href + '#' + anchor);
    const section = reader.getByRole('region', { name: title, exact: true });
    const code = await section.locator('pre code').textContent();
    expect(code).toContain('parameters != PARAMETERS');
    const directory = testInfo.outputPath('training');
    mkdirSync(directory, { recursive: true });
    const filename = directory + '/class_operation_lab.py';
    const run = (source: string) => {
      writeFileSync(filename, source, 'utf8');
      return spawnSync('python3', [filename], { cwd: directory, encoding: 'utf8', timeout: 5000, env: { NODE_ENV: 'test', PATH: process.env.PATH!, HOME: directory, PYTHONNOUSERSITE: '1' } });
    };
    const result = run(code!);
    expect(result.status, result.stderr).toBe(0);
    expect(result.stdout.trim().split('\n')).toEqual([
      'aligned contract-aligned implementation-test=not-run',
      'wrong-owner missing-operation implementation-test=not-run',
      'receiver-absent missing-receiver implementation-test=not-run',
      'wrong-operation missing-operation implementation-test=not-run',
      'swapped-ids parameter-mismatch implementation-test=not-run',
      'wrong-type parameter-mismatch implementation-test=not-run',
      'missing-id parameter-mismatch implementation-test=not-run',
      'wrong-result result-mismatch implementation-test=not-run',
      'private-method not-public implementation-test=not-run',
      'mapping-open mapping-unresolved implementation-test=not-run',
      'partial-diagram incomplete-design implementation-test=not-run',
      'listed-no-signature signature-unconfirmed implementation-test=not-run',
      'unknown-return signature-unconfirmed implementation-test=not-run',
      'unknown-parameters signature-unconfirmed implementation-test=not-run',
      'unknown-visibility signature-unconfirmed implementation-test=not-run',
      'unknown-type signature-unconfirmed implementation-test=not-run',
      'unknown-methods operations-unconfirmed implementation-test=not-run',
      'zero-parameters parameter-mismatch implementation-test=not-run',
      'blank-receiver invalid-design implementation-test=not-run',
      'list-receiver invalid-design implementation-test=not-run',
      'text-coverage invalid-design implementation-test=not-run',
      'unknown-coverage coverage-unconfirmed implementation-test=not-run',
      'absent-classes invalid-design implementation-test=not-run',
      'bad-methods invalid-design implementation-test=not-run',
      'short-signature invalid-design implementation-test=not-run',
      'bad-parameter invalid-design implementation-test=not-run',
      'duplicate-name invalid-design implementation-test=not-run',
      'blank-result invalid-design implementation-test=not-run',
      'bad-visibility invalid-design implementation-test=not-run',
    ]);
    for (const [from, to, failure] of [
      ['parameters != PARAMETERS', 'tuple(t for _, t in parameters) != tuple(t for _, t in PARAMETERS)', "AssertionError: ('swapped-ids'"],
      ['methods = classes[receiver]', 'methods = next((m for m in classes.values() if isinstance(m, dict) and OPERATION in m), classes[receiver])', "AssertionError: ('wrong-owner'"],
      ['if visibility != "public":', 'if False:', "AssertionError: ('private-method'"],
      ['if result != RESULT:', 'if False:', "AssertionError: ('wrong-result'"],
      ['if not complete:', 'if False:', "AssertionError: ('partial-diagram'"],
      ['if OPERATION not in methods:', 'if OPERATION not in methods or methods[OPERATION] is None:', "AssertionError: ('listed-no-signature'"],
      ['if visibility is None or parameters is None or result is None:', 'if False:', "AssertionError: ('unknown-return'"],
      ['if type(complete) is not bool:', 'if False:', "AssertionError: ('text-coverage'"],
      ['if len(names) != len(set(names)):', 'if False:', "AssertionError: ('duplicate-name'"],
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
