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
  await example.getByRole('link', { name: 'افتح قالب توثيق معاينة الترحيل وتطبيقه' }).press('Enter');
  await expect(page).toHaveURL('/learn/production/18#release-decision-worksheet');
  const sheet = page.locator('#release-decision-worksheet');
  await expect(sheet).toBeFocused();
  await sheet.press('Enter');
  const source = sheet.locator('..').getByRole('textbox', { name: 'قالب Markdown' });
  await expect(source).toHaveValue(/عند معاينة خطة الترحيل.*دليل قراءة السجل القديم بعد التطبيق/);
  await expect(source).not.toHaveValue(/الخطة روجعت، تطبيق الترحيل لم يُنفّذ/);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});
