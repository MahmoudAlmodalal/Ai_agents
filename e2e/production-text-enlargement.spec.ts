import { expect, test, type Page } from '@playwright/test';

// Controlled root font size, not browser zoom or a full WCAG audit.
// Document scrollWidth alone misses content clipped by the global shell.
async function inspect(page: Page, font: number) {
  return page.evaluate(font => {
    document.documentElement.style.fontSize = font + 'px';
    const main = document.querySelector('main')!;
    const overview = main.querySelector('[class*="production_overview__"]') as HTMLElement;
    overview.querySelectorAll('details').forEach(el => (el as HTMLDetailsElement).open = true);
    const elements = [...overview.querySelectorAll('*')].flatMap(el => {
      const rect = el.getBoundingClientRect(), style = getComputedStyle(el);
      if (!rect.width || !rect.height || style.visibility !== 'visible' || el.closest('[hidden],[aria-hidden=true]')) return [];
      const label = (el.getAttribute('aria-label') || el.textContent || el.id).trim().slice(0, 90);
      return [{ label, tag: el.tagName, display: style.display, left: rect.left, right: rect.right, width: rect.width, height: rect.height, scroll: el.scrollWidth, client: el.clientWidth,
        control: el.matches('a[href],button,summary,input,select,textarea') && !el.matches(':disabled,[aria-disabled=true]') }];
    });
    const controls = elements.filter(el => el.control);
    // No horizontally scrolling containers are required in this overview.
    const overflow = elements.filter(el => el.left < -.1 || el.right > innerWidth + .1 ||
      (el.client > 0 && el.scroll > el.client + 1 && !['inline','contents'].includes(el.display) && !['TEXTAREA','INPUT'].includes(el.tag)));
    const small = controls.filter(el => (el.tag !== 'A' || ['flex','inline-flex','block','grid','inline-grid'].includes(el.display)) && (el.width < 43.99 || el.height < 43.99));
    return {font: getComputedStyle(document.documentElement).fontSize, doc: document.documentElement.scrollWidth, root: overview.scrollWidth, width: overview.clientWidth, controls: controls.length, overflow, small};
  }, font);
}

for (const javaScriptEnabled of [true, false]) {
  test('production overview, map and expanded evidence fit enlarged text (scripts ' + javaScriptEnabled + ')', async ({browser, baseURL}) => {
    const context = await browser.newContext({baseURL, javaScriptEnabled, viewport: {width: 320, height: 800}});
    try {
      const page = await context.newPage();
      await page.goto('/learn/production');
      await page.evaluate(() => document.fonts.ready);
      await inspect(page, 16);
      const copy = page.getByRole('button', {name: 'نسخ القالب'});
      if (javaScriptEnabled) await expect(copy).toBeEnabled();
      else await expect(copy).toBeDisabled();
      for (const width of [320, 1280]) {
        await page.setViewportSize({width, height: 800});
        for (const font of [16, 32]) {
          const result = await inspect(page, font);
          console.log({javaScriptEnabled, width, font, controls: result.controls, root: result.root, client: result.width});
          expect(result.font).toBe(font + 'px');
          expect(result.doc).toBe(width);
          expect(result.root).toBe(result.width);
          expect(result.controls).toBeGreaterThan(100);
          expect(result.overflow).toEqual([]);
          expect(result.small).toEqual([]);
        }
      }
      await page.setViewportSize({width: 320, height: 800});
      await inspect(page, 32);
      const claim = page.getByRole('region', {name: 'شو الجملة اللي بيدعمها الدليل فعلًا؟'});
      const link = claim.getByRole('link', {name: 'اكتب حدود دليلك في القالب الفارغ'});
      await expect(link).toHaveAttribute('href', '#portfolio-blank-template');
      await link.press('Enter');
      await expect(page.locator('#portfolio-blank-template')).toBeFocused();
      await expect(page).toHaveURL('/learn/production#portfolio-blank-template');
      const returnLink = claim.getByRole('link', {name: 'ارجع لاختصار حدود الدليل'});
      await returnLink.press('Enter');
      await expect(page.locator('#portfolio-shortcut-claim-scope')).toBeFocused();
      await page.keyboard.press('Enter');
      await expect(page.locator('#portfolio-claim-scope')).toBeFocused();
      const map = page.getByRole('navigation', {name: 'خريطة الرحلة'});
      const step = map.getByRole('link', {name: /انشر وشغّل/});
      await step.press('Enter');
      await expect(page.locator('#production-lecture-17')).toBeFocused();
      const back = page.locator('#production-lecture-17').locator('..').getByRole('link', {name: 'ارجع لنفس المرحلة بخريطة الرحلة'});
      await back.press('Enter');
      await expect(step).toBeFocused();
      const end = await inspect(page, 32);
      expect(end.overflow).toEqual([]);
    } finally { await context.close(); }
  });
}
