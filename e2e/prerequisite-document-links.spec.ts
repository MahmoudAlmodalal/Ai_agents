import { expect, test } from '@playwright/test';
import { existsSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';

for (const javaScriptEnabled of [true, false]) {
  test(`exact unnumbered project-document references open lesson outputs, not a file (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }, testInfo) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      let downloads = 0;
      page.on('download', () => downloads++);
      await page.goto('/learn/conceptual-domain-model');
      await page.getByRole('navigation', { name: 'داخل الموضوع' }).getByRole('link', { name: 'راجع المتطلبات السابقة', exact: true }).press('Enter');
      const area = page.getByRole('region', { name: 'المتطلبات السابقة (إرشادات استرشادية)' });
      await expect(area).toContainText('مش تنزيل الملف نفسه أو إثبات أنه موجود أو معتمد');
      const prd = area.getByRole('list', { name: 'وثائق البند 1' }).getByRole('link', { name: 'راجع مخرج موضوع 03 docs/PRD.md' });
      const flow = area.getByRole('list', { name: 'وثائق البند 2' }).getByRole('link', { name: 'راجع مخرج موضوع 08 docs/user-flow.md' });
      await expect(prd).toHaveAttribute('href', '/learn/prd-specification#reader-outputs');
      await expect(flow).toHaveAttribute('href', '/learn/user-flow-modeling#reader-outputs');
      await expect(prd.locator('bdi[dir="ltr"]').last()).toHaveText('docs/PRD.md');
      expect((await prd.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await page.keyboard.press('Tab');
      await expect(prd).toBeFocused();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
      await area.screenshot({ path: testInfo.outputPath('document-refs-320.png') });
      await prd.press('Enter');
      await expect(page).toHaveURL('/learn/prd-specification#reader-outputs');
      await expect(page.locator('#reader-outputs')).toBeFocused();
      await expect(page.locator('#reader-outputs')).toContainText('docs/PRD.md');
      await expect(page.locator('#reader-outputs')).toContainText('مش رابط لتنزيله');
      await page.goBack();
      await expect(page).toHaveURL('/learn/conceptual-domain-model#reader-prerequisites');
      await flow.press('Enter');
      await expect(page).toHaveURL('/learn/user-flow-modeling#reader-outputs');
      await expect(page.locator('#reader-outputs')).toBeFocused();
      await expect(page.locator('#reader-outputs')).toContainText('docs/user-flow.md');
      expect(downloads).toBe(0);

      // An explicit numbered reference keeps the existing topic link; no duplicate.
      await page.goto('/learn/srs#reader-prerequisites');
      await expect(area.getByRole('list', { name: 'مراجع البند 1' }).getByRole('link')).toHaveAttribute('href', '/learn/prd-specification');
      await expect(area.getByRole('list', { name: 'وثائق البند 1' })).toHaveCount(0);
      // A bare basename is not enough to invent a file link.
      await page.goto('/learn/design-system-rules#reader-prerequisites');
      await expect(area.getByRole('list', { name: 'وثائق البند 4' })).toHaveCount(0);
      await expect(area.getByRole('list', { name: 'وثائق البند 2' }).getByRole('link')).toHaveAttribute('href', '/learn/stitch-reference-screen#reader-outputs');
    } finally { await context.close(); }
  });
}

for (const personal of [false, true]) {
  test(`exact document guidance opens source summary in extracted ${personal ? 'personal' : 'materials'} ZIP`, async ({ page, browser }, testInfo) => {
    await page.goto('/dashboard');
    await expect(page.getByTestId('archive-readiness')).toContainText('الحزمتان جاهزتان للتجهيز', { timeout: 30000 });
    const [archive] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: personal ? 'تنزيل الحزمة مع سجلاتي' : 'تنزيل مواد المسار فقط', exact: true }).press('Enter')]);
    const root = testInfo.outputPath('archive');
    const unzip = spawnSync('python3', ['-m', 'zipfile', '-e', (await archive.path())!, root], { encoding: 'utf8' });
    expect(unzip.status, unzip.stderr).toBe(0);
    const context = await browser.newContext({ offline: true, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
    try {
      const reader = await context.newPage();
      const requests: string[] = [];
      reader.on('request', request => { if (/^https?:/.test(request.url())) requests.push(request.url()); });
      const route = pathToFileURL(root + '/course/topics/conceptual-domain-model/lesson.html').href;
      await reader.goto(route);
      const area = reader.getByRole('complementary', { name: 'المتطلبات السابقة (إرشادات استرشادية)' });
      const toggle = area.getByText('افتح المتطلبات ومراجعها', { exact: true });
      await toggle.press('Enter');
      await expect(area).toContainText('ليست ملفات مشروع مرفقة');
      for (const [row, name, slug, path] of [
        [1, /راجع مخرج موضوع 03.*docs\/PRD.md/, 'prd-specification', 'docs/PRD.md'],
        [2, /راجع مخرج موضوع 08.*docs\/user-flow.md/, 'user-flow-modeling', 'docs/user-flow.md'],
      ] as const) {
        const link = area.getByRole('list', { name: 'وثائق البند ' + row }).getByRole('link', { name });
        await expect(link).toHaveAttribute('href', '../' + slug + '/learning-summary.md');
        const box = (await link.boundingBox())!;
        expect(box.height).toBeGreaterThanOrEqual(44);
        expect(box.width).toBeGreaterThanOrEqual(190);
        expect(existsSync(root + '/course/topics/' + slug + '/learning-summary.md')).toBe(true);
        await link.press('Enter');
        await expect(reader).toHaveURL(pathToFileURL(root + '/course/topics/' + slug + '/learning-summary.md').href);
        await expect(reader.locator('body')).toContainText(path);
        await expect(reader.locator('body')).toContainText('### خطوات التطبيق');
        await reader.goBack();
        await expect(reader).toHaveURL(route);
        if (!(await toggle.locator('..').evaluate(node => (node as HTMLDetailsElement).open))) await toggle.press('Enter');
      }
      expect(requests).toEqual([]);
      expect(await reader.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
      await area.screenshot({ path: testInfo.outputPath('archive-document-refs-320.png') });
    } finally { await context.close(); }
  });
}
