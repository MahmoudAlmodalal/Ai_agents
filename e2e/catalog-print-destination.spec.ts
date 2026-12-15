import { expect, test } from '@playwright/test';

const slug = 'project-idea-mvp';

for (const javaScriptEnabled of [true, false]) {
  test(`catalog print opens the exact complete lesson first (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 820 } });
    try {
      const page = await context.newPage();
      await page.addInitScript(() => {
        window.print = () => sessionStorage.setItem('catalog-print-test-path', location.pathname);
      });
      await page.goto('/');
      const catalogCard = page.locator('article.topic-card').filter({ has: page.locator(`h3 a[href="/learn/${slug}"]`) });
      const printLink = catalogCard.getByRole('link', { name: /افتح الموضوع .* للطباعة/ });
      await expect(printLink).toHaveAttribute('href', `/learn/${slug}#reader-print`);
      const box = (await printLink.boundingBox())!;
      expect(box.width).toBeGreaterThanOrEqual(44);
      expect(box.height).toBeGreaterThanOrEqual(44);
      await printLink.press('Enter');
      await expect(page).toHaveURL(`/learn/${slug}#reader-print`);
      await expect(page.getByRole('heading', { level: 1 })).toContainText('اختيار فكرة المشروع');
      const destination = page.getByRole('group', { name: 'طباعة هذا الدرس', exact: true });
      await expect(destination).toBeFocused();
      await expect(destination).toBeInViewport();
      await expect(page.getByRole('region', { name: 'الشرح الكامل' })).toContainText('PROJECT_CONTEXT.md');
      expect(await page.evaluate(() => sessionStorage.getItem('catalog-print-test-path'))).toBeNull();
      const button = destination.getByRole('button', { name: 'طباعة كملف PDF' });
      if (javaScriptEnabled) {
        await expect(button).toBeEnabled();
        await page.keyboard.press('Tab');
        await expect(button).toBeFocused();
        await button.press('Enter');
        expect(await page.evaluate(() => sessionStorage.getItem('catalog-print-test-path'))).toBe(`/learn/${slug}`);
      } else {
        await expect(button).toHaveCount(0);
        await expect(destination).toContainText('خيار الطباعة من قائمة المتصفح');
      }
      await page.emulateMedia({ media: 'print' });
      await expect(destination).toBeHidden();
      await expect(page.getByRole('region', { name: 'الشرح الكامل' })).toBeVisible();
    } finally {
      await context.close();
    }
  });
}
