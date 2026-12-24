import { expect, test } from '@playwright/test';

const route = '/learn/tailwind-css-responsive';
const title = 'تمرين: غيّرت ترتيب العرض، هل تغيّر ترتيب Tab؟';

for (const javaScriptEnabled of [true, false]) {
  for (const width of [320, 1024]) {
    test(`CSS visual order and keyboard focus are different in the reversed RTL row (scripts ${javaScriptEnabled}, ${width}px)`, async ({ browser, baseURL }) => {
      const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width, height: 800 } });
      try {
        const page = await context.newPage();
        await page.goto(route + '#tailwind-focus-order-proof');
        const exercise = page.getByRole('region', { name: title });
        const answer = exercise.locator('details');
        const source = await exercise.locator('pre code').textContent();
        expect(source).toContain('<!doctype html>');
        expect(source).toContain('flex-direction: row-reverse');
        await expect(exercise).toContainText('focus_order_lab.html');
        await expect(exercise).toContainText('مش لاختبار بناء Tailwind');
        if (javaScriptEnabled) {
          await context.grantPermissions(['clipboard-read', 'clipboard-write']);
          await exercise.getByRole('button', { name: 'نسخ مختبر ترتيب العرض والتركيز' }).press('Enter');
          await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe(source);
        }
        await expect(answer).not.toHaveAttribute('open', '');
        for (const [mode, firstAtRight] of [['معكوس', false], ['متوافق', true]] as const) {
          const nav = exercise.getByRole('navigation', { name: 'تدريب ترتيب ' + mode });
          const first = nav.getByRole('link', { name: '١ اقرأ الطلب' });
          const second = nav.getByRole('link', { name: '٢ اقرأ القرار' });
          await expect(nav.getByRole('link').first()).toHaveAccessibleName('١ اقرأ الطلب');
          await expect(nav.getByRole('link').last()).toHaveAccessibleName('٢ اقرأ القرار');
          const one = (await first.boundingBox())!;
          const two = (await second.boundingBox())!;
          const container = (await nav.boundingBox())!;
          expect(one.x > two.x).toBe(firstAtRight);
          for (const box of [one, two]) {
            expect(box.width).toBeGreaterThanOrEqual(44);
            expect(box.height).toBeGreaterThanOrEqual(44);
            expect(box.x).toBeGreaterThanOrEqual(container.x - 1);
            expect(box.x + box.width).toBeLessThanOrEqual(container.x + container.width + 1);
          }
          await first.focus();
          await page.keyboard.press('Tab');
          await expect(second).toBeFocused();
          await page.keyboard.press('Shift+Tab');
          await expect(first).toBeFocused();
          await page.keyboard.press('Enter');
          await expect(page).toHaveURL(route + '#tailwind-order-read-request');
          await expect(page.locator('#tailwind-order-read-request')).toBeFocused();
          await second.press('Enter');
          await expect(page).toHaveURL(route + '#tailwind-order-read-decision');
          await expect(page.locator('#tailwind-order-read-decision')).toBeFocused();
        }
        await answer.locator('summary').press('Enter');
        await expect(answer.locator('summary')).toBeFocused();
        await expect(answer).toContainText('يبدأ بالرابط ١ ثم ينتقل إلى ٢ حسب ترتيب المصدر');
        await expect(answer).toContainText('لا يحتاج أرقام tabindex موجبة');
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
      } finally {
        await context.close();
      }
    });
  }
}
