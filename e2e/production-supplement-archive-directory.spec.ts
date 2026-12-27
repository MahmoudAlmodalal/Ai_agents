import { expect, test } from '@playwright/test';
import { LOCAL_LAB_LOG_FILENAME, LOCAL_LAB_LOG } from '../src/data/localLabs';
import { readFileSync, readdirSync, mkdirSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import { PRODUCTION_SUPPLEMENT_CATALOG } from '../src/data/productionSupplement';
import { ARCHIVE_PRODUCTION_SUPPLEMENT_ID, PRODUCTION_SUPPLEMENT_DIRECTORY_ENTRIES } from '../src/data/productionSupplementDirectory';
import { PRODUCTION_VERSION_LAB_SOURCE, PRODUCTION_VERSION_LAB_OUTPUT } from '../src/data/productionVersionLab';
import { PRODUCTION_ASSERTION_LAB_SOURCE, PRODUCTION_ASSERTION_LAB_OUTPUT } from '../src/data/productionAssertionLab';
import { PRODUCTION_DRAFT_LAB_SOURCE, PRODUCTION_DRAFT_LAB_OUTPUT } from '../src/data/productionDraftLab';
import { PRODUCTION_CLEAN_START_LAB_SOURCE, PRODUCTION_CLEAN_START_LAB_OUTPUT } from '../src/data/productionCleanStartLab';
import { PRODUCTION_ROLLBACK_LAB_SOURCE, PRODUCTION_ROLLBACK_LAB_OUTPUT } from '../src/data/productionRollbackLab';
import { PRODUCTION_INCIDENT_LAB_SOURCE, PRODUCTION_INCIDENT_LAB_OUTPUT } from '../src/data/productionIncidentLab';
import { PRODUCTION_HANDOFF_LAB_SOURCE, PRODUCTION_HANDOFF_LAB_OUTPUT } from '../src/data/productionHandoffLab';

const expected = {
  14: [PRODUCTION_VERSION_LAB_SOURCE, PRODUCTION_VERSION_LAB_OUTPUT],
  15: [PRODUCTION_ASSERTION_LAB_SOURCE, PRODUCTION_ASSERTION_LAB_OUTPUT],
  16: [PRODUCTION_DRAFT_LAB_SOURCE, PRODUCTION_DRAFT_LAB_OUTPUT],
  17: [PRODUCTION_CLEAN_START_LAB_SOURCE, PRODUCTION_CLEAN_START_LAB_OUTPUT],
  18: [PRODUCTION_ROLLBACK_LAB_SOURCE, PRODUCTION_ROLLBACK_LAB_OUTPUT],
  19: [PRODUCTION_INCIDENT_LAB_SOURCE, PRODUCTION_INCIDENT_LAB_OUTPUT],
  20: [PRODUCTION_HANDOFF_LAB_SOURCE, PRODUCTION_HANDOFF_LAB_OUTPUT],
} as const;

test('extracted archive has a distinct seven-card supplementary directory with exact native files and execution limits', async ({ page, browser }, testInfo) => {
  await page.goto('/dashboard');
  await expect(page.getByTestId('archive-readiness')).toContainText('الحزمتان جاهزتان للتجهيز', { timeout: 30000 });
  const [archive] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: 'تنزيل مواد المسار فقط', exact: true }).press('Enter'),
  ]);
  const root = testInfo.outputPath('materials');
  const extract = spawnSync('python3', ['-m', 'zipfile', '-e', (await archive.path())!, root], { encoding: 'utf8' });
  expect(extract.status, extract.stderr).toBe(0);
  const manifest = JSON.parse(readFileSync(root + '/resources/availability-manifest.json', 'utf8'));
  expect(manifest.includedProductionWorksheets).toHaveLength(7);
  expect(manifest.includedLocalLabExamples).toHaveLength(56);
  expect(manifest.includedProductionSupplementLabs).toEqual(PRODUCTION_SUPPLEMENT_CATALOG.map(({ resource }) => resource));
  expect(readFileSync(root + '/README.md', 'utf8')).toContain('من `index.html` اختَر «مختبرات الإنتاج الإضافية»');

  const context = await browser.newContext({ offline: true, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const reader = await context.newPage();
    const requests: string[] = [];
    reader.on('request', request => { if (/^https?:/.test(request.url())) requests.push(request.url()); });
    let downloads = 0;
    reader.on('download', () => downloads++);
    const index = pathToFileURL(root + '/index.html').href;
    await reader.goto(index);
    const nav = reader.getByRole('navigation', { name: 'أقسام الحزمة' });
    const jump = nav.getByRole('link', { name: 'مختبرات الإنتاج الإضافية', exact: true });
    await expect(jump).toHaveAttribute('href', '#' + ARCHIVE_PRODUCTION_SUPPLEMENT_ID);
    expect((await jump.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await jump.press('Enter');
    const target = reader.locator('#' + ARCHIVE_PRODUCTION_SUPPLEMENT_ID);
    await expect(reader).toHaveURL(index + '#' + ARCHIVE_PRODUCTION_SUPPLEMENT_ID);
    await expect(target).toBeFocused();
    await expect(target).toBeInViewport();
    const directory = reader.getByRole('region', { name: 'مختبرات الإنتاج الإضافية (7)', exact: true });
    await expect(directory.getByRole('complementary')).toHaveCount(7);
    await expect(directory).toContainText('المفسّر نفسه غير مرفق');
    await expect(directory).toContainText('فتح الملف من الفهرس لا يُشغّله تلقائيًا');
    await expect(directory).toContainText('شروحات المحاضرات التفاعلية نفسها غير مرفقة');
    const log = directory.getByRole('link', { name: 'افتح سجل المختبر الفارغ: ' + LOCAL_LAB_LOG_FILENAME, exact: true });
    await expect(log).toHaveAttribute('href', './resources/local-labs/' + LOCAL_LAB_LOG_FILENAME);
    expect(readFileSync(root + '/resources/local-labs/' + LOCAL_LAB_LOG_FILENAME, 'utf8')).toBe(LOCAL_LAB_LOG);
    const worksheets = reader.getByRole('region', { name: 'قوالب محاضرات الإنتاج', exact: true });
    await expect(worksheets.locator('summary[id^="production-worksheet-"]')).toHaveCount(7);
    await expect(worksheets.locator('.supplement-card')).toHaveCount(0);
    await directory.getByRole('link', { name: 'ارجع لقوالب المحاضرات الفارغة', exact: true }).press('Enter');
    await expect(reader).toHaveURL(index + '#production-worksheets');
    await expect(worksheets.locator('h2')).toBeFocused();
    await worksheets.getByRole('link', { name: 'افتح مختبرات الإنتاج الإضافية السبعة', exact: true }).press('Enter');
    await expect(target).toBeFocused();
    expect(downloads).toBe(0);

    for (const item of PRODUCTION_SUPPLEMENT_DIRECTORY_ENTRIES) {
      const card = directory.getByRole('complementary', { name: `مختبر إضافي للمحاضرة ${item.resource.lesson}: ${item.title}`, exact: true });
      await expect(card).toContainText(item.question);
      await expect(card).toContainText(item.library);
      await expect(card).toContainText(item.limit);
      await expect(card).toContainText(item.archiveNote);
      await expect(card).toContainText(item.projectNext);
      await expect(card.getByRole('link', { name: `افتح قالب فحص المحاضرة ${item.resource.lesson}: ${item.worksheet.artifact}`, exact: true })).toHaveAttribute('href', './resources/production-worksheets/' + item.worksheet.artifact);
      const command = card.getByLabel(`أمر تشغيل مختبر المحاضرة ${item.resource.lesson}`);
      await expect(command).toHaveText('python3 ' + item.resource.filename);
      await expect(command).toHaveAttribute('dir', 'ltr');
      await expect(command).toHaveAttribute('tabindex', '0');
      const link = card.getByRole('link', { name: `${item.archiveLinkTitle}: ${item.resource.filename}`, exact: true });
      await expect(link).toHaveAttribute('href', './' + item.resource.path);
      expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      expect(await link.locator('bdi').evaluate(node => { const range = document.createRange(); range.selectNodeContents(node); return range.getClientRects().length; })).toBe(1);
      expect(await reader.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
      const path = root + '/' + item.resource.path;
      const dest = pathToFileURL(path).href;
      const [source, output] = expected[item.resource.lesson];
      expect(readFileSync(path, 'utf8')).toBe(source);
      const opened = Promise.any([
        reader.waitForEvent('download', { timeout: 6000 }).then(file => ({ file })),
        reader.waitForURL(dest, { timeout: 6000 }).then(() => ({ file: null })),
      ]);
      await link.press('Enter');
      const { file } = await opened;
      if (file) expect(readFileSync((await file.path())!, 'utf8')).toBe(source);
      else {
        await expect(reader).toHaveURL(dest);
        await reader.goBack();
        await expect(reader).toHaveURL(index + '#' + ARCHIVE_PRODUCTION_SUPPLEMENT_ID);
      }
      // Explicit separate runtime execution is a test action, never the link.
      const cwd = root + '/resources/production-labs';
      const before = readdirSync(cwd).sort();
      const tmpRoot = testInfo.outputPath('runtime-temp');
      mkdirSync(tmpRoot, { recursive: true });
      const run = spawnSync('python3', ['-I', path], {
        cwd, encoding: 'utf8', timeout: 30000, env: { ...process.env, TMPDIR: tmpRoot, TEMP: tmpRoot, TMP: tmpRoot },
      });
      expect(run.status, run.stderr).toBe(0);
      expect(run.stdout.trimEnd()).toBe(output);
      expect(run.stderr).toBe('');
      expect(readdirSync(cwd).sort()).toEqual(before);
      expect(readdirSync(tmpRoot)).toEqual([]);
    }

    await reader.setViewportSize({ width: 1280, height: 800 });
    const first = await directory.getByRole('complementary').first().boundingBox();
    const second = await directory.getByRole('complementary').nth(1).boundingBox();
    expect(first!.y).toBe(second!.y);
    expect(first!.x).not.toBe(second!.x);
    await directory.screenshot({ path: testInfo.outputPath('archive-directory-desktop.png') });
    await reader.setViewportSize({ width: 320, height: 800 });
    await directory.screenshot({ path: testInfo.outputPath('archive-directory-mobile.png') });
    expect(requests).toEqual([]);
  } finally { await context.close(); }
});
