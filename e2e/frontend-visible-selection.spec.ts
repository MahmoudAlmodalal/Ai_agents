import { expect, test, type Browser } from '@playwright/test';
import { spawnSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';

const route = '/learn/frontend-incremental-implementation';
const id = 'frontend-visible-selection-proof';
const title = 'تمرين: حدّدت معدات، وبعد الفلتر اختفت بعضها. شو نطاق الإجراء؟';

async function runFixture(browser: Browser, source: string) {
  const context = await browser.newContext({ offline: true, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    const requests: string[] = [];
    page.on('request', req => requests.push(req.url()));
    await page.setContent(source);
    const master = page.getByRole('checkbox', { name: 'حدد كل المعروض' });
    const filter = page.getByLabel('الفئة', { exact: true });
    const preview = page.getByRole('button', { name: 'عاين المحدد المرئي' });
    const result = page.getByLabel('معرّفات المعاينة', { exact: true });
    const count = page.locator('#counts');
    const a = page.getByRole('checkbox', { name: /BH-01/ });
    const b = page.getByRole('checkbox', { name: /BH-02/ });
    const c = page.getByRole('checkbox', { name: /BH-03/ });
    expect((await master.locator('..').boundingBox())!.height).toBeGreaterThanOrEqual(44);
    expect((await preview.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await expect(count).toHaveText('محدد مرئي: 0/3؛ محدد مخفي: 0');
    await expect(preview).toBeDisabled();
    await a.press('Space');
    await b.press('Space');
    await expect(master).toHaveJSProperty('indeterminate', true);
    await preview.press('Enter');
    await expect(result).toHaveText('["BH-01","BH-02"]');
    await filter.focus();
    await filter.selectOption('camera');
    await expect(filter).toBeFocused();
    await expect(b).toBeHidden();
    await expect(count).toHaveText('محدد مرئي: 1/2؛ محدد مخفي: 1');
    await expect(master).toHaveJSProperty('indeterminate', true);
    await expect(result).toHaveText('—');
    await preview.press('Enter');
    await expect(result).toHaveText('["BH-01"]');
    await master.press('Space');
    await expect(master).toBeChecked();
    await expect(master).toHaveJSProperty('indeterminate', false);
    await expect(a).toBeChecked();
    await expect(c).toBeChecked();
    await expect(result).toHaveText('—');
    await expect(count).toHaveText('محدد مرئي: 2/2؛ محدد مخفي: 1');
    await preview.press('Enter');
    await expect(result).toHaveText('["BH-01","BH-03"]');
    await master.press('Space');
    await expect(a).not.toBeChecked();
    await expect(c).not.toBeChecked();
    await expect(count).toHaveText('محدد مرئي: 0/2؛ محدد مخفي: 1');
    await expect(preview).toBeDisabled();
    await expect(result).toHaveText('—');
    await filter.selectOption('mic');
    await expect(b).toBeChecked();
    await expect(master).toBeChecked();
    await expect(count).toHaveText('محدد مرئي: 1/1؛ محدد مخفي: 0');
    await preview.press('Enter');
    await expect(result).toHaveText('["BH-02"]');
    await filter.selectOption('none');
    await expect(page.getByText('لا توجد نتائج مرئية.', { exact: true })).toBeVisible();
    await expect(master).toBeDisabled();
    await expect(preview).toBeDisabled();
    await expect(result).toHaveText('—');
    await expect(count).toHaveText('محدد مرئي: 0/0؛ محدد مخفي: 1');
    await filter.selectOption('all');
    await expect(b).toBeChecked();
    await expect(a).not.toBeChecked();
    await expect(c).not.toBeChecked();
    await expect(master).toHaveJSProperty('indeterminate', true);
    await expect(count).toHaveText('محدد مرئي: 1/3؛ محدد مخفي: 0');
    await preview.press('Enter');
    await expect(result).toHaveText('["BH-02"]');
    expect(requests).toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
}

for (const javaScriptEnabled of [true, false]) {
  test('visible selection preview at 320px, scripts ' + javaScriptEnabled, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport:{width:320,height:800} });
    try {
      const page = await context.newPage();
      await page.goto(route + '#' + id);
      const lab = page.getByRole('region', { name: title, exact: true });
      await expect(lab.getByRole('heading')).toBeFocused();
      const source = (await lab.locator('pre code').textContent())!;
      await runFixture(browser, source);
      const summary = lab.locator('summary');
      expect((await summary.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await summary.press('Enter');
      await expect(lab.getByRole('listitem')).toHaveCount(4);
      await expect(lab.locator('details')).toContainText('["BH-01","BH-03"]');
      await expect(lab).toContainText('لا تثبت تحديد جميع صفحات API أو صلاحيات الإجراء أو حفظه');
      if (javaScriptEnabled) {
        await context.grantPermissions(['clipboard-read','clipboard-write']);
        await lab.getByRole('button',{name:'نسخ مختبر نطاق التحديد'}).press('Enter');
        await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe(source);
      }
      await lab.getByRole('link', { name: 'ارجع لنفس المثال في فهرس الدرس' }).press('Enter');
      await expect(page.locator('#reader-example-index-link-' + id)).toBeFocused();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
    }
  });
}

test('both downloaded archives keep the visible selection fixture executable', async ({page,browser}, testInfo) => {
  await page.goto('/dashboard');
  await expect(page.getByTestId('archive-readiness')).toContainText('الحزمتان جاهزتان للتجهيز', {timeout:30000});
  const context = await browser.newContext({offline:true,javaScriptEnabled:false,viewport:{width:320,height:800}});
  try {
    const reader = await context.newPage();
    for (const [label,kind] of [['تنزيل مواد المسار فقط','materials'],['تنزيل الحزمة مع سجلاتي','personal']] as const) {
      const [file] = await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:label,exact:true}).press('Enter')]);
      const root = testInfo.outputPath(kind);
      const unzip = spawnSync('python3',['-m','zipfile','-e',await file.path(),root],{encoding:'utf8'});
      expect(unzip.status,unzip.stderr).toBe(0);
      await reader.goto(pathToFileURL(root+'/course/topics/frontend-incremental-implementation/lesson.html').href);
      const entry = reader.locator('#archive-example-link-'+id);
      await entry.press('Enter');
      const lab = reader.getByRole('region',{name:title,exact:true});
      await expect(lab.getByRole('heading')).toBeFocused();
      await runFixture(browser,(await lab.locator('pre code').textContent())!);
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس هذا الملف',exact:true}).press('Enter');
      await expect(entry).toBeFocused();
      expect(await reader.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }
  } finally { await context.close(); }
});
