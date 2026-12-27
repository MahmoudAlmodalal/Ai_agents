import { expect, test } from '@playwright/test';

const sections = [
  ['من وين أبدأ؟', 'about-starting-point', 'البداية'],
  ['أي فهرس أفتح؟', 'about-course-scope', 'الفهارس'],
  ['شو رح أبني؟', 'about-example-title', 'مثال المشروع'],
  ['هل المنتج بحاجة لذكاء اصطناعي؟', 'about-no-model', 'الذكاء الاصطناعي'],
] as const;

for (const javaScriptEnabled of [true, false]) {
  test.describe(`About section shortcuts (scripts ${javaScriptEnabled})`, () => {
    test.use({ javaScriptEnabled, viewport: { width: 320, height: 800 } });
    test('moves keyboard focus to all four headings and back without hiding the content in print', async ({ page }) => {
      await page.goto('/about');
      const index = page.getByRole('navigation', { name: 'بهالصفحة', exact: true });
      const indexHeading = index.getByRole('heading');
      await expect(index.getByRole('link')).toHaveCount(4);
      for (const [label, id, returnLabel] of sections) {
        const link = index.getByRole('link', { name: label, exact: true });
        expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        await link.press('Enter');
        await expect(page).toHaveURL(`/about#${id}`);
        const heading = page.locator(`#${id}`);
        await expect(heading).toBeFocused();
        await expect(heading).toBeInViewport();
        expect(await heading.evaluate(node => node.getBoundingClientRect().top)).toBeGreaterThanOrEqual(
          await page.locator('.site-header-main').evaluate(node => node.getBoundingClientRect().bottom),
        );
        const back = page.getByRole('link', { name: `ارجع لفهرس الصفحة من قسم ${returnLabel}`, exact: true });
        expect((await back.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        await back.press('Enter');
        await expect(page).toHaveURL('/about#about-overview-index');
        await expect(indexHeading).toBeFocused();
        await page.keyboard.press('Tab');
        await expect(index.getByRole('link').first()).toBeFocused();
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
      await page.emulateMedia({ media: 'print' });
      await expect(index).toBeHidden();
      for (const [, id, returnLabel] of sections) {
        await expect(page.locator(`#${id}`)).toBeVisible();
        await expect(page.getByRole('link', { name: `ارجع لفهرس الصفحة من قسم ${returnLabel}`, exact: true })).toBeHidden();
      }
    });
  });
}
