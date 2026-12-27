import { expect, test } from '@playwright/test';
import { spawnSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const route = '/learn/stitch-reference-screen';
const anchor = 'reference-refinement-local-lab';
const title = 'مختبر محلي: هل التنقيح أصلح المشكلة وحافظ على المرجع؟';

for (const javaScriptEnabled of [true, false]) {
  test(`Reference refinement lab is readable from the exact index (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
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
      await expect(example).toContainText('طلب التنقيح تغيير الارتفاع فقط');
      await expect(example).toContainText('لا نولّد شاشة أو نقيس بكسلات');
      const code = example.locator('pre code');
      await expect(code).toBeVisible();
      await expect(code).toContainText('candidate[key] != BEFORE[key]');
      await expect(example).toContainText('لا تثبت تطابق كل بكسل');
      if (javaScriptEnabled) {
        await context.grantPermissions(['clipboard-read', 'clipboard-write']);
        await example.getByRole('button', { name: 'نسخ مختبر مراجعة التنقيح' }).press('Enter');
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

test('the actual extracted Reference refinement lab checks matching context and preserved design', async ({ page, browser }, testInfo) => {
  await page.goto('/dashboard');
  const [archive] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: 'تنزيل مواد المسار فقط', exact: true }).click(),
  ]);
  const root = testInfo.outputPath('reference-archive');
  const extracted = spawnSync('python3', ['-m', 'zipfile', '-e', await archive.path(), root], { encoding: 'utf8' });
  expect(extracted.status, extracted.stderr).toBe(0);
  const context = await browser.newContext({ offline: true, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const reader = await context.newPage();
    await reader.goto(pathToFileURL(root + '/course/topics/stitch-reference-screen/lesson.html').href + '#' + anchor);
    const section = reader.getByRole('region', { name: title, exact: true });
    const code = await section.locator('pre code').textContent();
    expect(code).toContain('candidate[key] != BEFORE[key]');
    const directory = testInfo.outputPath('training');
    mkdirSync(directory, { recursive: true });
    const filename = directory + '/reference_refinement_lab.py';
    const run = (source: string) => {
      writeFileSync(filename, source, 'utf8');
      return spawnSync('python3', [filename], { cwd: directory, encoding: 'utf8', timeout: 5000, env: { NODE_ENV: 'test', PATH: process.env.PATH!, HOME: directory, PYTHONNOUSERSITE: '1' } });
    };
    const result = run(code!);
    expect(result.status, result.stderr).toBe(0);
    expect(result.stdout.trim().split('\n')).toEqual([
      'only-height review-subset-aligned stitch-run=not-run approval=pending',
      'old-baseline wrong-baseline stitch-run=not-run approval=pending',
      'same-revision candidate-not-identified stitch-run=not-run approval=pending',
      'different-screen context-mismatch stitch-run=not-run approval=pending',
      'different-role context-mismatch stitch-run=not-run approval=pending',
      'different-viewport context-mismatch stitch-run=not-run approval=pending',
      'different-state context-mismatch stitch-run=not-run approval=pending',
      'too-short target-not-met stitch-run=not-run approval=pending',
      'changed-spacing unrequested-change stitch-run=not-run approval=pending',
      'changed-destination unrequested-change stitch-run=not-run approval=pending',
      'changed-label unrequested-change stitch-run=not-run approval=pending',
      'missing-observation evidence-incomplete stitch-run=not-run approval=pending',
    ]);
    for (const [from, to, failure] of [
      ['candidate["buttonHeight"] < 44', 'candidate["buttonHeight"] < 43', "AssertionError: ('too-short'"],
      ['"cta", "destination", "stockLabel")', '"cta", "stockLabel")', "AssertionError: ('changed-destination'"],
      ['if candidate["comparedAgainst"] != BEFORE["revision"]:', 'if False:', "AssertionError: ('old-baseline'"],
      ['"role", "viewport", "state", "direction")', '"role", "state", "direction")', "AssertionError: ('different-viewport'"],
      ['if any(candidate.get(key) is None for key in needed):', 'if False:', "AssertionError: ('missing-observation'"],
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
