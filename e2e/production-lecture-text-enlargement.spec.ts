import { readFile } from 'node:fs/promises';
import { expect, test, type Page } from '@playwright/test';
import { PRODUCTION_WORKSHEETS } from '../src/lib/productionAnchors';

// Controlled root-font doubling, not an actual browser zoom or full WCAG audit.
// Check inner geometry because the shell's global clip masks horizontal overflow.
async function inspect(page: Page, size: number) {
  return page.evaluate(size => {
    document.documentElement.style.fontSize = size + 'px';
    const lecture = document.querySelector('article[class*="production_lecture__"]') as HTMLElement;
    lecture.querySelectorAll('details').forEach(el => (el as HTMLDetailsElement).open = true);
    const elements = [...lecture.querySelectorAll('*')].flatMap(el => {
      const rect = el.getBoundingClientRect(), style = getComputedStyle(el);
      if (!rect.width || !rect.height || style.visibility !== 'visible' || el.closest('[hidden],[aria-hidden=true]')) return [];
      const scrollParent = el.parentElement?.closest('pre, .overflow-x-auto');
      // An explicitly scrollable code sample may have wider contents, but
      // its own scroll surface and every other visible control must fit.
      if (scrollParent) return [];
      const label = (el.getAttribute('aria-label') || el.textContent || el.id).trim().slice(0, 90);
      const control = el.matches('a[href],button,summary,input,select,textarea') && !el.matches(':disabled,[aria-disabled=true]');
      const inputLabel = el instanceof HTMLInputElement && ['radio','checkbox'].includes(el.type) ? el.labels?.[0] : null;
      const target = inputLabel?.getBoundingClientRect() ?? rect;
      return [{label, tag: el.tagName, display: style.display, left: rect.left, right: rect.right, targetWidth: target.width, targetHeight: target.height,
        horizontalScroll: ['auto', 'scroll'].includes(style.overflowX), scroll: el.scrollWidth, client: el.clientWidth, control}];
    });
    const overflow = elements.filter(el => el.left < -.1 || el.right > innerWidth + .1 ||
      (el.client > 0 && el.scroll > el.client + 1 && !el.horizontalScroll && !['inline','contents'].includes(el.display) && !['TEXTAREA','INPUT'].includes(el.tag)));
    const controls = elements.filter(el => el.control);
    const small = controls.filter(el => (el.tag !== 'A' || ['flex','inline-flex','block','grid','inline-grid'].includes(el.display)) &&
      (el.targetWidth < 43.99 || el.targetHeight < 43.99));
    return {font: getComputedStyle(document.documentElement).fontSize, doc: document.documentElement.scrollWidth, root: lecture.scrollWidth, width: lecture.clientWidth,
      controls: controls.length, overflow, small};
  }, size);
}

for (const javaScriptEnabled of [true, false]) {
  for (const {lesson, id, artifact} of PRODUCTION_WORKSHEETS) {
    test('lecture ' + lesson + ' reflows expanded examples and worksheet at 320px (scripts ' + javaScriptEnabled + ')', async ({browser, baseURL}) => {
      const context = await browser.newContext({baseURL, javaScriptEnabled, viewport: {width: 320, height: 800}});
      try {
        const page = await context.newPage();
        await page.goto('/learn/production/' + lesson + '#' + id);
        await page.evaluate(() => document.fonts.ready);
        await inspect(page, 16);
        const worksheet = page.locator('#' + id).locator('..');
        const copy = worksheet.getByRole('button', {name: 'نسخ القالب'});
        if (javaScriptEnabled) await expect(copy).toBeEnabled();
        else await expect(copy).toBeDisabled();
        for (const width of [1280, 320]) {
          await page.setViewportSize({width, height: 800});
          for (const font of [16, 32]) {
            const result = await inspect(page, font);
            console.log({lesson, javaScriptEnabled, width, font, controls: result.controls, root: result.root, client: result.width});
            expect(result.font).toBe(font + 'px');
            expect(result.doc).toBe(width);
            expect(result.root).toBe(result.width);
            expect(result.controls).toBeGreaterThan(120);
            expect(result.overflow).toEqual([]);
            expect(result.small).toEqual([]);
          }
        }
        const source = worksheet.getByRole('textbox', {name: 'قالب Markdown'});
        const reading = worksheet.getByText('اقرأ القالب كاملًا على الصفحة', {exact: true});
        const preview = reading.locator('..');
        const pre = preview.locator('pre');
        await expect(pre).toBeVisible();
        expect(await pre.textContent()).toBe(await source.inputValue());
        expect(await pre.evaluate(el => el.scrollWidth === el.clientWidth && el.scrollHeight === el.clientHeight)).toBe(true);
        await preview.getByRole('link', {name: 'ارجع لحقل نسخ القالب', exact: true}).press('Enter');
        await expect(source).toBeFocused();
        const link = worksheet.getByRole('link', {name: 'تنزيل القالب: ' + artifact, exact: true});
        const [download] = await Promise.all([page.waitForEvent('download'), link.press('Enter')]);
        expect(download.suggestedFilename()).toBe(artifact);
        expect(await readFile(await download.path(), 'utf8')).toBe(await source.inputValue());
        await expect(link).toBeFocused();
        await worksheet.getByRole('link', {name: 'انتقل لخطوات التطبيق على مشروعك'}).press('Enter');
        await expect(page.getByRole('heading', {name: 'طبّق على مشروعك', exact: true})).toBeFocused();
        const lab = page.getByRole('region', {name: 'طبّق على مشروعك'});
        await lab.getByRole('link', {name: 'افتح قالب التطبيق: ' + artifact, exact: true}).press('Enter');
        await expect(page.locator('#' + id)).toBeFocused();
        const actual = await inspect(page, 32);
        expect(actual.overflow).toEqual([]);
        if (lesson === 15) {
          // The unwrapped teaching sample remains a scrollable code surface;
          // it is not made unreadable by hiding its overflowing lines.
          const code = page.locator('pre').filter({hasText: 'const badge = archived'}).first();
          const geometry = await code.evaluate(el => ({client: el.clientWidth, scroll: el.scrollWidth, overflow: getComputedStyle(el).overflowX}));
          expect(geometry.scroll).toBeGreaterThan(geometry.client);
          expect(geometry.overflow).toBe('auto');
          await code.evaluate(el => { el.scrollLeft = el.scrollWidth; });
          expect(await code.evaluate(el => el.scrollLeft)).toBeGreaterThan(0);
        }
      } finally { await context.close(); }
    });
  }
}

test('enlarged lecture case finder keeps keyboard result and back navigation in view', async ({page}) => {
  await page.setViewportSize({width: 320, height: 800});
  await page.goto('/learn/production/15#qa-evidence-example-index');
  const search = page.getByRole('search', {name: 'بحث أمثلة أدلة الاختبار', exact: true});
  const field = search.getByRole('searchbox');
  await expect(field).toBeVisible();
  await inspect(page, 32);
  await field.fill('#qa-proof-keyboard-path');
  const result = search.locator('a[data-production-case-result]');
  await expect(result).toHaveCount(1);
  await field.press('Enter');
  await expect(result).toBeFocused();
  let actual = await inspect(page, 32);
  expect(actual.overflow).toEqual([]);
  expect(actual.small).toEqual([]);
  await result.press('Enter');
  await expect(page.locator('#qa-proof-keyboard-path')).toBeFocused();
  await page.goBack();
  await expect(field).toHaveValue('#qa-proof-keyboard-path');
  await expect(result).toBeFocused();
  actual = await inspect(page, 32);
  expect(actual.overflow).toEqual([]);
  await result.press('Escape');
  await expect(field).toBeFocused();
});
