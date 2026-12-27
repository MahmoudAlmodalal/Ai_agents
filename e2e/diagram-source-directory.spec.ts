import { expect, test } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import { MERMAID_MEANING_EXAMPLES, mermaidMeaningArchivePath } from '../src/data/mermaidMeaningExamples';
import { PLANTUML_TRAINING_SOURCES, plantUmlSourceArchivePath } from '../src/data/plantumlTrainingSources';

const sources = [
  ...MERMAID_MEANING_EXAMPLES.map(example => ({ filename: example.filename, source: example.source, path: mermaidMeaningArchivePath(example) })),
  ...PLANTUML_TRAINING_SOURCES.map(example => ({ ...example, path: plantUmlSourceArchivePath(example) })),
];
const lessonTargets = [
  '/learn/mermaid-syntax#mermaid-meaning-review-example',
  '/learn/plantuml#plantuml-role-review-example',
  '/learn/use-case-diagram#borrowhub-use-case-source',
];

for (const javaScriptEnabled of [true, false]) {
  test(`diagram source directory gives separate native download and lesson paths (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      let downloads = 0;
      page.on('download', () => downloads++);
      await page.goto('/learn');
      const jump = page.locator('#learn-diagram-sources-jump');
      await jump.press('Enter');
      const region = page.getByRole('region', { name: 'تمارين مصادر المخططات (2)' });
      await expect(region.getByRole('heading', { level: 2 })).toBeFocused();
      await expect(region).toContainText('لا يوجد محرك تصيير مرفق');
      await expect(region.getByRole('link').filter({ hasText: /Mermaid:|PlantUML:/ })).toHaveCount(2);
      await expect(region.getByText('مصدر إضافي · ليس تمرينًا مستقلًا جديدًا', { exact: true })).toHaveCount(1);
      await expect(region.getByText('مصدر نصي، وليس مختبر Python أو إثبات صلاحيات النظام أو تنفيذ قواعد الإعارة.', { exact: true })).toBeVisible();
      await expect(page.locator('#learn-local-labs')).toContainText('(56)');
      await expect(region.locator('a[download]')).toHaveCount(5);
      for (const href of lessonTargets) {
        const link = region.locator(`a[href="${href}"]`);
        expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        await link.press('Enter');
        await expect(page).toHaveURL(href);
        await expect(page.locator('#' + href.split('#')[1])).toBeFocused();
        await page.goBack();
        await expect(region).toBeVisible();
      }
      expect(downloads).toBe(0);
      for (const source of sources) {
        const link = region.getByRole('link', { name: (source.filename === 'borrowhub-use-case.puml' ? 'تنزيل المصدر المرتبط: ' : 'تنزيل مصدر التمرين: ') + source.filename, exact: true });
        expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        await expect(link.locator('bdi')).toHaveAttribute('dir', 'ltr');
        const [download] = await Promise.all([page.waitForEvent('download'), link.press('Enter')]);
        expect(download.suggestedFilename()).toBe(source.filename);
        expect(readFileSync(await download.path(), 'utf8')).toBe(source.source);
      }
      await region.getByRole('link', { name: 'ارجع لاختصار مصادر المخططات' }).press('Enter');
      await expect(jump).toBeFocused();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally { await context.close(); }
  });
}

test('the extracted diagram source directory opens actual local source files and exercise headings offline', async ({ page, browser }, testInfo) => {
  await page.goto('/dashboard');
  const [archive] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: 'تنزيل مواد المسار فقط', exact: true }).click(),
  ]);
  const root = testInfo.outputPath('diagram-source-archive');
  expect(spawnSync('python3', ['-m', 'zipfile', '-e', await archive.path(), root]).status).toBe(0);
  const context = await browser.newContext({ offline: true, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  await context.route(/^https?:/, route => route.abort());
  try {
    const reader = await context.newPage();
    const index = pathToFileURL(root + '/index.html').href;
    await reader.goto(index);
    await reader.getByRole('navigation', { name: 'أقسام الحزمة' }).getByRole('link', { name: 'تمارين مصادر المخططات' }).press('Enter');
    const region = reader.getByRole('region', { name: 'تمارين مصادر المخططات (2)' });
    await expect(region.getByRole('heading')).toBeFocused();
    await expect(region.getByText('مصدر إضافي · ليس تمرينًا مستقلًا جديدًا', { exact: true })).toHaveCount(1);
    await expect(region.getByRole('link', { name: /^افتح المصدر: / })).toHaveCount(5);
    await expect(reader.locator('#archive-local-labs')).toContainText('(56)');
    for (const source of sources) {
      const link = region.getByRole('link', { name: 'افتح المصدر: ' + source.filename });
      await expect(link).toHaveAttribute('href', './' + source.path);
      expect(readFileSync(root + '/' + source.path, 'utf8')).toBe(source.source);
      expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    }
    for (const target of lessonTargets) {
      const [slug, anchor] = target.replace('/learn/', '').split('#');
      const link = region.locator(`a[href="./course/topics/${slug}/lesson.html#${anchor}"]`);
      await link.press('Enter');
      await expect(reader.locator('#' + anchor)).toBeFocused();
      await reader.goBack();
      await expect(region).toBeVisible();
    }
    expect(await reader.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally { await context.close(); }
});
