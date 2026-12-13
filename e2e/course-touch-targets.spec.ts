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
