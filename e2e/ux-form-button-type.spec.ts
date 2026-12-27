import { expect, test, type Browser } from '@playwright/test';
import { spawnSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';

const route = '/learn/ux-blueprint';
const id = 'ux-form-button-type-proof';
const title = 'تمرين: ضغطت معاينة أو Enter، ليش النموذج حاول الإرسال؟';

async function exercise(browser: Browser, source: string) {
  const context = await browser.newContext({ offline: true, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    const requests: string[] = [];
    page.on('request', request => requests.push(request.url()));
    await page.setContent(source);
    const implicit = page.getByRole('form', { name: 'Implicit button type' });
    const explicit = page.getByRole('form', { name: 'Explicit button type' });
    const a = implicit.getByLabel('Implicit result');
    const b = explicit.getByLabel('Explicit result');
    const aTitle = implicit.getByRole('textbox');
    const bTitle = explicit.getByRole('textbox');
    await expect(implicit.getByRole('button', { name: 'Preview' })).not.toHaveAttribute('type', /.+/);
    await expect(explicit.getByRole('button', { name: 'Preview' })).toHaveAttribute('type', 'button');
    await expect(a).toHaveText('preview=0; submit=0; last=-');
    await expect(b).toHaveText('preview=0; submit=0; last=-');
    await implicit.getByRole('button', { name: 'Preview' }).click();
    await expect(a).toHaveText('preview=1; submit=1; last=Preview');
    await aTitle.press('Enter');
    await expect(a).toHaveText('preview=2; submit=2; last=Preview');
    await explicit.getByRole('button', { name: 'Preview' }).click();
    await expect(b).toHaveText('preview=1; submit=0; last=-');
    await bTitle.press('Enter');
    await expect(b).toHaveText('preview=1; submit=1; last=Save');
    for (const [form, input] of [[implicit, aTitle], [explicit, bTitle]] as const) {
      await input.fill('');
      await form.getByRole('button', { name: 'Save' }).press('Enter');
      await expect(input).toBeFocused();
      expect(await input.evaluate((el: HTMLInputElement) => el.validity.valueMissing)).toBe(true);
    }
    await expect(a).toHaveText('preview=2; submit=2; last=Preview');
    await expect(b).toHaveText('preview=1; submit=1; last=Save');
    await explicit.getByRole('button', { name: 'Preview' }).press('Space');
    await expect(b).toHaveText('preview=2; submit=1; last=Save');
    await bTitle.fill('Corrected');
    await explicit.getByRole('button', { name: 'Save' }).press('Enter');
    await expect(b).toHaveText('preview=2; submit=2; last=Save');
    expect(requests).toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
}

for (const javaScriptEnabled of [true, false]) {
  test('native Preview versus submit behavior at 320px, scripts ' + javaScriptEnabled, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto(route + '#' + id);
      const example = page.getByRole('region', { name: title, exact: true });
      await expect(example.getByRole('heading')).toBeFocused();
      const source = (await example.locator('pre code').textContent())!;
      await exercise(browser, source);
      const summary = example.locator('summary');
      expect((await summary.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await summary.press('Enter');
      await expect(example.getByLabel('إدخال بنوع ضمني')).toHaveText('preview=2; submit=2; last=Preview');
      await expect(example.getByLabel('إدخال بنوع صريح')).toHaveText('preview=1; submit=1; last=Save');
      await expect(example).toContainText('لا تثبت حفظًا أو صلاحيات أو جميع المتصفحات');
      if (javaScriptEnabled) {
        await context.grantPermissions(['clipboard-read', 'clipboard-write']);
        await example.getByRole('button', { name: 'نسخ مثال نوع أزرار النموذج' }).press('Enter');
        await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe(source);
      }
      await example.getByRole('link', { name: 'ارجع لنفس المثال في فهرس الدرس' }).press('Enter');
      await expect(page.locator('#reader-example-index-link-' + id)).toBeFocused();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
    }
  });
}

test('both extracted ZIPs preserve the form button exercise with native navigation', async ({ page, browser }, testInfo) => {
  await page.goto('/dashboard');
  await expect(page.getByTestId('archive-readiness')).toContainText('الحزمتان جاهزتان للتجهيز', { timeout: 30000 });
  const context = await browser.newContext({ offline: true, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const reader = await context.newPage();
    for (const [label, kind] of [['تنزيل مواد المسار فقط','materials'],['تنزيل الحزمة مع سجلاتي','personal']] as const) {
      const [file] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: label, exact: true }).press('Enter')]);
      const root = testInfo.outputPath(kind);
      const unzip = spawnSync('python3', ['-m','zipfile','-e',await file.path(),root], {encoding:'utf8'});
      expect(unzip.status, unzip.stderr).toBe(0);
      await reader.goto(pathToFileURL(root + '/course/topics/ux-blueprint/lesson.html').href);
      const entry = reader.locator('#archive-example-link-' + id);
      await entry.press('Enter');
      const example = reader.getByRole('region', { name: title, exact: true });
      await expect(example.getByRole('heading')).toBeFocused();
      await exercise(browser, (await example.locator('pre code').textContent())!);
      await example.locator(':scope > details > summary').press('Enter');
      await expect(example.getByLabel('إدخال بنوع صريح')).toHaveText('preview=1; submit=1; last=Save');
      await example.getByRole('link', { name: 'ارجع لنفس المثال في فهرس هذا الملف', exact: true }).press('Enter');
      await expect(entry).toBeFocused();
      expect(await reader.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    }
  } finally {
    await context.close();
  }
});
