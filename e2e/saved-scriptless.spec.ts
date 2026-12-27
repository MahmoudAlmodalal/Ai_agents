import { expect, test } from '@playwright/test';

for (const mode of ['disabled', 'blocked files'] as const) {
  test(`the saved list explains why it has not started without claiming lost copies (${mode})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({
      baseURL, javaScriptEnabled: mode !== 'disabled', viewport: { width: 320, height: 800 },
    });
    try {
      const page = await context.newPage();
      if (mode === 'blocked files') {
        await page.route('**/_next/**', route => route.request().resourceType() === 'script' ? route.abort() : route.continue());
      }
      await page.goto('/saved#saved-lesson-project-idea-mvp');
      const offlineGuide = page.getByText('كيف أجرّب الدرس بدون نت من هون؟', { exact: true });
      await offlineGuide.press('Enter');
      const steps = offlineGuide.locator('..').getByRole('list');
      await expect(steps.getByRole('listitem')).toHaveCount(3);
      await expect(steps).toContainText('بعد تأكيد الحفظ');
      await expect(steps.getByRole('link')).toHaveCount(0);
      await expect(page).toHaveURL('/saved#saved-lesson-project-idea-mvp');
      const versionHelp = page.getByText('شو الفرق بين الإصدار المحفوظ وإصدار الفهرس؟', { exact: true });
      const versionDetails = versionHelp.locator('..');
      expect((await versionHelp.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await expect(versionDetails.locator('dl')).toBeHidden();
      await versionHelp.press('Enter');
      await expect(versionHelp).toBeFocused();
      await expect(versionDetails.locator('dl')).toBeVisible();
      await expect(versionDetails).toContainText('مش فحص مباشر لآخر نسخة على الموقع');
      await expect(versionDetails).toContainText('الفهرس نفسه أقدم من النسخة اللي حفظتها');
      await expect(versionDetails).toContainText('ما في داعي تحذف نسختك');
      await expect(versionDetails.getByRole('button')).toHaveCount(0);
      const area = page.getByRole('region', { name: 'المحفوظات المحلية' });
      const jump = page.getByRole('link', { name: 'انتقل لقائمة الدروس المحفوظة' });
      await jump.press('Enter');
      await expect(page).toHaveURL('/saved#saved-local-library');
      await expect(area).toBeFocused();
      await area.getByRole('link', { name: 'افتح دليل تجربة الدرس بدون نت', exact: true }).press('Enter');
      await expect(page).toHaveURL('/saved#saved-offline-guide');
      await expect(offlineGuide).toBeFocused();
      await expect(steps).toBeVisible();
      await offlineGuide.locator('..').getByRole('link', { name: 'ارجع لقائمة المحفوظات', exact: true }).press('Enter');
      await expect(page).toHaveURL('/saved#saved-local-library');
      await expect(area).toBeFocused();
      const readingGuideLink = area.getByRole('link', { name: 'ليش رابط «تابع من» مش ظاهر؟', exact: true });
      expect((await readingGuideLink.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await readingGuideLink.press('Enter');
      await expect(page).toHaveURL('/saved#saved-reading-place-guide');
      const readingGuide = page.locator('#saved-reading-place-guide');
      await expect(readingGuide).toBeFocused();
      const readingPanel = readingGuide.locator('..');
      if (await readingPanel.getAttribute("open") === null) await readingGuide.press("Enter");
      await expect(readingPanel.getByText(/غياب الاختصار لحاله ما يعني إن الموضع انمسح/)).toBeVisible();
      await readingPanel.getByRole('link', { name: 'ارجع لقائمة الدروس بعد شرح موضع القراءة', exact: true }).press('Enter');
      await expect(area).toBeFocused();
      await expect(area).toHaveAttribute('aria-busy', 'false');
      await expect(area.getByRole('heading', { name: 'فحص المحفوظات ما بلّش بعد' })).toBeVisible();
      await expect(area).toContainText('عرض القائمة يحتاج JavaScript');
      await expect(area).toContainText('ما يعني إن النسخ انحذفت');
      await expect(area.getByText(/جاري التحقق/)).toHaveCount(0);
      await expect(area.getByText(/لا توجد مواضيع محفوظة/)).toHaveCount(0);
      await expect(page.getByRole('button', { name: /إفراغ كل المحفوظات/ })).toHaveCount(0);
      const browse = area.getByRole('link', { name: 'تصفّح فهرس الدروس عند الاتصال' });
      expect((await browse.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
      await browse.press('Enter');
      await expect(page).toHaveURL('/learn');
      await expect(page.getByRole('main').getByRole('heading', { level: 1 })).toBeVisible();
    } finally {
      await context.close();
    }
  });
}
