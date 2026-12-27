import { expect, test } from '@playwright/test';

for (const javaScriptEnabled of [true, false]) {
  test(`remaining public overview navigation and archive help fit a phone (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      const main = page.getByRole('main');
      for (const route of ['/models', '/diagrams', '/saved', '/dashboard']) {
        await page.goto(route);
        if (javaScriptEnabled && route === '/saved') await expect(main.getByRole('heading', { name: 'لا توجد مواضيع محفوظة حالياً' })).toBeVisible();
        if (javaScriptEnabled && route === '/dashboard') await expect(main.getByTestId('empty-dashboard-notice')).toBeVisible();
        await page.evaluate(() => document.fonts.ready);
        if (route === '/dashboard') {
          const disclosure = main.getByText('شو جوّا حزمة التعلّم؟', { exact: true });
          expect((await disclosure.boundingBox())!.height).toBeGreaterThanOrEqual(44);
          await disclosure.press('Enter');
          await expect(disclosure).toBeFocused();
          await expect(disclosure.locator('..')).toContainText('بدون سجلاتك أو تخصيصاتك');
          await expect(disclosure.locator('..')).toContainText('README.md');
          await expect(disclosure.locator('..')).toContainText('ليست نسخة تستوردها');
        }
        await main.locator('details').evaluateAll(details => details.forEach(el => (el as HTMLDetailsElement).open = true));
        const measured = await main.locator('button, a[href], summary, select, [role=button]').evaluateAll(elements => {
          const visible = elements.flatMap(el => {
            const node = el as HTMLElement;
            const style = getComputedStyle(node);
            const rect = node.getBoundingClientRect();
            if (node.matches(':disabled,[aria-disabled=true]') || node.closest('[aria-hidden=true]') || style.visibility !== 'visible' || !rect.width || !rect.height) return [];
            if (node.tagName === 'A' && !['flex', 'inline-flex', 'block', 'grid', 'inline-grid'].includes(style.display)) return [];
            return [{ name: node.getAttribute('aria-label') || node.textContent?.trim(), width: rect.width, height: rect.height }];
          });
          return { count: visible.length, tooSmall: visible.filter(item => item.width < 43.99 || item.height < 43.99) };
        });
        console.log(route, measured);
        expect(measured.count).toBeGreaterThan(5);
        expect(measured.tooSmall).toEqual([]);
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
        if (route !== '/dashboard') {
          const home = main.getByRole('link', { name: route === '/saved' ? 'الرئيسية' : '→ الرئيسية', exact: true });
          await expect(home).toHaveAttribute('href', '/');
          await home.focus();
          await expect(home).toBeFocused();
          expect(await home.evaluate(el => getComputedStyle(el).outlineStyle)).not.toBe('none');
          if (route === '/saved') await expect(main.getByRole('navigation', { name: 'مسار الصفحة' }).locator('[aria-current="page"]')).toHaveText('المحتوى المحفوظ بدون إنترنت');
          await home.press('Enter');
          await expect(page).toHaveURL('/');
        }
      }
    } finally {
      await context.close();
    }
  });
}
