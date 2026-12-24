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
      await page.goto('/learn/dbml-dbdiagram-io#dbml-relationship-local-lab');
      await expect(page.getByRole('link', { name: /تنزيل ملف المختبر:/ })).toHaveCount(0);
    } finally { await context.close(); await runContext?.close(); }
  });
}
