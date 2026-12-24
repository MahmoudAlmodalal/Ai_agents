import { expect, test } from '@playwright/test';
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { STANDALONE_PYTHON_LABS } from '../src/data/standalonePythonLabs';

const expected = [
  [6, 'Core plus extras 7 listed-paths-present - product-test=not-run'],
  [8, 'Conflicting approvals needs-review display=draft duration=hold product-test=not-run'],
  [8, 'Different conditions conditions-unconfirmed (95, 3, 2, 0) product-test=not-run'],
  [4, 'above-limit LIMIT_REACHED 3 3 product-test=not-run'],
  [8, 'unanswered decision-unresolved product-test=not-run'],
  [8, 'unexpected request invalid-sample None product-test=not-run'],
  [10, 'partial-return incomplete-trace product-test=not-run'],
  [11, 'partial-snapshot incomplete-evidence product-test=not-run'],
  [11, 'still-approved consistent product-test=not-run'],
  [6, "required_items ['accepted', 'rejected', 'rejected'] [(1, 1)]"],
  [13, 'partial-read incomplete-evidence product-test=not-run'],
  [11, 'partial-diagram incomplete-design implementation-test=not-run'],
] as const;

for (const javaScriptEnabled of [true, false]) {
  test(`standalone Python lab downloads match authored code and run isolated (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }, testInfo) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      const directory = testInfo.outputPath('training');
      mkdirSync(directory, { recursive: true });
      let downloads = 0;
      page.on('download', () => downloads++);
      for (const [i, lab] of STANDALONE_PYTHON_LABS.entries()) {
        await page.goto('/learn/' + lab.slug + '#' + lab.anchor);
        const section = page.locator(`[aria-labelledby="${lab.anchor}"]`);
        const code = (await section.locator('pre code').textContent())!;
        const link = section.getByRole('link', { name: 'تنزيل ملف المختبر: ' + lab.filename, exact: true });
        await expect(link).toHaveAttribute('download', lab.filename);
        await expect(link.locator('bdi')).toHaveAttribute('dir', 'ltr');
        await expect(section).toContainText('نفّذ أمر التشغيل المكتوب في الشرح بنفسك');
        expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        expect(downloads).toBe(i);
        const [download] = await Promise.all([page.waitForEvent('download'), link.press('Enter')]);
        expect(download.suggestedFilename()).toBe(lab.filename);
        const bytes = readFileSync(await download.path());
        expect(bytes).toEqual(Buffer.from(code, 'utf8'));
        await expect(link).toBeFocused();
        await expect(page).toHaveURL('/learn/' + lab.slug + '#' + lab.anchor);
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
        if (javaScriptEnabled) {
          const file = directory + '/' + lab.filename;
          writeFileSync(file, bytes);
          const result = spawnSync('python3', ['-I', file], {
            cwd: directory, encoding: 'utf8', timeout: 5000, env: { NODE_ENV: 'test', PATH: process.env.PATH!, HOME: directory },
          });
          expect(result.status, result.stderr).toBe(0);
          const lines = result.stdout.trim().split('\n');
          expect(lines).toHaveLength(expected[i][0]);
          expect(lines.at(-1)).toBe(expected[i][1]);
          expect(readdirSync(directory).sort()).toEqual(STANDALONE_PYTHON_LABS.slice(0, i + 1).map(item => item.filename).sort());
        }
      }
      expect(downloads).toBe(12);
      await page.goto('/learn/project-handoff-package#handoff-clean-clone-proof');
      await expect(page.getByRole('link', { name: /تنزيل ملف المختبر:/ })).toHaveCount(0);
    } finally { await context.close(); }
  });
}
