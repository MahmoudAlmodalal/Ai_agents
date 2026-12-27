import { expect, test } from '@playwright/test';
import { spawnSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const route = '/learn/google-ai-studio';
const anchor = 'mock-data-review-local-lab';
const title = 'مختبر محلي: افحص البيانات قبل استيرادها للواجهة';

for (const javaScriptEnabled of [true, false]) {
  test(`Mock data review lab opens from the exact index (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto(route);
      const index = page.locator('#reader-example-index');
      await index.press('Enter');
      await index.locator('..').getByRole('link', { name: title, exact: true }).press('Enter');
      await expect(page).toHaveURL(route + '#' + anchor);
      await expect(page.locator('#' + anchor)).toBeFocused();
      const lab = page.getByRole('region', { name: title, exact: true });
      await expect(lab).toContainText('ليست مخرجات Gemini مقاسة');
      await expect(lab).toContainText('نقص الدفعة المحددة هنا، وليس بالضرورة خطأ لكل استجابة فارغة');
      await expect(lab).toContainText('قبل مراجعة البيانات وقبولها');
      const code = lab.locator('pre code');
      await expect(code).toBeVisible();
      await expect(code).toContainText('sourceCategory !== row.categoryId');
      if (javaScriptEnabled) {
        await context.grantPermissions(['clipboard-read', 'clipboard-write']);
        await lab.getByRole('button', { name: 'نسخ مختبر مراجعة البيانات التمثيلية' }).press('Enter');
        await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe(await code.textContent());
      }
      await lab.getByRole('link', { name: 'ارجع لنفس المثال في فهرس الدرس' }).press('Enter');
      await expect(page.locator('#reader-example-index-link-' + anchor)).toBeFocused();
      await expect(page.getByRole('link', { name: 'مختبر Git', exact: true })).toHaveAttribute('href', '/learn/git-project-docs#git-ignore-history-local-lab');
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally { await context.close(); }
  });
}

test('the extracted Mock data review lab detects wrong existing references and incomplete batches', async ({ page, browser }, testInfo) => {
  await page.goto('/dashboard');
  const [archive] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: 'تنزيل مواد المسار فقط', exact: true }).click(),
  ]);
  const root = testInfo.outputPath('mock-review-archive');
  const extracted = spawnSync('python3', ['-m', 'zipfile', '-e', await archive.path(), root], { encoding: 'utf8' });
  expect(extracted.status, extracted.stderr).toBe(0);
  const context = await browser.newContext({ offline: true, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const reader = await context.newPage();
    await reader.goto(pathToFileURL(root + '/course/topics/google-ai-studio/lesson.html').href + '#' + anchor);
    const lab = reader.getByRole('region', { name: title, exact: true });
    const code = (await lab.locator('pre code').textContent())!;
    const directory = testInfo.outputPath('training');
    mkdirSync(directory, { recursive: true });
    const filename = directory + '/mock_data_review_lab.mjs';
    const run = (source: string) => {
      writeFileSync(filename, source, 'utf8');
      return spawnSync(process.execPath, [filename], {
        cwd: directory, encoding: 'utf8', timeout: 5000,
        env: { NODE_ENV: 'test', PATH: process.env.PATH!, HOME: directory },
      });
    };
    const good = run(code);
    expect(good.status, good.stderr).toBe(0);
    expect(good.stdout.trim().split('\n')).toEqual([
      'aligned matches-training-source provider-run=not-run',
      'broken-json invalid-json provider-run=not-run',
      'object not-an-array provider-run=not-run',
      'missing-field shape-mismatch provider-run=not-run',
      'wrong-type shape-mismatch provider-run=not-run',
      'invented-field shape-mismatch provider-run=not-run',
      'duplicate-id duplicate-id provider-run=not-run',
      'unknown-equipment unknown-equipment provider-run=not-run',
      'not-requested unrequested-equipment provider-run=not-run',
      'missing-category missing-category provider-run=not-run',
      'wrong-existing-category source-mismatch provider-run=not-run',
      'unresolved-source source-unresolved provider-run=not-run',
      'incomplete incomplete-batch provider-run=not-run',
      'empty incomplete-batch provider-run=not-run',
    ]);
    for (const [from, to, failure] of [
      ['sourceCategory !== row.categoryId', 'false', 'wrong-existing-category'],
      ['sourceCategory === null', 'false', 'unresolved-source'],
      ['expectedIds.some(id => !seen.has(id))', 'false', 'incomplete'],
      ['seen.has(row.id)', 'false', 'duplicate-id'],
      ['Object.keys(row).sort().join(",") !== "categoryId,id"', 'false', 'invented-field'],
    ]) {
      const edited = code.replace(from, to);
      expect(edited).not.toBe(code);
      const result = run(edited);
      expect(result.status).not.toBe(0);
      expect(result.stderr).toContain(failure);
    }
    await lab.getByRole('link', { name: 'ارجع لنفس المثال في فهرس هذا الملف' }).press('Enter');
    await expect(reader.locator('#archive-example-link-' + anchor)).toBeFocused();
    expect(await reader.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally { await context.close(); }
});
