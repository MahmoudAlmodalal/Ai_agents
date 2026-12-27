import { expect, test } from '@playwright/test';
import { AUTHORED_PROJECT_DRAFTS } from '../src/data/projectStarterDrafts';
import { REFERENCE_TEMPLATES } from '../src/data/reference-templates';

for (const javaScriptEnabled of [true, false]) {
  test(`template card and draft actions have full mobile touch targets (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto('/templates');
      if (javaScriptEnabled) await expect(page.getByRole('searchbox')).toBeVisible();
      await page.evaluate(() => document.fonts.ready);
      const main = page.getByRole('main');
      const measure = async () => main.locator('button, a[href], summary, select, [role=button]').evaluateAll(elements => {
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
      const initial = await measure();
      console.log('Initial template controls', initial);
      expect(initial.count).toBeGreaterThan(100);
      expect(initial.tooSmall).toEqual([]);
      for (const template of REFERENCE_TEMPLATES) {
        const card = main.locator('#reference-' + template.id);
        await expect(card).toContainText('غير متاح للتنزيل');
        await expect(card.locator('a[download]')).toHaveCount(0);
        const back = card.getByRole('link', { name: 'ارجع لفهرس القوالب من: ' + template.name, exact: true });
        const namedBack = card.getByRole('link', { name: 'ارجع لنفس المرجع بقائمة الأسماء: ' + template.name, exact: true });
        await expect(back).toHaveAttribute('href', '#reference-template-finder-title');
        await expect(namedBack).toHaveAttribute('href', '#reference-name-index-' + template.id);
        for (const link of [back, namedBack]) {
          const size = (await link.boundingBox())!;
          expect(size.height).toBeGreaterThanOrEqual(44);
          expect(size.width).toBeGreaterThanOrEqual(44);
          await link.focus();
          await expect(link).toBeFocused();
        }
      }
      let downloads = 0;
      page.on('download', () => downloads++);
      for (const draft of AUTHORED_PROJECT_DRAFTS) {
        const summary = main.locator('#' + draft.id);
        const panel = summary.locator('..');
        if (await panel.getAttribute('open') === null) await summary.press('Enter');
        const lesson = panel.getByRole('link', { name: 'افتح درس ' + draft.title + ' ←', exact: true });
        await expect(lesson).toHaveAttribute('href', '/learn/' + draft.topic);
        expect((await lesson.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        const file = panel.getByRole('link', { name: 'تنزيل المسودة: ' + draft.path.split('/').at(-1), exact: true });
        await expect(file).toHaveAttribute('href', 'data:text/plain;charset=utf-8,' + encodeURIComponent(draft.markdown));
        expect(await panel.locator('pre').textContent()).toBe(draft.markdown);
      }
      const expanded = await measure();
      console.log('Expanded template controls', expanded);
      expect(expanded.tooSmall).toEqual([]);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
      expect(downloads).toBe(0);
    } finally {
      await context.close();
    }
  });
}
