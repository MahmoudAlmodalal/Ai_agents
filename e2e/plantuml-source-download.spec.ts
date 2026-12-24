import { expect, test } from '@playwright/test';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import { PLANTUML_TRAINING_SOURCES } from '../src/data/plantumlTrainingSources';

for (const javaScriptEnabled of [true, false]) {
  test(`PlantUML training sources download with exact UTF-8 bytes (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      for (const example of PLANTUML_TRAINING_SOURCES) {
        await page.goto('/learn/' + example.topicSlug);
        const code = page.getByRole('region', { name: 'الشرح الكامل' }).locator('pre code').filter({ hasText: '@startuml' }).first();
        expect(await code.textContent()).toBe(example.source);
        const link = page.getByRole('link', { name: 'تنزيل مصدر PlantUML: ' + example.filename, exact: true });
        await expect(link.locator('bdi')).toHaveAttribute('dir', 'ltr');
        await expect(link).toHaveAttribute('download', example.filename);
        expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        const [download] = await Promise.all([page.waitForEvent('download', { timeout: 10000 }), link.press('Enter')]);
        expect(download.suggestedFilename()).toBe(example.filename);
        expect(readFileSync(await download.path(), 'utf8')).toBe(example.source);
        await expect(link).toBeFocused();
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
        if (example.topicSlug === 'plantuml') {
          const index = page.locator('#reader-example-index');
          await index.press('Enter');
          await index.locator('..').getByRole('link', { name: 'تجربة مراجعة: السهم يحدد الدور المقصود، مش الصلاحية الفعلية', exact: true }).press('Enter');
          const review = page.getByRole('region', { name: 'تجربة مراجعة: السهم يحدد الدور المقصود، مش الصلاحية الفعلية' });
          await expect(review.getByRole('heading', { level: 4 })).toBeFocused();
          await expect(review).toContainText('لا يثبت منع الطالب فعليًا');
          await expect(review).toContainText('التصيير لم يُشغّل');
          await expect(review).toContainText('الموقع لا يرفق محرك PlantUML');
          await review.getByRole('link', { name: 'ارجع لنفس المثال في فهرس الدرس' }).press('Enter');
          await expect(page.locator('#reader-example-index-link-plantuml-role-review-example')).toBeFocused();
        }
      }
    } finally {
      await context.close();
    }
  });
}

test('the actual PlantUML source files open from an extracted offline archive without rendering', async ({ page, browser }, testInfo) => {
  await page.goto('/dashboard');
  const [archive] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: 'تنزيل مواد المسار فقط', exact: true }).click(),
  ]);
  const root = testInfo.outputPath('plantuml-archive');
  const extracted = spawnSync('python3', ['-m', 'zipfile', '-e', await archive.path(), root], { encoding: 'utf8' });
  expect(extracted.status, extracted.stderr).toBe(0);
  const context = await browser.newContext({ offline: true, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const reader = await context.newPage();
    const requests: string[] = [];
    reader.on('request', request => { if (/^https?:/.test(request.url())) requests.push(request.url()); });
    for (const example of PLANTUML_TRAINING_SOURCES) {
      const dir = resolve(root, 'course/topics', example.topicSlug);
      const lesson = pathToFileURL(resolve(dir, 'lesson.html')).href;
      await reader.goto(lesson);
      const code = reader.locator('article pre code').filter({ hasText: '@startuml' }).first();
      expect(await code.textContent()).toBe(example.source);
      const link = reader.getByRole('link', { name: 'فتح مصدر PlantUML: ' + example.filename, exact: true });
      await expect(link).toHaveAttribute('href', './examples/' + example.filename);
      expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      const filename = resolve(dir, 'examples', example.filename);
      expect(readFileSync(filename, 'utf8')).toBe(example.source);
      const destination = pathToFileURL(filename).href;
      const opened = Promise.any([
        reader.waitForEvent('download', { timeout: 6000 }).then(file => ({ kind: 'download' as const, file })),
        reader.waitForURL(destination, { timeout: 6000 }).then(() => ({ kind: 'document' as const })),
      ]);
      await link.press('Enter');
      const result = await opened;
      if (result.kind === 'download') {
        expect(result.file.suggestedFilename()).toBe(example.filename);
        expect(readFileSync(await result.file.path(), 'utf8')).toBe(example.source);
      } else {
        expect(await reader.locator('body').textContent()).toContain(example.source);
        await reader.goBack();
      }
      await expect(reader).toHaveURL(lesson);
      expect(await reader.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    }
    expect(requests).toEqual([]);
  } finally {
    await context.close();
  }
});
