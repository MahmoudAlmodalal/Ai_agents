import { expect, test } from '@playwright/test';
import { readFileSync, readdirSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { NEXT_LAYOUT_SOURCE_PACK } from '../src/data/buildLabSourcePacks';

const pack = NEXT_LAYOUT_SOURCE_PACK;
const lesson = '/learn/' + pack.slug + '#' + pack.anchor;
const paths = pack.files.map(file => file.path);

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
      const sourceRoot = 'course/topics/' + pack.slug + '/build-sources';
      const manifest = JSON.parse(readFileSync(join(root, 'resources/availability-manifest.json'), 'utf8'));
      expect(manifest.includedBuildLabSourcePacks).toEqual([{ topicSlug: pack.slug, anchor: pack.anchor, root: sourceRoot,
        files: ['README.md', ...paths], source: 'exact-authored-lesson-code-and-instructions', execution: 'requires-prepared-next-project' }]);
      expect(readdirSync(join(root, sourceRoot)).sort()).toEqual(['README.md', 'app']);
      await reader.goto(pathToFileURL(join(root, 'course/topics', pack.slug, 'lesson.html')).href + '#' + pack.anchor);
      const section = reader.locator(`[aria-labelledby="${pack.anchor}"]`);
      for (const [index, path] of paths.entries()) {
        expect(readFileSync(join(root, sourceRoot, path), 'utf8')).toBe(await section.locator('pre code').nth(index).textContent());
        const link = section.getByRole('link', { name: 'افتح مصدر المختبر المرفق: ' + path });
        await expect(link).toHaveAttribute('href', './build-sources/' + path);
        expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      }
      if (i === 0) {
        await reader.goto(pathToFileURL(join(root, 'index.html')).href + '#archive-local-labs');
        const link = reader.getByRole('link', { name: 'افتح تعليمات حزمة مصادر المختبر', exact: true });
        await expect(link).toHaveAttribute('href', './' + sourceRoot + '/README.md');
      }
    }
  } finally { await context.close(); }
});
