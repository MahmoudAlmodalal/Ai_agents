import { expect, test } from '@playwright/test';
import { readFileSync, readdirSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { NEXT_LAYOUT_SOURCE_PACK, REACT_ROW_SOURCE_PACK, NEXT_PUBLIC_SOURCE_PACK } from '../src/data/buildLabSourcePacks';

const pack = NEXT_LAYOUT_SOURCE_PACK;
const lesson = '/learn/' + pack.slug + '#' + pack.anchor;
const paths = pack.files.map(file => file.path);
const allPacks = [
  { ...REACT_ROW_SOURCE_PACK, paths: ['app/page.jsx'], indices: [1] },
  { ...NEXT_LAYOUT_SOURCE_PACK, paths, indices: [0, 1, 2, 3] },
  { ...NEXT_PUBLIC_SOURCE_PACK, paths: ['app/page.jsx'], indices: [0] },
];

for (const javaScriptEnabled of [true, false]) {
  test(`layout source pack downloads exact four reviewed files and instructions (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }, testInfo) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      let downloads = 0;
      page.on('download', () => downloads++);
      await page.goto(lesson);
      const section = page.locator(`[aria-labelledby="${pack.anchor}"]`);
      const link = section.getByRole('link', { name: 'تنزيل حزمة مصادر المختبر: ' + pack.filename });
      await expect(section).toContainText('ليست مشروع Next.js جاهزًا للتشغيل');
      expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      expect(downloads).toBe(0);
      const [download] = await Promise.all([page.waitForEvent('download'), link.press('Enter')]);
      expect(download.suggestedFilename()).toBe(pack.filename);
      const listed = spawnSync('python3', ['-c', 'import zipfile,json,sys; z=zipfile.ZipFile(sys.argv[1]); assert z.testzip() is None; print(json.dumps(z.namelist()))', await download.path()], { encoding: 'utf8' });
      expect(listed.status, listed.stderr).toBe(0);
      expect(JSON.parse(listed.stdout)).toEqual(['README.md', ...paths]);
      const root = testInfo.outputPath('pack');
      const extracted = spawnSync('python3', ['-m', 'zipfile', '-e', await download.path(), root], { encoding: 'utf8' });
      expect(extracted.status, extracted.stderr).toBe(0);
      const readme = readFileSync(join(root, 'README.md'), 'utf8');
      expect(readme).toContain('لا تحتوي Root Layout أو package.json');
      expect(readme).toContain('src/app');
      for (const [i, path] of paths.entries()) {
        expect(readFileSync(join(root, path), 'utf8')).toBe(await section.locator('pre code').nth(i).textContent());
      }
      expect(readdirSync(root).sort()).toEqual(['README.md', 'app']);
      await expect(link).toBeFocused();
      expect(downloads).toBe(1);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally { await context.close(); }
  });
}

for (const javaScriptEnabled of [true, false]) {
  test(`page source packs download only the exact complete React and build-value pages (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }, testInfo) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      let downloads = 0;
      page.on('download', () => downloads++);
      for (const [i, item] of [REACT_ROW_SOURCE_PACK, NEXT_PUBLIC_SOURCE_PACK].entries()) {
        await page.goto('/learn/' + item.slug + '#' + item.anchor);
        const section = page.locator(`[aria-labelledby="${item.anchor}"]`);
        const link = section.getByRole('link', { name: 'تنزيل حزمة مصادر المختبر: ' + item.filename, exact: true });
        expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        await expect(section).toContainText('ليست مشروع Next.js جاهزًا للتشغيل');
        expect(downloads).toBe(i);
        const [download] = await Promise.all([page.waitForEvent('download'), link.press('Enter')]);
        const listed = spawnSync('python3', ['-c', 'import zipfile,json,sys; z=zipfile.ZipFile(sys.argv[1]); assert z.testzip() is None; print(json.dumps(z.namelist()))', await download.path()], { encoding: 'utf8' });
        expect(listed.status, listed.stderr).toBe(0);
        expect(JSON.parse(listed.stdout)).toEqual(['README.md', 'app/page.jsx']);
        const root = testInfo.outputPath(item.slug);
        const extracted = spawnSync('python3', ['-m', 'zipfile', '-e', await download.path(), root], { encoding: 'utf8' });
        expect(extracted.status, extracted.stderr).toBe(0);
        expect(readFileSync(join(root, 'app/page.jsx'), 'utf8')).toBe(await section.locator('pre code').nth(item.blockIndex).textContent());
        expect(readFileSync(join(root, 'README.md'), 'utf8')).toContain('مشروع Next.js');
        expect(readdirSync(root).sort()).toEqual(['README.md', 'app']);
        await expect(link).toBeFocused();
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
      }
      expect(downloads).toBe(2);
    } finally { await context.close(); }
  });
}

test('both course archives include only the reviewed layout sources and navigable instructions', async ({ page, browser }, testInfo) => {
  await page.goto('/dashboard');
  const context = await browser.newContext({ offline: true, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const reader = await context.newPage();
    for (const [i, name] of ['تنزيل مواد المسار فقط', 'تنزيل الحزمة مع سجلاتي'].entries()) {
      const [download] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name, exact: true }).click()]);
      const root = testInfo.outputPath('archive-' + i);
      const extracted = spawnSync('python3', ['-m', 'zipfile', '-e', await download.path(), root], { encoding: 'utf8' });
      expect(extracted.status, extracted.stderr).toBe(0);
      const manifest = JSON.parse(readFileSync(join(root, 'resources/availability-manifest.json'), 'utf8'));
      expect(manifest.includedBuildLabSourcePacks).toEqual(allPacks.map(item => ({ topicSlug: item.slug, anchor: item.anchor, root: 'course/topics/' + item.slug + '/build-sources',
        files: ['README.md', ...item.paths], source: 'exact-authored-lesson-code-and-instructions', execution: 'requires-prepared-next-project' })));
      for (const item of allPacks) {
        const sourceRoot = 'course/topics/' + item.slug + '/build-sources';
        expect(readdirSync(join(root, sourceRoot)).sort()).toEqual(['README.md', 'app']);
        await reader.goto(pathToFileURL(join(root, 'course/topics', item.slug, 'lesson.html')).href + '#' + item.anchor);
        const section = reader.locator(`[aria-labelledby="${item.anchor}"]`);
        for (const [index, path] of item.paths.entries()) {
          expect(readFileSync(join(root, sourceRoot, path), 'utf8')).toBe(await section.locator('pre code').nth(item.indices[index]).textContent());
          const link = section.getByRole('link', { name: 'افتح مصدر المختبر المرفق: ' + path });
          await expect(link).toHaveAttribute('href', './build-sources/' + path);
          expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        }
        if (i === 0) {
          await reader.goto(pathToFileURL(join(root, 'index.html')).href + '#archive-local-labs');
          const link = reader.getByRole('link', { name: 'افتح تعليمات حزمة مصادر المختبر: ' + item.filename, exact: true });
          await expect(link).toHaveAttribute('href', './' + sourceRoot + '/README.md');
        }
      }
    }
  } finally { await context.close(); }
});
