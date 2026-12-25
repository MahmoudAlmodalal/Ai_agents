import { expect, test, type Browser } from '@playwright/test';
import { spawnSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';

const route = '/learn/ux-blueprint';
const id = 'ux-error-summary-proof';
const title = 'مختبر: ملخّص خطأين، هل كل رابط بوصل للحقل الصح؟';

async function exercise(browser: Browser, source: string) {
  const context = await browser.newContext({ offline: true, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    const requests: string[] = [];
    page.on('request', request => requests.push(request.url()));
    await page.setContent(source);
    const submit=page.getByRole('button',{name:'افحص الحقول'});
    const heading=page.locator('#error-heading');
    const errors=page.locator('#errors');
    const reason=page.getByRole('textbox',{name:'سبب الاستعارة'});
    const days=page.getByRole('spinbutton',{name:'المدة (أيام)'});
    const note=page.getByRole('textbox',{name:'ملاحظة اختيارية'});
    const reasonLink=errors.getByRole('link',{name:'اكتب سبب الاستعارة.'});
    const daysLink=errors.getByRole('link',{name:'صحّح المدة إلى عدد من ١ إلى ١٠.'});
    await expect(submit).toBeEnabled();
    await expect(errors).toBeHidden();
    await note.fill('ملاحظة وهمية باقية');
    await submit.press('Enter');
    await expect(heading).toBeFocused();
    await expect(heading).toHaveText(/2$/);
    await expect(errors.getByRole('link')).toHaveCount(2);
    await expect(reasonLink).toHaveAttribute('href','#reason');
    await expect(daysLink).toHaveAttribute('href','#days');
    expect((await reasonLink.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    expect((await daysLink.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await page.keyboard.press('Tab');
    await expect(reasonLink).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(reason).toBeFocused();
    await expect(reason).toHaveAccessibleDescription('اكتب سببًا تدريبيًا. اكتب سبب الاستعارة.');
    await submit.press('Enter');
    await expect(heading).toBeFocused();
    await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');
    await expect(daysLink).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(days).toBeFocused();
    await expect(days).toHaveAccessibleDescription('اختر عددًا صحيحًا بين ١ و١٠. صحّح المدة إلى عدد من ١ إلى ١٠.');
    await days.fill('8');
    await expect(days).toBeFocused();
    await expect(days).not.toHaveAttribute('aria-invalid','true');
    await expect(days).toHaveAccessibleDescription('اختر عددًا صحيحًا بين ١ و١٠.');
    await expect(daysLink).toHaveCount(0);
    await expect(heading).toHaveText(/1$/);
    await expect(reasonLink).toBeVisible();
    await expect(note).toHaveValue('ملاحظة وهمية باقية');
    await reasonLink.press('Enter');
    await expect(reason).toBeFocused();
    await reason.fill('تدريب على الأجهزة');
    await expect(reason).toBeFocused();
    await expect(reason).toHaveAccessibleDescription('اكتب سببًا تدريبيًا.');
    await expect(errors).toBeHidden();
    await expect(page.locator('#count')).toHaveText('0');
    await expect(page.locator('#status')).toContainText('أعد الفحص');
    await submit.press('Enter');
    await expect(page.locator('#count')).toHaveText('1');
    await expect(page.locator('#status')).toHaveText('اجتازت القيم الفحص المحلي؛ لم يُرسل أو يُحفظ طلب.');
    await days.fill('11');
    await expect(page.locator('#status')).toHaveText('المسودة تغيّرت؛ أعد الفحص.');
    await submit.press('Enter');
    await expect(heading).toBeFocused();
    await expect(errors.getByRole('link')).toHaveCount(1);
    await daysLink.press('Enter');
    await expect(days).toBeFocused();
    await expect(note).toHaveValue('ملاحظة وهمية باقية');
    await expect(page.locator('#count')).toHaveText('1');
    expect(requests).toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
  const noJs=await browser.newContext({offline:true,javaScriptEnabled:false,viewport:{width:320,height:800}});
  try {
    const page=await noJs.newPage();
    await page.setContent(source);
    await expect(page.getByRole('button',{name:'افحص الحقول'})).toBeDisabled();
    await expect(page.locator('#status')).toHaveText('فعّل JavaScript للتدريب.');
    await expect(page.locator('#count')).toHaveText('0');
    await expect(page.locator('#errors')).toBeHidden();
  } finally { await noJs.close(); }
}

for (const javaScriptEnabled of [true, false]) {
  test('error summary link focus and recovery at 320px, scripts ' + javaScriptEnabled, async ({ browser, baseURL }) => {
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
      await expect(example.getByRole('listitem')).toHaveCount(4);
      await expect(example).toContainText('العدّاد يظل صفرًا');
      await expect(example).toContainText('لا يثبتان ما نطق به قارئ شاشة فعلي');
      if (javaScriptEnabled) {
        await context.grantPermissions(['clipboard-read', 'clipboard-write']);
        await example.getByRole('button', { name: 'نسخ مختبر ملخص الأخطاء' }).press('Enter');
        await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe(source);
      }
      await example.getByRole('link', { name: 'ارجع لنفس المثال في فهرس الدرس' }).press('Enter');
      await expect(page.locator('#reader-example-index-link-' + id)).toBeFocused();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
      await example.getByRole('link',{name:'اربط المثال بفحص QA لوجهة روابط الأخطاء'}).press('Enter');
      await expect(page).toHaveURL(/\/learn\/production\/15#qa-proof-error-summary-destination$/);
      await expect(page.locator('#qa-proof-error-summary-destination')).toBeVisible();
    } finally {
      await context.close();
    }
  });
}

test('both extracted ZIPs preserve the error-summary exercise with native navigation', async ({ page, browser }, testInfo) => {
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
      await expect(example).toContainText('العدّاد يظل صفرًا');
      await example.getByRole('link', { name: 'ارجع لنفس المثال في فهرس هذا الملف', exact: true }).press('Enter');
      await expect(entry).toBeFocused();
      expect(await reader.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    }
  } finally {
    await context.close();
  }
});
