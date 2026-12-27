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

test('printing from a quick preview opens full lesson privacy options before printing', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 820 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.addInitScript(() => {
    window.print = () => sessionStorage.setItem('preview-print-test-path', location.pathname);
  });
  await page.goto('/');
  const card = page.locator('article.topic-card').filter({ has: page.locator(`h3 a[href="/learn/${slug}"]`) });
  const opener = card.getByRole('button', { name: 'معاينة سريعة', exact: true });
  await expect(opener).toBeEnabled();
  await opener.press('Enter');
  const preview = page.getByRole('dialog', { name: 'اختيار فكرة المشروع وتحديد MVP', exact: true });
  const print = preview.getByRole('link', { name: 'افتح الدرس الكامل للطباعة', exact: true });
  await expect(preview.getByRole('button', { name: 'طباعة كملف PDF', exact: true })).toHaveCount(0);
  await expect(print).toHaveAttribute('href', `/learn/${slug}#reader-print`);
  const size = (await print.boundingBox())!;
  expect(size.width).toBeGreaterThanOrEqual(44);
  expect(size.height).toBeGreaterThanOrEqual(44);
  await print.press('Enter');
  await expect(page).toHaveURL(`/learn/${slug}#reader-print`);
  const destination = page.getByRole('group', { name: 'طباعة هذا الدرس', exact: true });
  await expect(destination).toBeFocused();
  await expect(destination).toBeInViewport();
  await expect(preview).toHaveCount(0);
  expect(await page.evaluate(() => sessionStorage.getItem('preview-print-test-path'))).toBeNull();
  const blank = destination.getByRole('checkbox', { name: 'اطبع قائمة التطبيق بدون علاماتي', exact: true });
  await blank.check();
  await expect(blank).toBeChecked();
  await expect(destination).toContainText('بخانات فارغة في الطباعة');
  await destination.getByRole('button', { name: 'طباعة كملف PDF', exact: true }).press('Enter');
  expect(await page.evaluate(() => sessionStorage.getItem('preview-print-test-path'))).toBe(`/learn/${slug}`);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});
