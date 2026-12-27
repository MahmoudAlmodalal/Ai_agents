import { expect, test } from '@playwright/test';

for (const javaScriptEnabled of [true, false]) {
  test(`the tools guide evaluates an existing rule before choosing an agent (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto('/tools');
      const summary = page.getByText('محادثة ولا وكيل؟ اختَر حسب المطلوب', { exact: true });
      await summary.press('Enter');
      const example = page.getByRole('region', { name: 'إذا القاعدة واضحة، جرّبها قبل اختيار وكيل', exact: true });
      await expect(example.getByRole('term')).toHaveText(['B-11:', 'B-12:', 'B-13:']);
      await expect(example.getByRole('definition')).toHaveText(['بانتظار المراجعة', 'مقبول', 'الحالة غير معروفة']);
      await expect(example).toContainText('طلب واحد بانتظار المراجعة، وطلب واحد حالته غير معروفة');
      await expect(example).toContainText('معرّف الصف الظاهر، مش من العدّاد بس');
      await expect(example).toContainText('ما بيأكد إن التصدير بيطبّق نفس الفلتر');
      await expect(example).toContainText('الفحص لم يُنفّذ');
      const link = example.getByRole('link', { name: 'راجع كيف توثّق اختيار الحل الأبسط', exact: true });
      expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
      await link.press('Enter');
      await expect(page).toHaveURL('/learn/production/16#draft-no-model-decision');
      const target = page.locator('#draft-no-model-decision');
      await expect(target).toBeFocused();
      await expect(target).toBeInViewport();
      await expect(target.locator('..')).toContainText('فحوص النموذج اللغوي: لا تنطبق');
    } finally {
      await context.close();
    }
  });
}
