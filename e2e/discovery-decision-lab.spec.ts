import { expect, test } from '@playwright/test';
import { spawnSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const route = '/learn/discovery-grill-me';
const anchor = 'discovery-decision-local-lab';
const title = 'مختبر محلي: متى يصير الجواب قاعدة معتمدة؟';

for (const javaScriptEnabled of [true, false]) {
  test(`discovery decision lab has its own reader index (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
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
      await expect(example).toContainText('مستقل عن BorrowHub');
      await expect(example).toContainText('لا يفهم المحادثة ولا يتحقق من هوية أحد');
      await expect(example).toContainText('لا تختَر آخر إجابة تلقائيًا');
      await expect(example).toContainText('السماح بصياغة المسودة فقط');
      const code = example.locator('pre code');
      await expect(code).toBeVisible();
      if (javaScriptEnabled) {
        await context.grantPermissions(['clipboard-read', 'clipboard-write']);
        await example.getByRole('button', { name: 'نسخ مختبر مراجعة القرارات' }).press('Enter');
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

test('the extracted decision review lab executes exact source and rejects unsupported decisions', async ({ page, browser }, testInfo) => {
  await page.goto('/dashboard');
  const [archive] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: 'تنزيل مواد المسار فقط', exact: true }).click(),
  ]);
  const root = testInfo.outputPath('decision-archive');
  const extracted = spawnSync('python3', ['-m', 'zipfile', '-e', await archive.path(), root], { encoding: 'utf8' });
  expect(extracted.status, extracted.stderr).toBe(0);
  const context = await browser.newContext({ offline: true, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const reader = await context.newPage();
    await reader.goto(pathToFileURL(root + '/course/topics/discovery-grill-me/lesson.html').href + '#' + anchor);
    const section = reader.getByRole('region', { name: title, exact: true });
    const code = await section.locator('pre code').textContent();
    expect(code).toContain('Fictional, manually classified');
    const directory = testInfo.outputPath('training');
    mkdirSync(directory, { recursive: true });
    const filename = directory + '/decision_review_lab.py';
    const run = (source: string) => {
      writeFileSync(filename, source, 'utf8');
      return spawnSync('python3', [filename], { cwd: directory, encoding: 'utf8', timeout: 5000, env: { NODE_ENV: 'test', PATH: process.env.PATH!, HOME: directory, PYTHONNOUSERSITE: '1' } });
    };
    const result = run(code!);
    expect(result.status, result.stderr).toBe(0);
    expect(result.stdout.trim().split('\n')).toEqual([
      'No answer open display=draft duration=hold product-test=not-run',
      'Proposal open display=draft duration=hold product-test=not-run',
      'Missing source open display=draft duration=hold product-test=not-run',
      'Wrong role open display=draft duration=hold product-test=not-run',
      'Approved confirmed:DEC-02=30 display=draft duration=draft product-test=not-run',
      'Later proposal confirmed:DEC-02=30 display=draft duration=draft product-test=not-run',
      'Explicit replacement confirmed:DEC-03=45 display=draft duration=draft product-test=not-run',
      'Conflicting approvals needs-review display=draft duration=hold product-test=not-run',
    ]);
    const edited = code!.replace('and row["role"] == "owner" and row["source"]', 'and row["role"] == "owner"');
    expect(edited).not.toBe(code);
    const rejected = run(edited);
    expect(rejected.status).not.toBe(0);
    expect(rejected.stderr).toContain('AssertionError');
    await section.getByRole('link', { name: 'ارجع لنفس المثال في فهرس هذا الملف' }).press('Enter');
    await expect(reader.locator('#archive-example-link-' + anchor)).toBeFocused();
    expect(await reader.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});
