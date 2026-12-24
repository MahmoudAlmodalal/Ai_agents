import { expect, test } from '@playwright/test';
import { readFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { STANDALONE_BROWSER_LABS } from '../src/data/standaloneBrowserLabs';

for (const javaScriptEnabled of [true, false]) {
  test(`standalone browser lab downloads match displayed UTF-8 code (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }, testInfo) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    const runContext = javaScriptEnabled ? await browser.newContext({ offline: true, viewport: { width: 320, height: 800 } }) : null;
    if (runContext) await runContext.route(/^https?:/, route => route.abort());
    try {
      const page = await context.newPage();
      const runner = runContext ? await runContext.newPage() : null;
      const errors: string[] = [];
      const network: string[] = [];
      runner?.on('pageerror', error => errors.push(error.message));
      runner?.on('request', request => { if (/^https?:/.test(request.url())) network.push(request.url()); });
      const directory = testInfo.outputPath('standalone');
      mkdirSync(directory, { recursive: true });
      let downloads = 0;
      page.on('download', () => downloads++);
      for (const [i, lab] of STANDALONE_BROWSER_LABS.entries()) {
        await page.goto('/learn/' + lab.slug + '#' + lab.anchor);
        const section = page.locator(`[aria-labelledby="${lab.anchor}"]`);
        const source = (await section.locator('pre code').textContent())!;
        const link = section.getByRole('link', { name: 'تنزيل ملف المختبر: ' + lab.filename, exact: true });
        await expect(link).toHaveAttribute('download', lab.filename);
        await expect(link.locator('bdi')).toHaveAttribute('dir', 'ltr');
        await expect(section).toContainText('التنزيل لا يشغّله');
        expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        expect(downloads).toBe(i);
        const [download] = await Promise.all([page.waitForEvent('download'), link.press('Enter')]);
        expect(download.suggestedFilename()).toBe(lab.filename);
        const bytes = readFileSync(await download.path());
        expect(bytes).toEqual(Buffer.from(source, 'utf8'));
        await expect(link).toBeFocused();
        await expect(page).toHaveURL('/learn/' + lab.slug + '#' + lab.anchor);
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
        if (runner) {
          const file = directory + '/' + lab.filename;
          writeFileSync(file, bytes);
          await runner.goto(pathToFileURL(file).href);
          await expect(runner.locator('html')).toHaveAttribute('lang', 'ar');
          await expect(runner.locator('body')).toBeVisible();
          expect(await runner.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
        }
      }
      expect(downloads).toBe(STANDALONE_BROWSER_LABS.length);
      expect(errors).toEqual([]);
      expect(network).toEqual([]);
      await page.goto('/learn/project-handoff-package#handoff-clean-clone-proof');
      await expect(page.getByRole('link', { name: /تنزيل ملف المختبر:/ })).toHaveCount(0);
    } finally { await context.close(); await runContext?.close(); }
  });
}

test('both extracted archives include the exact standalone browser lab files and the public directory opens each locally', async ({ page, browser }, testInfo) => {
  const { spawnSync } = await import('node:child_process');
  const { standaloneBrowserLabArchivePath } = await import('../src/data/standaloneBrowserLabs');
  await page.goto('/dashboard');
  const roots: string[] = [];
  for (const name of ['تنزيل مواد المسار فقط', 'تنزيل الحزمة مع سجلاتي']) {
    const button = page.getByRole('button', { name, exact: true });
    const [download] = await Promise.all([page.waitForEvent('download'), button.click()]);
    const root = testInfo.outputPath('archive-' + roots.length);
    const extracted = spawnSync('python3', ['-m', 'zipfile', '-e', await download.path(), root], { encoding: 'utf8' });
    expect(extracted.status, extracted.stderr).toBe(0);
    roots.push(root);
  }
  const readerContext = await browser.newContext({ offline: true, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  const runContext = await browser.newContext({ offline: true, viewport: { width: 320, height: 800 } });
  await readerContext.route(/^https?:/, route => route.abort());
  await runContext.route(/^https?:/, route => route.abort());
  try {
    const reader = await readerContext.newPage();
    const runner = await runContext.newPage();
    const errors: string[] = [];
    const network: string[] = [];
    runner.on('pageerror', error => errors.push(error.message));
    runner.on('request', request => { if (/^https?:/.test(request.url())) network.push(request.url()); });
    for (const root of roots) {
      const manifest = JSON.parse(readFileSync(root + '/resources/availability-manifest.json', 'utf8'));
      expect(manifest.includedStandaloneBrowserLabs).toHaveLength(9);
      for (const lab of STANDALONE_BROWSER_LABS) {
        const path = standaloneBrowserLabArchivePath(lab);
        expect(manifest.includedStandaloneBrowserLabs).toContainEqual({
          topicSlug: lab.slug, anchor: lab.anchor, filename: lab.filename, path,
          source: 'exact-authored-lesson-code', runtime: 'browser', execution: 'manual-open',
        });
        const source = readFileSync(root + '/' + path);
        await reader.goto(pathToFileURL(root + '/course/topics/' + lab.slug + '/lesson.html').href + '#' + lab.anchor);
        const section = reader.locator(`[aria-labelledby="${lab.anchor}"]`);
        expect(source).toEqual(Buffer.from((await section.locator('pre code').textContent())!, 'utf8'));
        const link = section.getByRole('link', { name: 'افتح ملف المختبر المرفق: ' + lab.filename, exact: true });
        await expect(link).toHaveAttribute('href', './labs/' + lab.filename);
        expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        // The personal ZIP has the same source bytes, but no public index.
        if (root === roots[1]) {
          expect(source).toEqual(readFileSync(roots[0] + '/' + path));
          continue;
        }
        await runner.goto(pathToFileURL(root + '/index.html').href + '#archive-local-labs');
        const directory = runner.getByRole('region', { name: 'مختبرات التشغيل المحلي (56)' });
        const runLink = directory.getByRole('link', { name: 'افتح ملف المختبر المرفق: ' + lab.filename, exact: true });
        await expect(runLink).toHaveAttribute('href', './' + path);
        await runLink.press('Enter');
        await expect(runner).toHaveURL(pathToFileURL(root + '/' + path).href);
        await expect(runner.locator('html')).toHaveAttribute('lang', 'ar');
        await expect(runner.locator('body')).toBeVisible();
        expect(await runner.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
      }
    }
    expect(errors).toEqual([]);
    expect(network).toEqual([]);
  } finally { await readerContext.close(); await runContext.close(); }
});
