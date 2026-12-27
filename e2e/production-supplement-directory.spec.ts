import { expect, test } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { LOCAL_LAB_LOG, LOCAL_LAB_LOG_FILENAME } from '../src/data/localLabs';
import { productionWorksheetPath } from '../src/lib/productionAnchors';
import { PRODUCTION_SUPPLEMENT_DIRECTORY_ID, PRODUCTION_SUPPLEMENT_DIRECTORY_PATH, PRODUCTION_SUPPLEMENT_CATALOG } from '../src/data/productionSupplement';
import { PRODUCTION_SUPPLEMENT_DIRECTORY_ENTRIES } from '../src/data/productionSupplementDirectory';

const directoryName = 'مختبرات الإنتاج الإضافية (7)';

for (const javaScriptEnabled of [true, false]) {
  test(`production supplement overview is a distinct seven-card native directory (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }, testInfo) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      let downloads = 0;
      page.on('download', () => downloads++);
      await page.goto('/learn/production');
      const jump = page.getByRole('link', { name: 'تصفّح المختبرات الإضافية السبعة', exact: true });
      const dir = page.getByRole('region', { name: directoryName, exact: true });
      await jump.press('Enter');
      await expect(page).toHaveURL(PRODUCTION_SUPPLEMENT_DIRECTORY_PATH);
      await expect(page.locator('#' + PRODUCTION_SUPPLEMENT_DIRECTORY_ID)).toBeFocused();
      await expect(dir.getByRole('listitem')).toHaveCount(7);
      await expect(dir).toContainText('مش جزءًا من الـ56 مختبرًا الأساسيًا أو القوالب الفارغة (7)');
      await expect(dir).toContainText('ما تحتاج مفتاح API أو تثبيت حزم خارجية');
      await expect(dir.locator('a[download]')).toHaveCount(0);
      for (const entry of PRODUCTION_SUPPLEMENT_DIRECTORY_ENTRIES) {
        const card = dir.locator('#' + entry.directoryCardId);
        await expect(card).toContainText(entry.question);
        await expect(card).toContainText(entry.library);
        await expect(card).toContainText(entry.limit);
        await expect(card).toContainText(entry.projectNext);
        const worksheet = card.getByRole('link', { name: `قالب فحص المحاضرة ${entry.resource.lesson}`, exact: true });
        await expect(worksheet).toHaveAttribute('href', productionWorksheetPath(entry.worksheet.lesson, entry.worksheet.id));
        expect((await worksheet.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        const link = card.getByRole('link', { name: `افتح شرح مختبر ${entry.resource.lesson}: ${entry.resource.filename}`, exact: true });
        await expect(link).toHaveAttribute('href', entry.lookup.href);
        expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        const filename = link.locator('bdi').last();
        expect(await filename.evaluate(node => {
          const range = document.createRange(); range.selectNodeContents(node);
          return range.getClientRects().length;
        })).toBe(1);
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
      await dir.screenshot({ path: testInfo.outputPath('supplement-directory-320.png') });
      for (const entry of PRODUCTION_SUPPLEMENT_DIRECTORY_ENTRIES) {
        const card = dir.locator('#' + entry.directoryCardId);
        const link = card.getByRole('link', { name: `افتح شرح مختبر ${entry.resource.lesson}: ${entry.resource.filename}`, exact: true });
        await link.press('Enter');
        await expect(page).toHaveURL(entry.lookup.href);
        await expect(page.locator('#' + entry.id)).toBeFocused();
        expect(downloads).toBe(0);
        await page.goBack();
        await expect(page).toHaveURL(PRODUCTION_SUPPLEMENT_DIRECTORY_PATH);
        await expect(dir).toBeVisible();
      }
      await page.setViewportSize({ width: 1280, height: 800 });
      const first = await dir.getByRole('listitem').first().boundingBox();
      const second = await dir.getByRole('listitem').nth(1).boundingBox();
      expect(first!.y).toBe(second!.y);
      expect(first!.x).not.toBe(second!.x);
      await dir.screenshot({ path: testInfo.outputPath('supplement-directory-1280.png') });
      expect(downloads).toBe(0);
      await page.setViewportSize({ width: 320, height: 800 });
      const log = dir.getByRole('link', { name: 'افتح سجل المختبر الفارغ (نفس القالب لكل تجربة)', exact: true });
      expect((await log.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await log.press('Enter');
      await expect(page).toHaveURL('/learn#learn-local-lab-log-title');
      const blank = page.getByRole('link', { name: 'تنزيل سجل المختبر الفارغ: ' + LOCAL_LAB_LOG_FILENAME, exact: true });
      const [download] = await Promise.all([page.waitForEvent('download'), blank.press('Enter')]);
      expect(download.suggestedFilename()).toBe(LOCAL_LAB_LOG_FILENAME);
      expect(readFileSync((await download.path())!, 'utf8')).toBe(LOCAL_LAB_LOG);
      await page.goBack();
      await expect(page).toHaveURL(PRODUCTION_SUPPLEMENT_DIRECTORY_PATH);
      for (const entry of PRODUCTION_SUPPLEMENT_DIRECTORY_ENTRIES) {
        const worksheet = dir.locator('#' + entry.directoryCardId).getByRole('link', { name: `قالب فحص المحاضرة ${entry.resource.lesson}`, exact: true });
        await worksheet.press('Enter');
        await expect(page).toHaveURL(productionWorksheetPath(entry.worksheet.lesson, entry.worksheet.id));
        await expect(page.locator('#' + entry.worksheet.id)).toBeFocused();
        await page.goBack();
      }
      expect(downloads).toBe(1);
    } finally { await context.close(); }
  });

  test(`learn, templates, dashboard and 404 offer the exact supplementary directory (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      let downloads = 0;
      page.on('download', () => downloads++);
      for (const [path, name] of [
        ['/learn#learn-local-labs', 'افتح فهرس مختبرات الإنتاج الإضافية'],
        ['/templates', 'قصدي ملف تدريب: افتح مختبرات الإنتاج الإضافية'],
        ['/dashboard#course-materials-download', 'افتح فهرس مختبرات الإنتاج الإضافية'],
        ['/learn/missing-supplement-directory', 'مختبرات الإنتاج الإضافية'],
      ]) {
        await page.goto(path);
        const link = page.getByRole('link', { name, exact: true });
        await expect(link).toHaveAttribute('href', PRODUCTION_SUPPLEMENT_DIRECTORY_PATH);
        expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        await link.press('Enter');
        await expect(page).toHaveURL(PRODUCTION_SUPPLEMENT_DIRECTORY_PATH);
        await expect(page.locator('#' + PRODUCTION_SUPPLEMENT_DIRECTORY_ID)).toBeFocused();
        await expect(page.getByRole('region', { name: directoryName })).toBeVisible();
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
      }
      await page.goto('/templates#production-worksheets');
      const worksheets = page.getByRole('region', { name: 'قوالب مسار الإنتاج داخل المحاضرات' });
      await expect(worksheets.getByRole('listitem')).toHaveCount(7);
      await expect(worksheets.locator('a[download]')).toHaveCount(7);
      const shortcuts = page.getByRole('region', { name: 'روابط مختبرات الإنتاج الإضافية' });
      await expect(shortcuts.getByRole('complementary')).toHaveCount(7);
      for (const entry of PRODUCTION_SUPPLEMENT_DIRECTORY_ENTRIES) {
        const shortcut = shortcuts.locator('#' + entry.templateId);
        await expect(shortcut.locator('a')).toHaveAttribute('href', entry.lookup.href);
      }
      expect(downloads).toBe(0);
      await page.goto('/learn#learn-local-labs');
      await expect(page.getByRole('region', { name: 'مختبرات برمجية للتشغيل المحلي (56)' })).toBeVisible();
    } finally { await context.close(); }
  });
}

test('overview is metadata only and each guide is a separate exact destination', async ({ request }) => {
  const page = await request.get('/learn/production');
  expect(page.ok()).toBe(true);
  const html = await page.text();
  for (const { lookup } of PRODUCTION_SUPPLEMENT_CATALOG) expect(html).toContain(lookup.href);
  for (const marker of ['CREATE TRIGGER sync_due_after_update','def evaluate(raw, source_id','TRAINING ONLY: byte checks ran','def summarize(intake, outcomes)','CREATE TABLE assignment (id TEXT PRIMARY KEY']) {
    expect(html).not.toContain(marker);
  }
  expect(html).not.toContain('data:application/octet-stream');
});
