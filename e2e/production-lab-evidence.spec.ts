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
        await expect(returnLink).toHaveAccessibleDescription(/الفهرس صفحة ثانية تحتاج اتصالًا بالإنترنت/);
        expect((await returnLink.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        const worksheet = lab.locator(`a[href="#${entry.worksheet.id}"]`);
        await expect(worksheet).toHaveCount(1);
        expect((await worksheet.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        let downloads = 0;
        page.on('download', () => downloads++);
        await log.screenshot({ path: testInfo.outputPath('training-log-320.png') });
        if(javaScriptEnabled)await returnLink.focus();
        await context.setOffline(true);
        if(javaScriptEnabled){
          // Genuine transport loss, with a deterministic browser offline
          // signal (some Chromium builds keep navigator.onLine true).
          await page.evaluate(()=>{Object.defineProperty(navigator,'onLine',{configurable:true,value:false});window.dispatchEvent(new Event('offline'));});
          await expect(returnLink).toHaveAttribute('aria-disabled','true');
          await expect(returnLink).not.toHaveAttribute('href',/.+/);
          await expect(returnLink).toBeFocused();
          await expect(returnLink).toHaveAccessibleDescription(/المتصفح بدون اتصال/);
          await returnLink.press('Enter');
          await expect(page).toHaveURL(entry.lookup.href);
          await expect(lab).toBeVisible();
          await expect(returnLink).toBeFocused();
        }else{
          await expect(returnLink).toHaveAttribute('href',returnPath);
          await expect(returnLink).toHaveAccessibleDescription(/تحتاج اتصالًا بالإنترنت/);
        }
        const [file] = await Promise.all([page.waitForEvent('download'), blank.press('Enter')]);
        expect(file.suggestedFilename()).toBe(LOCAL_LAB_LOG_FILENAME);
        expect(readFileSync((await file.path())!, 'utf8')).toBe(LOCAL_LAB_LOG);
        await expect(page).toHaveURL(entry.lookup.href);
        expect(downloads).toBe(1);
        const href=(await source.getAttribute('href'))!;
        expect(href).toMatch(/^data:/);
        const separator=href.indexOf(',');
        const bytes=href.slice(0,separator).endsWith(';base64')?Buffer.from(href.slice(separator+1),'base64'):Buffer.from(decodeURIComponent(href.slice(separator+1)),'utf8');
        const [code] = await Promise.all([page.waitForEvent('download'), source.press('Enter')]);
        expect(code.suggestedFilename()).toBe(entry.resource.filename);
        expect(readFileSync(await code.path())).toEqual(bytes);
        expect(downloads).toBe(2);
        // The same-page project worksheet still works during disconnection.
        await worksheet.press('Enter');
        await expect(page).toHaveURL(`/learn/production/${entry.resource.lesson}#${entry.worksheet.id}`);
        await expect(page.locator('#'+entry.worksheet.id)).toBeFocused();
        await page.goBack();
        await expect(page).toHaveURL(entry.lookup.href);
        await returnLink.focus();
        await context.setOffline(false);
        if(javaScriptEnabled){
          await page.evaluate(()=>{Object.defineProperty(navigator,'onLine',{configurable:true,value:true});window.dispatchEvent(new Event('online'));});
          await expect(returnLink).toHaveAttribute('href',returnPath);
          await expect(returnLink).not.toHaveAttribute('aria-disabled','true');
          await expect(returnLink).toBeFocused();
        }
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
        expect(downloads).toBe(2);
        await page.evaluate(()=>document.documentElement.style.fontSize='32px');
        expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
      } finally { await context.close(); }
    });
  }
}
