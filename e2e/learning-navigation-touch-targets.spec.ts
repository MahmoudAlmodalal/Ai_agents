import { expect, test } from '@playwright/test';

for (const javaScriptEnabled of [true, false]) {
  test(`learning and production navigation have full mobile touch targets (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      const main = page.getByRole('main');
      for (const route of ['/learn', '/learn/production']) {
        await page.goto(route);
        await page.evaluate(() => document.fonts.ready);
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
        expect(measured.count).toBeGreaterThan(40);
        expect(measured.tooSmall).toEqual([]);
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
        const breadcrumb = main.getByRole('navigation', { name: 'مسار التنقل' });
        const link = breadcrumb.getByRole('link');
        await expect(link).toHaveAttribute('href', route === '/learn' ? '/' : '/learn');
        expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        await link.focus();
        await expect(link).toBeFocused();
        expect(await link.evaluate(el => getComputedStyle(el).outlineStyle)).not.toBe('none');
        await expect(breadcrumb.locator('[aria-current="page"]')).toHaveText(route === '/learn' ? 'مسار التعلم' : 'مسار الإنتاج');
      }
      await main.getByRole('navigation', { name: 'مسار التنقل' }).getByRole('link').press('Enter');
      await expect(page).toHaveURL('/learn');
      for (const [label, href] of [
        ['ابدأ بالموضوع الأول', '/learn/project-idea-mvp'],
        ['خارطة اعتماديات المشروع', '/start#project-path'],
        ['ابدأ الآن بالموضوع الأول (Topic 01)', '/learn/project-idea-mvp'],
        ['استعرض كافة المواضيع الـ 58', '/#topics'],
      ]) {
        const action = main.getByRole('link', { name: label, exact: true });
        await expect(action).toHaveAttribute('href', href);
        expect((await action.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        await action.focus();
        await expect(action).toBeFocused();
      }
      // Shared breadcrumb also appears on the beginner workshop and individual lectures.
      for (const route of ['/learn/production/start', '/learn/production/14']) {
        await page.goto(route);
        const breadcrumb = main.getByRole('navigation', { name: 'مسار التنقل' });
        for (const link of await breadcrumb.getByRole('link').all()) {
          expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
          expect((await link.boundingBox())!.width).toBeGreaterThanOrEqual(44);
        }
        await breadcrumb.getByRole('link', { name: 'مسار الإنتاج', exact: true }).press('Enter');
        await expect(page).toHaveURL(route.endsWith('/14') ? '/learn/production#production-lecture-14' : '/learn/production');
      }
    } finally {
      await context.close();
    }
  });
}
