import { expect, test } from '@playwright/test';
import { PROJECT_TEST_RESULTS_DRAFT } from '../src/data/projectStarterDrafts';

const cases = [
  ['شو القاعدة اللي لازم أثبّتها؟', 'case-rules', 'قواعد العمل الموثقة (9)', 'قواعد العمل الموثقة'],
  ['وين براجع الجداول والمخزون؟', 'case-data', 'جداول المثال الخمسة', 'جداول المثال الخمسة'],
  ['كيف أطبّق المثال على مشروعي؟', 'case-stages', 'اربط المثال بمرحلة مشروعك', 'اربط المثال بمرحلة مشروعك'],
  ['هل ملفات المثال متاحة؟', 'case-files', 'ملفات دراسة الحالة', 'ملفات دراسة الحالة'],
] as const;

for (const javaScriptEnabled of [true, false]) {
  test(`BorrowHub overview shortcuts and return links work on a small phone (JavaScript ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto('/borrowhub');
      const guide = page.getByRole('navigation', { name: 'اختصارات دراسة الحالة' });
      const guideHeading = guide.getByRole('heading');
      await expect(guide.getByRole('link')).toHaveCount(cases.length);
      for (const [label, id, title, regionName] of cases) {
        const link = guide.getByRole('link', { name: label, exact: true });
        await expect(link).toHaveAttribute('href', `#${id}`);
        expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        await link.press('Enter');
        await expect(page).toHaveURL(`/borrowhub#${id}`);
        const region = page.getByRole('region', { name: regionName, exact: true });
        const heading = region.getByRole('heading', { name: title, exact: true });
        await expect(heading).toBeFocused();
        await expect(heading).toBeInViewport();
        await expect.poll(() => heading.evaluate(el => el.getBoundingClientRect().top >=
          (document.querySelector('.site-header-main')?.getBoundingClientRect().bottom ?? 0)
        )).toBe(true);
        const back = region.getByRole('link', { name: 'ارجع لاختصارات دراسة الحالة' });
        expect((await back.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        await back.press('Enter');
        await expect(page).toHaveURL('/borrowhub#case-guide');
        await expect(guideHeading).toBeFocused();
      }
      const files = page.getByRole('region', { name: 'ملفات دراسة الحالة', exact: true });
      await expect(files.getByText('غير متاح: ملف الحالة غير مرفوع').first()).toBeVisible();
      await expect(files.locator('a[download]')).toHaveCount(0);
      await expect(files.getByRole('link', { name: /القوالب العامة/ })).toHaveAttribute('href', '/templates');
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
    }
  });
}

test('the transfer exercise uses the student’s own requirement and an unfilled result sheet without scripts', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/borrowhub');
    await page.getByRole('link', { name: 'كيف أطبّق المثال على مشروعي؟' }).press('Enter');
    const region = page.getByRole('region', { name: 'اربط المثال بمرحلة مشروعك' });
    const summary = region.locator('summary').filter({ hasText: 'جرّب نقل طريقة الاختبار، مش رقم القاعدة' });
    await page.keyboard.press('Tab');
    await expect(summary).toBeFocused();
    expect((await summary.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await page.keyboard.press('Enter');
    const example = summary.locator('..');
    await expect(example).toContainText('الحدّ طلبان نشطان');
    await expect(example).toContainText('حجزًا مؤكّدًا واحدًا لكل نادٍ');
    await expect(example).toContainText('بدون إنشاء حجز إضافي أو تغيير الحجز الموجود');
    await expect(example).toContainText('المتوقّع لم يُحسم');
    await expect(example).toContainText('لم تُشغّل أي حالة في هذا المثال');
    const rule = example.getByRole('link', { name: 'راجع قاعدة الحدّ في BorrowHub' });
    const target = (await rule.getAttribute('href'))!;
    await rule.press('Enter');
    await expect(page.locator(target)).toBeFocused();
    await expect(page.locator(target)).toContainText('حد أقصى طلبان نشطان للطالب');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    await example.getByRole('link', { name: 'افتح المسودة الفارغة واكتب حالة مشروعك' }).press('Enter');
    await expect(page).toHaveURL('/templates#starter-test-results');
    const draft = page.locator('#starter-test-results');
    await expect(draft).toBeFocused();
    if (await draft.locator('..').getAttribute('open') === null) await draft.press('Enter');
    await expect(draft.locator('..').locator('pre')).toHaveText(PROJECT_TEST_RESULTS_DRAFT.markdown, { useInnerText: true });
  } finally {
    await context.close();
  }
});
