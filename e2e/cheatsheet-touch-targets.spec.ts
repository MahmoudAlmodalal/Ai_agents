import { expect, test } from '@playwright/test';
import { getAllTopics } from '../src/lib/topicRegistry';
import { getPromptLibraryRecord } from '../src/lib/promptLibrary';

for (const javaScriptEnabled of [true, false]) {
  test(`cheatsheet touch targets and exact prompt routes remain usable (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto('/cheatsheet');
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
      const first = await measure();
      console.log('Initial cheatsheet targets', first);
      expect(first.count).toBeGreaterThan(100);
      expect(first.tooSmall).toEqual([]);
      const home = main.getByRole('link', { name: 'العودة إلى مسار المشروع', exact: true });
      await expect(home).toHaveAttribute('href', '/start#project-path');
      await home.focus();
      await expect(home).toBeFocused();
      const cards = main.locator('details[data-cheatsheet-topic]');
      await expect(cards).toHaveCount(58);
      // Expand one by the native keyboard action before expanding the rest for the geometry audit.
      const firstSummary = cards.first().locator('summary');
      await firstSummary.press('Enter');
      await expect(firstSummary).toBeFocused();
      await expect(cards.first()).toHaveAttribute('open', '');
      await main.locator('details').evaluateAll(details => details.forEach(el => (el as HTMLDetailsElement).open = true));
      const readback = await cards.evaluateAll(elements => elements.map(card => ({
        slug: (card as HTMLElement).dataset.cheatsheetTopic,
        prompts: Array.from(card.querySelectorAll<HTMLAnchorElement>('a[data-cheatsheet-reference][href^="/prompts/"]')).map(link => link.getAttribute('href')),
        back: card.querySelector('[data-cheatsheet-return-to-finder]')?.getAttribute('aria-label'),
        backHref: card.querySelector('[data-cheatsheet-return-to-finder]')?.getAttribute('href'),
        original: card.querySelector('pre')?.textContent ?? null,
      })));
      const expected = getAllTopics().map(topic => {
        const prompts = (topic.promptRefs ?? []).flatMap(slug => {
          const record = getPromptLibraryRecord(slug);
          return record ? [record] : [];
        });
        return {
          slug: topic.slug, prompts: prompts.map(prompt => '/prompts/' + prompt.slug),
          back: 'ارجع لفهرس مخرجات الدروس من: ' + topic.title,
          backHref: '#cheatsheet-topics',
          original: prompts[0]?.body ?? null,
        };
      });
      expect(readback).toEqual(expected);
      const expanded = await measure();
      console.log('Expanded cheatsheet targets', expanded);
      expect(expanded.tooSmall).toEqual([]);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
    }
  });
}
