import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';

test.use({ javaScriptEnabled: false, viewport: { width: 320, height: 800 } });

test('integration distinguishes a saved assignment from its failed attachment and downloads a blank worksheet', async ({ page }) => {
  await page.goto('/learn/production/14#integration-review-worksheet');
  const summary = page.locator('#integration-review-worksheet');
  await summary.press('Enter');
  const panel = summary.locator('..');
  const example = panel.getByRole('region', { name: 'مثال افتراضي: الواجب انحفظ، بس مرفقه ما انضاف' });
  await expect(example).toContainText('المواصفة هون بتسمح بحفظ الواجب بدون مرفق');
  await expect(example).toContainText('انحفظ الواجب، لكن المرفق ما انضاف');
  await expect(example).toContainText('نفس المعرّف');
  await expect(example).toContainText('إذا المرفق إلزامي');
  await expect(example).toContainText('مش نتيجة تشغيل');
  const worksheet = panel.getByRole('textbox', { name: 'قالب Markdown' });
  const source = await worksheet.inputValue();
  expect(source).toContain('حالة كل خطوة ودليلها');
  expect(source).toContain('النتيجة الفعلية: لم يُشغّل');
  expect(source).not.toContain('الواجب انحفظ');
  const [download] = await Promise.all([page.waitForEvent('download'),
    panel.getByRole('link', { name: 'تنزيل القالب: integration-review.md' }).press('Enter')]);
  expect(download.suggestedFilename()).toBe('integration-review.md');
  expect(readFileSync(await download.path(), 'utf8')).toBe(source);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});
