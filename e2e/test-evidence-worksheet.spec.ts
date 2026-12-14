import { readFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';

test('a scriptless QA example requires the right rejection and independently checks no write', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/15#qa-proof-expected-rejection');
    const question = page.locator('#qa-proof-expected-rejection');
    expect((await question.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await question.press('Enter');
    await expect(question).toBeFocused();
    const example = question.locator('..');
    await expect(example.getByText(/انتهاء مهلة الرد ما بيثبت إن ما في سجل/)).toBeVisible();
    await expect(example.getByText(/الاختبار يفشل حتى لو ظهرت/)).toBeVisible();
    await expect(example).toContainText('عدم الحفظ لم يُتحقّق منه');
    await expect(example).toContainText('هذا تصميم اختبار، مش نتيجة تشغيل');
    const worksheet = page.locator('#qa-evidence-worksheet');
    await worksheet.press('Enter');
    const details = worksheet.locator('..');
    const field = details.getByRole('textbox', { name: 'قالب Markdown' });
    await expect(field).toHaveValue(/سبب الرفض المحدّد.*عدم كتابة سجل هذه المحاولة/);
    await expect(field).toHaveValue(/الحالة: لم يُنفّذ/);
    const [download] = await Promise.all([page.waitForEvent('download'), details.getByRole('link', { name: 'تنزيل القالب: qa-evidence.md', exact: true }).press('Enter')]);
    expect(await readFile(await download.path(), 'utf8')).toBe(await field.inputValue());
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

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
