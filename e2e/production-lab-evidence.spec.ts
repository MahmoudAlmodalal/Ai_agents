import { expect, test } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { LOCAL_LAB_LOG, LOCAL_LAB_LOG_FILENAME } from '../src/data/localLabs';
import { PRODUCTION_SUPPLEMENT_DIRECTORY_ENTRIES } from '../src/data/productionSupplementDirectory';

for (const javaScriptEnabled of [true, false]) {
  for (const entry of PRODUCTION_SUPPLEMENT_DIRECTORY_ENTRIES) {
    test(`lecture ${entry.resource.lesson} keeps the training log and exact directory return available (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }, testInfo) => {
      const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
      try {
        const page = await context.newPage();
        await page.goto(entry.lookup.href);
        const lab = page.locator(`section[aria-labelledby="${entry.id}"]`);
        await expect(lab).toBeVisible();
        const log = lab.getByRole('complementary', { name: 'سجل نتيجة تشغيل المختبر' });
        await expect(log).toContainText('واكتب توقعاتك');
        await expect(log).toContainText('لم يُنفّذ');
        await expect(log).toContainText('مش تقرير اختبار مشروعك');
        const source = lab.locator(`a[download="${entry.resource.filename}"]`);
        const blank = log.getByRole('link', { name: 'تنزيل سجل المختبر الفارغ: ' + LOCAL_LAB_LOG_FILENAME, exact: true });
        await expect(source).toHaveCount(1);
        await expect(blank).toHaveAttribute('download', LOCAL_LAB_LOG_FILENAME);
        expect((await blank.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
        const returnLink = lab.getByRole('link', { name: `ارجع لبطاقة مختبر المحاضرة ${entry.resource.lesson} في الفهرس`, exact: true });
        const returnPath = '/learn/production#' + entry.directoryCardId;
        await expect(returnLink).toHaveAttribute('href', returnPath);
        expect((await returnLink.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        const worksheet = lab.locator(`a[href="#${entry.worksheet.id}"]`);
        await expect(worksheet).toHaveCount(1);
        expect((await worksheet.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        let downloads = 0;
        page.on('download', () => downloads++);
        await log.screenshot({ path: testInfo.outputPath('training-log-320.png') });
        await context.setOffline(true);
        const [file] = await Promise.all([page.waitForEvent('download'), blank.press('Enter')]);
        expect(file.suggestedFilename()).toBe(LOCAL_LAB_LOG_FILENAME);
        expect(readFileSync((await file.path())!, 'utf8')).toBe(LOCAL_LAB_LOG);
        await expect(page).toHaveURL(entry.lookup.href);
        expect(downloads).toBe(1);
        await context.setOffline(false);
        await returnLink.press('Enter');
        await expect(page).toHaveURL(returnPath);
        const card = page.locator('#' + entry.directoryCardId);
        await expect(card).toBeFocused();
        await expect(card).toContainText(entry.question);
        await card.getByRole('link', { name: `افتح شرح مختبر ${entry.resource.lesson}: ${entry.resource.filename}`, exact: true }).press('Enter');
        await expect(page).toHaveURL(entry.lookup.href);
        await expect(page.locator('#' + entry.id)).toBeFocused();
        await worksheet.press('Enter');
        await expect(page).toHaveURL(`/learn/production/${entry.resource.lesson}#${entry.worksheet.id}`);
        await expect(page.locator('#' + entry.worksheet.id)).toBeFocused();
        expect(downloads).toBe(1);
      } finally { await context.close(); }
    });
  }
}
