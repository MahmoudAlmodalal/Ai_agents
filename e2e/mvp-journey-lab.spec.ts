import { expect, test } from '@playwright/test';
import { spawnSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const route = '/learn/project-idea-mvp';
const anchor = 'mvp-journey-local-lab';
const title = 'مختبر اختياري: هل رحلة MVP توصل المستخدم لنتيجة مفيدة؟';

for (const javaScriptEnabled of [true, false]) {
  test(`optional MVP journey lab has its own native index (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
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
      await expect(example).toContainText('على الورق بدون برمجة');
      await expect(example).toContainText('منفصل عن BorrowHub');
      await expect(example).toContainText('العدد الأكبر ليس دليلًا أقوى');
      await expect(example).toContainText('مش محاكاة انتقالات حقيقية');
      const code = example.locator('pre code');
      await expect(code).toBeVisible();
      if (javaScriptEnabled) {
        await context.grantPermissions(['clipboard-read', 'clipboard-write']);
        await example.getByRole('button', { name: 'نسخ مختبر رحلة MVP' }).press('Enter');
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

test('the actual extracted MVP lab runs six cases including equal counts and a wrong role', async ({ page, browser }, testInfo) => {
  await page.goto('/dashboard');
  const [archive] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: 'تنزيل مواد المسار فقط', exact: true }).click(),
  ]);
  const root = testInfo.outputPath('mvp-archive');
  const extracted = spawnSync('python3', ['-m', 'zipfile', '-e', await archive.path(), root], { encoding: 'utf8' });
  expect(extracted.status, extracted.stderr).toBe(0);
  const context = await browser.newContext({ offline: true, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const reader = await context.newPage();
    await reader.goto(pathToFileURL(root + '/course/topics/project-idea-mvp/lesson.html').href + '#' + anchor);
    const section = reader.getByRole('region', { name: title, exact: true });
    const code = await section.locator('pre code').textContent();
    expect(code).toContain('Fictional team assignment journeys');
    const directory = testInfo.outputPath('training');
    mkdirSync(directory, { recursive: true });
    const filename = directory + '/mvp_journey_lab.py';
    const run = (source: string) => {
      writeFileSync(filename, source, 'utf8');
      return spawnSync('python3', [filename], { cwd: directory, encoding: 'utf8', timeout: 5000, env: { NODE_ENV: 'test', PATH: process.env.PATH!, HOME: directory, PYTHONNOUSERSITE: '1' } });
    };
    const result = run(code!);
    expect(result.status, result.stderr).toBe(0);
    expect(result.stdout.trim().split('\n')).toEqual([
      'Submission only 1 incomplete accepted:accept,accepted:view-result,rejected:reject,rejected:view-result product-test=not-run',
      'Many actions, missing results 5 incomplete accepted:view-result,rejected:view-result product-test=not-run',
      'Happy path only 3 incomplete rejected:reject,rejected:view-result product-test=not-run',
      'Wrong actor 5 incomplete accepted:accept product-test=not-run',
      'Core paths 5 listed-paths-present - product-test=not-run',
      'Core plus extras 7 listed-paths-present - product-test=not-run',
    ]);
    const edited = code!.replace('if (start, role, action, end) not in scope:', 'if not any((start, action, end) == (s, a, e) for s, r, a, e in scope):');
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
