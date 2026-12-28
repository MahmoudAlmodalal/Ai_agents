import { expect, test } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import { LOCAL_LABS, LOCAL_LAB_LOG, LOCAL_LAB_LOG_FILENAME, LOCAL_LAB_BEFORE_RUN_GUIDE, LOCAL_LAB_AFTER_RUN_GUIDE } from '../src/data/localLabs';

const representatives = [
  'python-backend-foundation', 'tailwind-css-responsive', 'github-docs-collaboration',
  'typescript-types', 'backend-database-deployment', 'docker-container-workflow', 'react-components-state',
].map(slug => LOCAL_LABS.find(lab => lab.slug === slug)!);
const worksheetPath = 'resources/local-labs/' + LOCAL_LAB_LOG_FILENAME;

for (const javaScriptEnabled of [true, false]) {
  test(`core lab prediction log is before the source and works after disconnect (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }, testInfo) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      let downloads = 0;
      page.on('download', () => downloads++);
      for (const [i, metadata] of representatives.entries()) {
        await context.setOffline(false);
        await page.goto('/learn/' + metadata.slug);
        const jump = page.getByRole('navigation', { name: 'اختصارات قراءة الدرس' }).getByRole('link', { name: 'انتقل لمختبر التشغيل المحلي', exact: true });
        const heading = page.locator('#' + metadata.anchor);
        await jump.press('Enter');
        await expect(heading).toBeFocused();
        const lab = heading.locator('..');
        const guide = lab.getByRole('complementary', { name: 'جهّز سجل التدريب قبل التشغيل' });
        const before = guide.getByRole('link', { name: 'نزّل سجل المختبر قبل التشغيل', exact: true });
        const after = lab.getByRole('link', { name: 'نزّل سجل المختبر الفارغ', exact: true });
        const source = lab.locator('a[download][aria-label^="تنزيل ملف المختبر"], a[download][aria-label^="تنزيل حزمة مصادر المختبر"]');
        await expect(guide).toContainText(LOCAL_LAB_BEFORE_RUN_GUIDE);
        await expect(guide).toContainText(metadata.evidence);
        await expect(guide).toContainText(metadata.limit);
        await expect(lab).toContainText(LOCAL_LAB_AFTER_RUN_GUIDE);
        await expect(source).toHaveCount(1);
        await expect(before).toHaveAttribute('download', LOCAL_LAB_LOG_FILENAME);
        await expect(before).toHaveAttribute('href', (await after.getAttribute('href'))!);
        expect((await before.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        await context.setOffline(true);
        await page.keyboard.press('Tab');
        await expect(before).toBeFocused();
        expect(downloads).toBe(i);
        const [download] = await Promise.all([page.waitForEvent('download'), before.press('Enter')]);
        expect(download.suggestedFilename()).toBe(LOCAL_LAB_LOG_FILENAME);
        const bytes = readFileSync((await download.path())!, 'utf8');
        expect(bytes).toBe(LOCAL_LAB_LOG);
        expect(bytes).toContain('أمر فحص تجهيز الأداة ونتيجته الفعلية');
        expect(bytes).toContain('وضع تأكيدات Python عند الحاجة');
        expect(bytes).not.toMatch(/0 True|1 False|2 False/);
        await page.keyboard.press('Tab');
        await expect(source).toBeFocused();
        expect(downloads).toBe(i + 1);
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
        if (i === 0) await guide.screenshot({ path: testInfo.outputPath('before-run-320.png') });
      }
    } finally { await context.close(); }
  });
}

for (const personal of [false, true]) {
  test(`both steps open the same blank log from the extracted ${personal ? 'personal' : 'materials'} ZIP`, async ({ page, browser }, testInfo) => {
    await page.goto('/dashboard');
    await expect(page.getByTestId('archive-readiness')).toContainText('الحزمتان جاهزتان للتجهيز', { timeout: 30000 });
    const [archive] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: personal ? 'تنزيل الحزمة مع سجلاتي' : 'تنزيل مواد المسار فقط', exact: true }).press('Enter')]);
    const root = testInfo.outputPath('archive');
    const extract = spawnSync('python3', ['-m', 'zipfile', '-e', (await archive.path())!, root], { encoding: 'utf8' });
    expect(extract.status, extract.stderr).toBe(0);
    expect(readFileSync(root + '/' + worksheetPath, 'utf8')).toBe(LOCAL_LAB_LOG);
    const context = await browser.newContext({ offline: true, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
    try {
      const reader = await context.newPage();
      const requests: string[] = [];
      reader.on('request', request => { if (/^https?:/.test(request.url())) requests.push(request.url()); });
      for (const metadata of representatives) {
        const dest = pathToFileURL(root + '/course/topics/' + metadata.slug + '/lesson.html').href + '#' + metadata.anchor;
        await reader.goto(dest);
        const heading = reader.locator('#' + metadata.anchor);
        await heading.focus();
        const lab = heading.locator('..');
        const guide = lab.getByRole('complementary', { name: 'جهّز سجل التدريب قبل التشغيل' });
        const before = guide.getByRole('link', { name: 'افتح سجل المختبر قبل التشغيل', exact: true });
        const after = lab.getByRole('link', { name: 'افتح سجل المختبر الفارغ المرفق' });
        await expect(guide).toContainText(metadata.evidence);
        await expect(guide).toContainText(metadata.limit);
        await expect(lab).toContainText(LOCAL_LAB_AFTER_RUN_GUIDE);
        await expect(before).toHaveAttribute('href', '../../../' + worksheetPath);
        await expect(after).toHaveAttribute('href', '../../../' + worksheetPath);
        expect((await before.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        await reader.keyboard.press('Tab');
        await expect(before).toBeFocused();
        // Only open the blank Markdown, not an executable lab file.
        if (metadata.slug === 'python-backend-foundation') {
          await before.press('Enter');
          await expect(reader).toHaveURL(pathToFileURL(root + '/' + worksheetPath).href);
          await expect(reader.locator('body')).toContainText('حالة التنفيذ: لم يُنفّذ');
          await expect(reader.locator('body')).toContainText('أمر فحص تجهيز الأداة ونتيجته الفعلية');
          await expect(reader.locator('body')).toContainText('سجّل رسالة التوقف دون اعتبارها نتائج الحالات');
          await reader.goBack();
          await expect(reader).toHaveURL(dest);
          await after.press('Enter');
          await expect(reader).toHaveURL(pathToFileURL(root + '/' + worksheetPath).href);
          await expect(reader.locator('body')).toContainText('المخرجات الفعلية: [اتركها فارغة');
          await reader.goBack();
        }
        expect(await reader.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
      }
      expect(requests).toEqual([]);
    } finally { await context.close(); }
  });
}
