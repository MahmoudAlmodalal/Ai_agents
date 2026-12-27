import { test, expect } from '@playwright/test';
import { AGENTS } from '../src/data/agents';
import { COURSE_TOOL_GUIDE } from '../src/data/course-tool-guide';

for (const javaScriptEnabled of [true, false]) {
  test(`tool directory sources preserve their destinations and touch targets (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto('/tools');
      if (javaScriptEnabled) {
        await expect(page.getByRole('searchbox')).toBeVisible();
      }
      await page.evaluate(() => document.fonts.ready);
      const main = page.getByRole('main');
      await expect(main.getByRole('link', { name: '→ الرئيسية', exact: true })).toHaveAttribute('href', '/');
      const sources = COURSE_TOOL_GUIDE.map(tool => ({ name: 'المصدر الرسمي: ' + tool.name, url: tool.source }));
      const agentSources = AGENTS.filter(agent => !agent.setupNotice).map(agent => ({ name: 'الموقع الرسمي: ' + agent.nameEn, url: agent.officialUrl }));
      for (const source of [...sources, ...agentSources]) {
        const link = main.getByRole('link', { name: source.name, exact: true });
        await expect(link).toHaveCount(1);
        await expect(link).toHaveAttribute('href', source.url);
        await expect(link).toHaveAttribute('target', '_blank');
        await expect(link).toHaveAttribute('rel', 'noreferrer');
        const size = (await link.boundingBox())!;
        expect(size.width, source.name).toBeGreaterThanOrEqual(44);
        expect(size.height, source.name).toBeGreaterThanOrEqual(44);
        await link.focus();
        await expect(link).toBeFocused();
        const outline = await link.evaluate(el => getComputedStyle(el).outlineStyle);
        expect(outline, source.name).not.toBe('none');
      }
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
      console.log('Tool directory controls', measured);
      expect(measured.count).toBeGreaterThan(100);
      expect(measured.tooSmall).toEqual([]);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
      const index = main.locator('#course-tool-card-index');
      if (await index.locator('..').getAttribute('open') === null) await index.press('Enter');
      const git = main.getByRole('navigation', { name: 'روابط بطاقات الأدوات المعروضة' }).getByRole('link', { name: 'Git', exact: true });
      const gitSize = (await git.boundingBox())!;
      expect(gitSize.width).toBeGreaterThanOrEqual(44);
      expect(gitSize.height).toBeGreaterThanOrEqual(44);
      await git.press('Enter');
      await expect(page).toHaveURL('/tools#course-tool-card-git');
      await expect(page.locator('#course-tool-card-git')).toBeFocused();
    } finally {
      await context.close();
    }
  });
}
