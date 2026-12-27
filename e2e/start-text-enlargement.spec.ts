import { readFile } from 'node:fs/promises';
import { expect, test, type Page } from '@playwright/test';
import { COURSE_NEXT_ACTION_FILENAME, COURSE_NEXT_ACTION_TEXT } from '../src/data/courseNextAction';

// Controlled root text size, not browser zoom or a complete WCAG audit.
async function inspect(page: Page, font: number) {
  return page.evaluate(font => {
    document.documentElement.style.fontSize = font + 'px';
    const root = document.querySelector('main > [class*="start_page__"]') as HTMLElement;
    root.querySelectorAll('details').forEach(el => (el as HTMLDetailsElement).open = true);
    const entries = [...root.querySelectorAll('*')].flatMap(el => {
      const rect = el.getBoundingClientRect(), style = getComputedStyle(el);
      if (!rect.width || !rect.height || style.visibility !== 'visible' || el.closest('[hidden],[aria-hidden=true],.sr-only')) return [];
      // Preformatted code retains its own horizontal scroll surface. Inspect
      // its outer box, not the intentionally longer lines within it.
      if (el.parentElement?.closest('pre,.overflow-x-auto,.overflow-auto')) return [];
      const control = el.matches('a[href],button,summary,input,select,textarea') && !el.matches(':disabled,[aria-disabled=true]');
      const label = (el.getAttribute('aria-label') || el.textContent || el.id).trim().slice(0, 80);
      const target = el instanceof HTMLInputElement && ['radio','checkbox'].includes(el.type) ? el.labels?.[0]?.getBoundingClientRect() ?? rect : rect;
      return [{label, tag: el.tagName, display: style.display, left: rect.left, right: rect.right, targetWidth: target.width, targetHeight: target.height,
        client: el.clientWidth, scroll: el.scrollWidth, horizontalScroll: ['auto','scroll'].includes(style.overflowX), control}];
    });
    const controls = entries.filter(el => el.control);
    const overflow = entries.filter(el => el.left < -.1 || el.right > innerWidth + .1 ||
      (el.client > 0 && el.scroll > el.client + 1 && !el.horizontalScroll && !['inline','contents'].includes(el.display) && !['INPUT','TEXTAREA'].includes(el.tag)));
    const small = controls.filter(el => (el.tag !== 'A' || ['flex','inline-flex','block','grid','inline-grid'].includes(el.display)) && (el.targetWidth < 43.99 || el.targetHeight < 43.99));
    return {font: getComputedStyle(document.documentElement).fontSize, doc: document.documentElement.scrollWidth, root: root.scrollWidth, width: root.clientWidth, controls: controls.length, overflow, small};
  }, font);
}

async function assertFit(page: Page, width: number, font: number) {
  const result = await inspect(page, font);
  console.log({width, font, controls: result.controls, root: result.root, client: result.width});
  expect(result.font).toBe(font + 'px');
  expect(result.doc).toBe(width);
  expect(result.root).toBe(result.width);
  expect(result.controls).toBeGreaterThan(300);
  expect(result.overflow).toEqual([]);
  expect(result.small).toEqual([]);
}

for (const javaScriptEnabled of [true, false]) {
  test('start route, all 58 map cards and expanded guides fit enlarged text (scripts ' + javaScriptEnabled + ')', async ({browser, baseURL}) => {
    const context = await browser.newContext({baseURL, javaScriptEnabled, viewport: {width: 320, height: 800}});
    try {
      const page = await context.newPage();
      await page.goto('/start');
      await page.evaluate(() => document.fonts.ready);
      await inspect(page, 16);
      const tabs = page.getByRole('tablist', {name: 'خطوات تحويل الفكرة إلى مشروع'});
      const first = tabs.getByRole('tab').first();
      if (javaScriptEnabled) await expect(first).toBeEnabled();
      else await expect(first).toBeDisabled();
      for (const width of [1280, 320]) {
        await page.setViewportSize({width, height: 800});
        for (const font of [16, 32]) {
          await assertFit(page, width, font);
          await expect(page.locator('.project-map-lesson-card')).toHaveCount(58);
        }
      }
      const route = page.locator('#shortcut-start-idea-route');
      await route.press('Enter');
      await expect(page.locator('#start-idea-route')).toBeFocused();
      const card = page.locator('#start-idea-route').locator('..');
      await expect(card.getByRole('link', {name: 'ابدأ بالموضوع الأول'})).toHaveAttribute('href', '/learn/project-idea-mvp');
      await card.getByRole('link', {name: 'ارجع لنفس المسار بقائمة البداية'}).press('Enter');
      await expect(route).toBeFocused();

      const downloadLink = page.getByRole('link', {name: 'نزّل بطاقة خطوتك الجاية'});
      const [download] = await Promise.all([page.waitForEvent('download'), downloadLink.press('Enter')]);
      expect(download.suggestedFilename()).toBe(COURSE_NEXT_ACTION_FILENAME);
      expect(await readFile(await download.path(), 'utf8')).toBe(COURSE_NEXT_ACTION_TEXT);
      const preview = page.getByLabel('نص بطاقة الخطوة الجاية الفارغة');
      await expect(preview).toHaveText(COURSE_NEXT_ACTION_TEXT);
      await expect(downloadLink).toBeFocused();
      await assertFit(page, 320, 32);

      if (javaScriptEnabled) {
        // Exercise the live panels rather than measuring only the SSR state.
        await first.press('ArrowDown');
        const second = tabs.getByRole('tab').nth(1);
        await expect(second).toBeFocused();
        await second.press('Enter');
        await expect(second).toHaveAttribute('aria-selected', 'true');
        await assertFit(page, 320, 32);
        await second.press('ArrowDown');
        const third = tabs.getByRole('tab').nth(2);
        await expect(third).toBeFocused();
        await third.press('Enter');
        await expect(third).toHaveAttribute('aria-selected', 'true');
        await assertFit(page, 320, 32);
        const code = page.getByLabel('كود تبديل حالة المهام');
        expect(await code.evaluate(el => el.scrollWidth > el.clientWidth && getComputedStyle(el).overflowX === 'auto')).toBe(true);
        await code.evaluate(el => { el.scrollLeft = el.scrollWidth; });
        expect(await code.evaluate(el => el.scrollLeft)).toBeGreaterThan(0);

        const index = page.getByRole('navigation', {name: 'فهرس مجموعات خارطة المشروع'});
        const query = index.getByRole('searchbox');
        await query.fill('docs/database.dbml');
        const result = index.locator('a[data-project-output-match]');
        await expect(result).toHaveCount(1);
        await query.press('Enter');
        await expect(result).toBeFocused();
        await assertFit(page, 320, 32);
        const target = page.locator((await result.getAttribute('href'))!);
        await result.press('Enter');
        await expect(target).toBeFocused();
        await expect(page.locator('.project-map-lesson-card')).toHaveCount(58);
        await query.fill('docs/database.dbml');
        await query.press('Enter');
        await result.press('Escape');
        await expect(query).toBeFocused();
        await query.press('Escape');
        await expect(query).toHaveValue('');
      }
    } finally { await context.close(); }
  });
}
