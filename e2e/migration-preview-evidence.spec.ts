import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';

test.use({ javaScriptEnabled: false, viewport: { width: 320, height: 780 } });

test('reviewing a migration plan is not a successful execution in the release worksheet', async ({ page }) => {
  await page.goto('/learn/production/18#release-migration-preview');
  const summary = page.locator('#release-migration-preview');
  await summary.press('Enter');
  const example = summary.locator('..');
  await expect(example).toContainText('الخطة روجعت، تطبيق الترحيل لم يُنفّذ');
  await expect(example).toContainText('اقرأ موعد واجب قديم بمعرّفه');
  await expect(example).toContainText('قاعدة اختبار معزولة ببيانات اصطناعية');
  await expect(example).toContainText('مش نتيجة تنفيذ');
  const records = example.getByRole('region', { name: 'الترحيل اكتمل. هل كل خانة فارغة مشكلة؟', exact: true });
  await expect(records.getByRole('listitem')).toHaveCount(3);
  await expect(records.locator('bdi')).toHaveText(['HW-11', 'HW-12', 'HW-13']);
  await expect(records.getByRole('listitem').nth(1)).toContainText('الفراغ هون مقصود');
  await expect(records.getByRole('listitem').nth(2)).toContainText('خالف شرط نقل الموعد');
  await expect(records).toContainText('الشرط فشل في المثال');
  await expect(records).toContainText('ما نفّذنا ترحيلًا فعليًا');
  await example.getByRole('link', { name: 'افتح قالب توثيق معاينة الترحيل وتطبيقه' }).press('Enter');
  await expect(page).toHaveURL('/learn/production/18#release-decision-worksheet');
  const sheet = page.locator('#release-decision-worksheet');
  await expect(sheet).toBeFocused();
  await sheet.press('Enter');
  const source = sheet.locator('..').getByRole('textbox', { name: 'قالب Markdown' });
  await expect(source).toHaveValue(/عند معاينة خطة الترحيل.*دليل قراءة السجل القديم بعد التطبيق/);
  await expect(source).toHaveValue(/عند فحص سجلات الترحيل: .*سبب قبول الفراغ أو مخالفته.*حالة المهمة منفصلة عن حكم السجلات/);
  await expect(source).not.toHaveValue(/الخطة روجعت، تطبيق الترحيل لم يُنفّذ|HW-13|١٢ يونيو/);
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    sheet.locator('..').getByRole('link', { name: 'تنزيل القالب: release-checklist.md', exact: true }).press('Enter'),
  ]);
  expect(download.suggestedFilename()).toBe('release-checklist.md');
  expect(readFileSync(await download.path(), 'utf8')).toBe(await source.inputValue());
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});
