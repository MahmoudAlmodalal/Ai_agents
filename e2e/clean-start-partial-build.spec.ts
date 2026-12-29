import { expect, test } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { PRODUCTION_WORKSHEET_TEXT } from '../src/data/productionWorksheets';

const title = 'البناء وقف بالنص، والصفحة تعرض الإصدار الجديد. هل الحزمة مكتملة؟';

for (const javaScriptEnabled of [true, false]) {
  test(`partial build evidence distinguishes the served files from a completed build (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto('/learn/production/17#clean-start-stale-build');
      const summary = page.locator('#clean-start-stale-build');
      await expect(summary).toBeFocused();
      const parent = summary.locator('..');
      if (!javaScriptEnabled && await parent.getAttribute('open') === null) await summary.press('Enter');
      await expect(parent).toHaveAttribute('open', '');
      const example = parent.getByRole('region', { name: title, exact: true });
      await expect(example.locator('bdi[dir="ltr"]')).toHaveText(['A','B','index.html','app.js','7']);
      await expect(example.getByText('شو ثبت عن البناء؟', { exact: true }).locator('..')).toContainText('بناء B فشل');
      await expect(example).toContainText('نجاح حفظ السجل لا يغيّر نتيجة أمر البناء');
      await expect(example).toContainText('ملف السلوك كان من A');
      await expect(example).toContainText('لم تُفحص رحلة حفظ الواجب باستخدام حزمة B المكتملة');
      await expect(example).toContainText('مرجع بناء مستقل معلوم');
      await expect(example).toContainText('المطابقة «غير مؤكّدة»');
      await expect(example).toContainText('مش نتيجة مشروع فعلي');
      const lab = example.getByRole('link', { name: 'جرّب كيف يخفي حفظ السجل رمز خروج فاشل' });
      const digest = example.getByRole('link', { name: 'جرّب التحقق من بصمة مرجع مستقل' });
      await expect(lab).toHaveAttribute('href', '/learn/full-stack-journey-testing#test-pipeline-status-proof');
      await expect(digest).toHaveAttribute('href', '/learn/project-handoff-package#handoff-independent-digest-proof');
      for (const link of [lab,digest]) expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      const worksheetLink = example.getByRole('link', { name: 'افتح قالب توثيق البناء الجزئي' });
      expect((await worksheetLink.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await worksheetLink.press('Enter');
      await expect(page).toHaveURL('/learn/production/17#clean-start-worksheet');
      const sheet = page.locator('#clean-start-worksheet');
      const panel = sheet.locator('..');
      if (!javaScriptEnabled && await panel.getAttribute('open') === null) await sheet.press('Enter');
      const field = panel.getByRole('textbox', { name: 'قالب Markdown' });
      await expect(field).toHaveValue(PRODUCTION_WORKSHEET_TEXT[17]);
      await expect(field).toHaveValue(/إذا توقف البناء بعد إنتاج بعض الملفات:.*رمز خروج أمر البناء منفصلًا عن حفظ السجل.*مرجع بصمتها المستقل.*لم يُنفّذا/);
      await expect(field).not.toHaveValue(/index\.html|app\.js|بناء B فشل/);
      const [file] = await Promise.all([page.waitForEvent('download'),panel.getByRole('link',{name:'تنزيل القالب: local-deployment.md',exact:true}).press('Enter')]);
      expect(readFileSync(await file.path(),'utf8')).toBe(await field.inputValue());
      await panel.getByRole('link',{name:'راجع مثال البناء الجزئي وملفات النسخة القديمة'}).press('Enter');
      await expect(page).toHaveURL('/learn/production/17#clean-start-partial-build');
      await expect(example.getByRole('heading')).toBeFocused();
      await expect(example.getByRole('heading')).toBeInViewport();
      await page.evaluate(() => { document.documentElement.style.fontSize = '32px'; });
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally { await context.close(); }
  });
}
