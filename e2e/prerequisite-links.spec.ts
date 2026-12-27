import { expect, test } from '@playwright/test';
import { readFileSync, existsSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';

for (const javaScriptEnabled of [true, false]) {
  test(`references are optional, exact, and keyboard accessible (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }, testInfo) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto('/learn/auth-permissions');
      const contents = page.getByRole('navigation', { name: 'داخل الموضوع' });
      await contents.getByRole('link', { name: 'راجع المتطلبات السابقة', exact: true }).press('Enter');
      await expect(page).toHaveURL('/learn/auth-permissions#reader-prerequisites');
      await expect(page.locator('#reader-prerequisites')).toBeFocused();
      const region = page.getByRole('region', { name: 'المتطلبات السابقة (إرشادات استرشادية)' });
      await expect(region).toContainText('دون اشتراط إكمال ما قبله');
      await expect(region).toContainText('إذا ذكر بدائل، اختَر المناسب لمشروعك');
      const options = region.getByRole('list', { name: 'مراجع البند 1' });
      await expect(options.getByRole('link')).toHaveCount(2);
      const django = options.getByRole('link', { name: /41.*Django/ });
      const fastapi = options.getByRole('link', { name: /42.*FastAPI/ });
      await expect(django).toHaveAttribute('href', '/learn/django-backend');
      await expect(fastapi).toHaveAttribute('href', '/learn/fastapi-backend');
      for (const link of [django, fastapi]) expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await page.keyboard.press('Tab');
      await expect(django).toBeFocused();
      await page.keyboard.press('Tab');
      await expect(fastapi).toBeFocused();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
      await region.screenshot({ path: testInfo.outputPath('optional-prereq-320.png') });
      await fastapi.press('Enter');
      await expect(page).toHaveURL('/learn/fastapi-backend');
      await page.goBack();
      await expect(page).toHaveURL('/learn/auth-permissions#reader-prerequisites');

      await page.goto('/learn/python-backend-foundation#reader-prerequisites');
      const range = page.getByText('افتح مراجع البند 1 (14 موضوعًا)', { exact: true });
      const list = page.getByRole('list', { name: 'مراجع البند 1' });
      await expect(range).toBeVisible();
      await expect(list).toBeHidden();
      await range.press('Enter');
      await expect(list.getByRole('link')).toHaveCount(14);
      await expect(list.getByRole('link').first()).toHaveAttribute('href', '/learn/srs');
      await expect(list.getByRole('link').last()).toHaveAttribute('href', '/learn/class-diagram-design');
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);

      await page.goto('/learn/tailwind-css-responsive#reader-prerequisites');
      const forward = page.getByRole('region', { name: 'المتطلبات السابقة (إرشادات استرشادية)' }).getByRole('list', { name: 'مراجع البند 3' });
      await expect(forward.locator('..')).toContainText('لا يشترط مشروع مهيأ');
      await expect(forward.getByRole('link')).toHaveAttribute('href', '/learn/nextjs-app-router');
      await page.goto('/learn/project-idea-mvp#reader-prerequisites');
      await expect(page.getByRole('region', { name: 'المتطلبات السابقة (إرشادات استرشادية)' }).getByRole('link')).toHaveCount(0);
    } finally { await context.close(); }
  });
}

for (const personal of [false, true]) {
  test(`extracted ${personal ? 'personal' : 'materials'} ZIP links to actual prerequisite lessons without network`, async ({ page, browser }, testInfo) => {
    await page.goto('/dashboard');
    await expect(page.getByTestId('archive-readiness')).toContainText('الحزمتان جاهزتان للتجهيز', { timeout: 30000 });
    const [archive] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: personal ? 'تنزيل الحزمة مع سجلاتي' : 'تنزيل مواد المسار فقط', exact: true }).press('Enter')]);
    const root = testInfo.outputPath('archive');
    const extract = spawnSync('python3', ['-m', 'zipfile', '-e', (await archive.path())!, root], { encoding: 'utf8' });
    expect(extract.status, extract.stderr).toBe(0);
    const context = await browser.newContext({ offline: true, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
    try {
      const reader = await context.newPage();
      const requests: string[] = [];
      reader.on('request', request => { if (/^https?:/.test(request.url())) requests.push(request.url()); });
      const auth = pathToFileURL(root + '/course/topics/auth-permissions/lesson.html').href;
      await reader.goto(auth);
      const area = reader.getByRole('complementary', { name: 'المتطلبات السابقة (إرشادات استرشادية)' });
      await area.getByText('افتح المتطلبات ومراجعها', { exact: true }).press('Enter');
      await expect(area).toContainText('ليست شروطًا لإكمال الدرس');
      const options = area.getByRole('list', { name: 'مراجع البند 1' });
      await expect(options.getByRole('link')).toHaveCount(2);
      for (const [name, slug] of [[/41.*Django/, 'django-backend'], [/42.*FastAPI/, 'fastapi-backend']] as const) {
        const href = '../' + slug + '/lesson.html';
        const link = options.getByRole('link', { name });
        await expect(link).toHaveAttribute('href', href);
        expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        expect((await link.boundingBox())!.width).toBeGreaterThanOrEqual(190);
        expect(existsSync(root + '/course/topics/' + slug + '/lesson.html')).toBe(true);
        await link.press('Enter');
        await expect(reader).toHaveURL(pathToFileURL(root + '/course/topics/' + slug + '/lesson.html').href);
        await reader.goBack();
        await expect(reader).toHaveURL(auth);
        const toggle = area.getByText('افتح المتطلبات ومراجعها', { exact: true });
        if (!(await toggle.locator('..').evaluate(el => (el as HTMLDetailsElement).open))) await toggle.press('Enter');
      }
      expect(await reader.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
      await area.screenshot({ path: testInfo.outputPath('archive-prereq-320.png') });
      const rangePath = root + '/course/topics/python-backend-foundation/lesson.html';
      expect(readFileSync(rangePath, 'utf8')).toContain('افتح مراجع البند 1 (14 موضوعًا)');
      await reader.goto(pathToFileURL(rangePath).href);
      await area.getByText('افتح المتطلبات ومراجعها', { exact: true }).press('Enter');
      await area.getByText('افتح مراجع البند 1 (14 موضوعًا)', { exact: true }).press('Enter');
      const list = area.getByRole('list', { name: 'مراجع البند 1' });
      await expect(list.getByRole('link')).toHaveCount(14);
      await expect(list.getByRole('link').last()).toHaveAttribute('href', '../class-diagram-design/lesson.html');
      for (const link of await list.getByRole('link').all()) {
        const href = (await link.getAttribute('href'))!;
        expect(existsSync(root + '/course/topics/python-backend-foundation/' + href)).toBe(true);
      }
      expect(requests).toEqual([]);
    } finally { await context.close(); }
  });
}
