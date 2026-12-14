import { expect, test } from '@playwright/test';

test.use({ javaScriptEnabled: false, viewport: { width: 320, height: 800 } });

test('a QA exercise does not confuse a matching old title with a new save', async ({ page }) => {
  await page.goto('/learn/production/15');
  const index = page.getByRole('navigation', { name: 'أمثلة أدلة الاختبار' });
  await index.getByRole('link', { name: 'سجل من تشغيل سابق' }).press('Enter');
  await expect(page).toHaveURL('/learn/production/15#qa-proof-existing-record');
  const summary = page.locator('#qa-proof-existing-record');
  await expect(summary).toBeFocused();
  await summary.press('Enter');
  const example = summary.locator('..');
  await expect(example).toContainText('السجل القديم ما زال ظاهرًا');
  await expect(example).toContainText('حفظ المحاولة الجديدة غير مؤكّد');
  await expect(example).toContainText('لا تحذف بيانات موجودة');
  await expect(example).toContainText('المثال ليس اختبارًا منفّذًا');
  await example.getByRole('link', { name: 'افتح قالب توثيق بيانات البداية' }).press('Enter');
  await expect(page).toHaveURL('/learn/production/15#qa-evidence-worksheet');
  const worksheet = page.locator('#qa-evidence-worksheet');
  await worksheet.press('Enter');
  const source = worksheet.locator('..').getByRole('textbox', { name: 'قالب Markdown' });
  await expect(source).toHaveValue(/بيانات البداية ودليل ربط النتيجة بهذه المحاولة/);
  await expect(source).toHaveValue(/الحالة: لم يُنفّذ/);
  await expect(source).not.toHaveValue(/QA-OLD|تمرين الشبكات/);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});
