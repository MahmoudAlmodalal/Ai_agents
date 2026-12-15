import { expect, test } from '@playwright/test';

for (const javaScriptEnabled of [true, false]) {
  test(`dashboard status is reachable without treating unread records as zero (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      if (javaScriptEnabled) await page.addInitScript(() => {
        localStorage.setItem('engineering_guide_bookmarks', JSON.stringify(['project-idea-mvp']));
        const original = Storage.prototype.getItem;
        Storage.prototype.getItem = function (key) {
          if (key === 'ai-agents-quiz-attempts-v1') throw new DOMException('Test read failure', 'SecurityError');
          return original.call(this, key);
        };
      });
      await page.goto('/dashboard');
      if (javaScriptEnabled) await expect(page.getByTestId('metric-quizzes')).toContainText('العدد غير مؤكد');
      const link = page.getByRole('link', { name: 'افتح حالة السجلات المحلية', exact: true });
      await expect(link).toBeVisible();
      expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await link.press('Enter');
      await expect(page).toHaveURL('/dashboard#section-storage-status');
      const status = page.getByRole('region', { name: 'حالة السجلات المحلية', exact: true });
      await expect(status).toBeFocused();
      await expect(status.getByRole('heading')).toBeInViewport();
      const quizzes = status.getByRole('listitem').filter({ hasText: 'نتائج الاختبارات' });
      const bookmarks = status.getByRole('listitem').filter({ hasText: 'المفضلة' });
      if (javaScriptEnabled) {
        await expect(quizzes).toContainText('تعذرت القراءة');
        await expect(bookmarks).toContainText('متاح على هذا الجهاز');
        expect(await page.evaluate(() => localStorage.getItem('engineering_guide_bookmarks'))).toBe('["project-idea-mvp"]');
      } else {
        await expect(quizzes).toContainText('قراءة السجل تحتاج JavaScript');
        await expect(bookmarks).toContainText('قراءة السجل تحتاج JavaScript');
      }
      await expect(page.getByTestId('metric-quizzes')).toContainText('—');
      await status.getByRole('link', { name: 'ارجع لملخص الأنشطة' }).press('Enter');
      await expect(page).toHaveURL('/dashboard#dashboard-activity-summary');
      await expect(page.getByRole('navigation', { name: 'ملخص محلي للأنشطة المسجلة' })).toBeFocused();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
    }
  });
}

test('a bookmark leads to the separate saved-copy list without creating a copy', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/dashboard');
  await page.evaluate(() => localStorage.setItem('engineering_guide_bookmarks', JSON.stringify(['project-idea-mvp'])));
  await page.reload();
  const favorites = page.getByTestId('section-bookmarks');
  await expect(favorites.locator('a[href="/learn/project-idea-mvp"]')).toBeVisible();
  await expect(favorites).toContainText('المفضلة بتعرض روابط، مش نسخ');
  const saved = favorites.getByRole('link', { name: 'افتح قائمة الدروس المحفوظة بدون إنترنت', exact: true });
  expect((await saved.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  await saved.press('Enter');
  await expect(page).toHaveURL('/saved');
  await expect(page.getByText('لا توجد مواضيع محفوظة حالياً')).toBeVisible();
  expect(await page.evaluate(() => localStorage.getItem('engineering_guide_bookmarks'))).toBe('["project-idea-mvp"]');
});
