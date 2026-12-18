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
      const area = page.getByRole('region', { name: 'المحفوظات المحلية' });
      const jump = page.getByRole('link', { name: 'انتقل لقائمة الدروس المحفوظة' });
      await jump.press('Enter');
      await expect(page).toHaveURL('/saved#saved-local-library');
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
