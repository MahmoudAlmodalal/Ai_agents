import { expect, test, type Locator } from '@playwright/test';

async function expectTouchTarget(locator: Locator) {
  await expect(locator).toBeVisible();
  // Browser geometry for a translating drawer can report 43.99998px for
  // 44px. Normalize to layout precision without hiding a real 43.71875px box.
  const layoutPx = (value: number) => Math.round(value * 64) / 64;
  const size = (await locator.boundingBox())!;
  expect(layoutPx(size.height)).toBeGreaterThanOrEqual(44);
  expect(layoutPx(size.width)).toBeGreaterThanOrEqual(44);
}

for (const width of [320, 360]) {
  test(`core navigation and model comparison keep 44px touch targets at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto('/models');
    const banner = page.getByRole('banner');
    const open = banner.getByRole('button', { name: 'فتح قائمة التنقل الرئيسية' });
    await expectTouchTarget(open);
    await expectTouchTarget(banner.getByRole('button', { name: /التحويل إلى النمط (الليلي|النهاري)/ }));
    await open.click();
    const drawer = page.getByRole('dialog', { name: 'قائمة التنقل الجانبية' });
    const close = drawer.getByRole('button', { name: 'إغلاق القائمة', exact: true });
    await expectTouchTarget(close);
    await expectTouchTarget(drawer.getByRole('link', { name: /مؤشر الموديلات/ }));
    await close.click();
    await expect(open).toBeFocused();

    const worksheet = page.getByRole('link', { name: 'انتقل لقالب المقارنة ↓' });
    await expectTouchTarget(worksheet);
    await worksheet.click();
    await expectTouchTarget(page.locator('#model-trial-template'));
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
  });
}

test.describe('start route choices without scripts', () => {
  test.use({ javaScriptEnabled: false });

  for (const width of [320, 360]) {
    test(`entry options and group navigation stay touch-sized at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 });
      await page.goto('/start');
      const choices = page.getByRole('region', { name: 'اختَر نقطة البداية حسب مشروعك' });
      const links = [
        ['ابدأ بالموضوع الأول', '/learn/project-idea-mvp'],
        ['افتح مسودة سياق المشروع', '/templates#starter-project-context'],
        ['خطّط أول مهمة للواجهة', '/learn/frontend-architecture-planning'],
        ['افتح قسم التخطيط في الجلسة التطبيقية', '/learn/stitch-to-frontend#plan'],
        ['افتح مسار الإنتاج', '/learn/production'],
        ['خارطة المشروع', '/start#project-path'],
      ] as const;
      for (const [name, target] of links) {
        const link = choices.getByRole('link', { name, exact: true });
        await expect(link).toHaveAttribute('href', target);
        await expectTouchTarget(link);
      }
      const groupIndex = page.locator('summary#project-group-index');
      await expectTouchTarget(groupIndex);
      await groupIndex.press('Enter');
      await expect(groupIndex.locator('..')).toHaveAttribute('open', '');
      const back = page.getByRole('link', { name: 'الرجوع إلى فهرس المجموعات', exact: true });
      await expectTouchTarget(back);
      await expect(back).toHaveAttribute('href', '#project-group-index');
      await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    });
  }
});
