import { readFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';

for (const javaScriptEnabled of [true, false]) {
  test(`the blank evidence index downloads from the loaded page with the connection off (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto('/learn/production#portfolio-evidence');
      const sheet = page.getByRole('region', { name: 'اجمع أدلة مشروعك لملف الإنجاز' });
      await expect(sheet).toBeFocused();
      await expect(sheet).toContainText('فهرس فارغ لروابط أدلتك، مش حزمة ملفات المحاضرات');
      await sheet.locator('summary').press('Enter');
      const source = sheet.getByRole('textbox', { name: 'قالب Markdown' });
      await expect(source).toBeVisible();
      const copy = sheet.getByRole('button', { name: 'نسخ القالب' });
      if (javaScriptEnabled) await expect(copy).toBeEnabled();
      else await expect(copy).toBeDisabled();
      const template = await source.inputValue();
      expect(template.match(/: لم يُشغّل/g)).toHaveLength(7);
      expect(template).toContain('integration-review.md');
      expect(template).toContain('case-study.md');
      expect(template).not.toContain('في المثال ظهر واجب واحد بالقائمة');
      expect(template.match(/إتاحة الدليل للمراجع المقصود/g)).toHaveLength(7);
      expect(template).toContain('لم تُتحقّق الإتاحة');
      expect(template).not.toContain('تقريره الخاص ما فتح للمراجع');
      const access = sheet.getByRole('complementary', { name: 'إتاحة الدليل للمراجع' });
      await expect(access).toContainText('خَلّي نتيجة الفحص كما هي');
      await expect(access).toContainText('لا تغيّر صلاحيات الملف');
      const check = access.getByRole('link', { name: 'شوف مثال فحص الرابط بصلاحيات المشاهد' });
      await expect(check).toHaveAttribute('href', '/learn/production/20#demo-sharing-check');
      expect((await check.boundingBox())?.height).toBeGreaterThanOrEqual(44);
      await expect(sheet.getByText(/الحالة ما اختبرت الحفظ بعد انقطاع الاتصال/)).toBeVisible();
      const report = sheet.getByRole('link', { name: 'افتح قالب توثيق الاختبار نفسه' });
      await expect(report).toHaveAttribute('href', '/learn/production/15#qa-evidence-worksheet');
      expect((await report.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      const download = sheet.getByRole('link', { name: 'تنزيل القالب: portfolio-evidence.md', exact: true });
      expect((await download.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await context.setOffline(true);
      const [file] = await Promise.all([page.waitForEvent('download'), download.press('Enter')]);
      expect(file.suggestedFilename()).toBe('portfolio-evidence.md');
      expect(await readFile(await file.path(), 'utf8')).toBe(template);
      await expect(page).toHaveURL('/learn/production#portfolio-evidence');
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
    }
  });
}
