import { expect, test } from '@playwright/test';

test('the QA worksheet records what ran and separates mocked responses from real persistence', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto('/learn/production/15');
  await page.getByRole('link', { name: 'افتح قالب أدلة الاختبار' }).press('Enter');
  await expect(page).toHaveURL('/learn/production/15#qa-evidence-worksheet');
  const summary = page.locator('#qa-evidence-worksheet');
  await expect(summary).toBeFocused();
  await expect(summary).toBeInViewport();
  const details = summary.locator('..');
  const source = details.getByRole('textbox', { name: 'قالب Markdown' });
  await expect(source).toHaveValue(/الحالة: لم يُنفّذ/);
  const template = await source.inputValue();
  expect(template).toContain('استجابة تمثيلية / خدمة وقاعدة اختبار معزولتان');
  expect(template).toContain('سبب التخطي؛ لا تحسبه ناجحًا');
  expect(template).toContain('النتيجة التي شاهدتها: [املأ بعد التشغيل فقط]');
  await details.getByRole('button', { name: 'نسخ القالب' }).click();
  await expect(details.getByRole('status')).toHaveText('تم نسخ القالب.');
  await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe(template);
});
