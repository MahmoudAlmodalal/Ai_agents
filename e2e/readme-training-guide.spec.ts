import { expect, test } from '@playwright/test';
import { readFileSync, copyFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';

const readme = readFileSync('README.md', 'utf8');
const guide = readme.split('### اختَر ملف تدريب بدل تنزيل الدورة كاملة\n')[1]?.split('### اختَر طريقة الاحتفاظ بالمحتوى ومشاركته')[0] ?? '';
const examples = [...guide.matchAll(/^\| `([\w.-]+)` \| `(\/learn\/[\w-]+#[\w-]+)` \|/gm)].map(([, filename, route]) => ({ filename, route }));

for (const javaScriptEnabled of [true, false]) {
  test(`README training destinations deliver the named files (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }, testInfo) => {
    // These are learner-facing instructions, not a generated list of routes:
    // follow the actual examples in the GitHub README to catch documentation drift.
    expect(examples.map(example => example.filename)).toEqual([
      'mvp_journey_lab.py', 'role_navigation_lab.html', 'next-layout-lab-sources.zip',
      'expected-meaning.mmd', 'borrowhub-use-case.puml',
    ]);
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      let downloads = 0;
      page.on('download', () => downloads++);
      await page.goto('/learn#learn-local-labs');
      const summary = page.locator('#learn-lab-file-availability');
      const counts = guide.match(/\((\d+) مختبرًا برمجيًا: (\d+) ملفًا مستقلًا و(\d+) حزم مصادر بناء\)/);
      expect(counts).not.toBeNull();
      const [, labs, files, packs] = counts!;
      await expect(page.locator('#learn-local-labs')).toContainText('(' + labs + ')');
      await expect(summary).toContainText(files + ' من ' + labs + ' مختبرًا');
      await expect(summary).toContainText(packs + ' حزمة مصادر');
      for (const [index, example] of examples.entries()) {
        const response = await page.goto(example.route);
        expect(response?.status()).toBe(200);
        const anchor = page.locator('#' + example.route.split('#')[1]);
        await expect(anchor).toBeFocused();
        const link = page.locator(`a[download="${example.filename}"]`);
        await expect(link).toHaveCount(1);
        await expect(link).toBeVisible();
        expect(downloads).toBe(index);
        const [download] = await Promise.all([page.waitForEvent('download'), link.press('Enter')]);
        expect(download.suggestedFilename()).toBe(example.filename);
        const source = await download.path();
        if (example.filename === 'mvp_journey_lab.py') {
          const folder = testInfo.outputPath('readme-first-lab');
          mkdirSync(folder, { recursive: true });
          const file = join(folder, example.filename);
          copyFileSync(source, file);
          const version = spawnSync('python3', ['--version'], { encoding: 'utf8' });
          expect(version.status).toBe(0);
          const match = version.stdout.match(/Python (\d+)\.(\d+)/);
          expect(match).not.toBeNull();
          expect(Number(match![1]) * 100 + Number(match![2])).toBeGreaterThanOrEqual(311);
          // Execute only the downloaded synthetic fixture, in its own directory.
          const result = spawnSync('python3', [example.filename], { cwd: folder, encoding: 'utf8', timeout: 15000, env: { NODE_ENV: 'test', PATH: process.env.PATH!, HOME: folder } });
          expect(result.status, result.stderr).toBe(0);
          const expected = guide.match(/```text\n\s*([^\n]+)\n\s*```/)?.[1];
          expect(expected).toBeTruthy();
          expect(result.stdout.trim().split('\n')).toHaveLength(12);
          expect(result.stdout.trim().split('\n').at(-1)).toBe(expected);
        } else if (example.filename.endsWith('.zip')) {
          const archive = spawnSync('python3', ['-c', 'import zipfile,sys; z=zipfile.ZipFile(sys.argv[1]); assert z.testzip() is None; print("\\n".join(z.namelist()))', source], { encoding: 'utf8' });
          expect(archive.status, archive.stderr).toBe(0);
          expect(archive.stdout.trim().split('\n')).toEqual([
            'README.md', 'app/layout-lab/Counter.jsx', 'app/layout-lab/layout.jsx',
            'app/layout-lab/one/page.jsx', 'app/layout-lab/two/page.jsx',
          ]);
        } else {
          // Opening a diagram source is not rendering it; HTML is downloaded,
          // not executed as a side effect of the documentation test.
          const text = readFileSync(source, 'utf8');
          expect(text).toMatch(example.filename.endsWith('.mmd') ? /^flowchart TD/ : example.filename.endsWith('.puml') ? /^@startuml/ : /^<!doctype html>/i);
        }
        expect(downloads).toBe(index + 1);
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
      }
    } finally { await context.close(); }
  });
}
