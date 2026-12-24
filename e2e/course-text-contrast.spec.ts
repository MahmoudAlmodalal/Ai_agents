import { expect, test, type Locator, type Page } from '@playwright/test';

type Reading = { text: string; ratio: number; foreground: number[]; background: number[] };

// Measure the declared foreground against the actual composited CSS fills in
// Chromium, including color-mix/alpha chips. This is a targeted text check,
// not a pixel-based audit of diagrams, images, gradients or the whole site.
async function measureText(target: Locator): Promise<Reading[]> {
  return target.evaluateAll(elements => {
    const context = document.createElement('canvas').getContext('2d', { willReadFrequently: true })!;
    const rgba = (value: string) => {
      context.clearRect(0, 0, 1, 1);
      context.fillStyle = value;
      context.fillRect(0, 0, 1, 1);
      return Array.from(context.getImageData(0, 0, 1, 1).data);
    };
    function composite(top: number[], bottom: number[]) {
      const alpha = top[3] / 255;
      return [...top.slice(0, 3).map((channel, index) => alpha * channel + (1 - alpha) * bottom[index]), 255];
    }
    function luminance(color: number[]) {
      return color.slice(0, 3).map(channel => channel / 255)
        .map(value => value <= .04045 ? value / 12.92 : ((value + .055) / 1.055) ** 2.4)
        .reduce((sum, value, index) => sum + value * [.2126, .7152, .0722][index], 0);
    }
    return elements.filter(element => element.getClientRects().length && element.textContent?.trim()).map(element => {
      const layers: number[][] = [];
      for (let ancestor: Element | null = element; ancestor; ancestor = ancestor.parentElement) {
        const style = getComputedStyle(ancestor);
        if (style.backgroundImage !== 'none' || Number(style.opacity) !== 1) {
          throw new Error('Unsupported image/opacity on measured surface: ' + ancestor.tagName);
        }
        const fill = rgba(style.backgroundColor);
        layers.unshift(fill);
        if (fill[3] === 255) break;
      }
      const background = layers.reduce((bottom, top) => composite(top, bottom), [255, 255, 255, 255]);
      const foreground = composite(rgba(getComputedStyle(element).color), background);
      const fg = luminance(foreground);
      const bg = luminance(background);
      return { text: element.textContent!.trim().slice(0, 120), ratio: (Math.max(fg, bg) + .05) / (Math.min(fg, bg) + .05), foreground, background };
    });
  });
}

async function assertReadable(target: Locator, label: string) {
  await expect(target.first(), label).toBeVisible();
  let readings: Reading[] = [];
  await expect.poll(async () => {
    readings = await measureText(target);
    return readings.length ? readings.filter(item => item.ratio < 4.5) : ['no visible text'];
  }, { message: label + ' small text contrast (unrounded ratio >= 4.5)' }).toEqual([]);
  console.log(label + ': min ' + Math.min(...readings.map(item => item.ratio)).toFixed(2) + ' across ' + readings.length + ' text items');
}

async function settledTheme(page: Page, theme: string) {
  await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
}

for (const theme of ['light', 'dark'] as const) {
  test(`small course text is legible on real surfaces at 320px (${theme})`, async ({ page }, testInfo) => {
    await page.setViewportSize({ width: 320, height: 850 });
    await page.emulateMedia({ colorScheme: theme, reducedMotion: 'reduce' });
    await page.addInitScript(value => localStorage.setItem('theme', value), theme);
    await page.goto('/');
    await settledTheme(page, theme);
    const categories = page.getByRole('group', { name: 'تصفية حسب قسم الموضوع' });
    const chips = categories.locator('button:not([aria-label="المفضلة"])');
    const favorites = categories.getByRole('button', { name: 'المفضلة', exact: true });
    const headerFavorites = page.getByRole('button', { name: 'عرض المفضلة', exact: true });
    await assertReadable(headerFavorites.locator(':scope > span[aria-hidden="true"]'), 'header favorites count');
    await assertReadable(chips.locator('span:not(.sr-only)'), 'category labels and counts');
    await assertReadable(favorites.locator(':scope > span:not(.sr-only)'), 'inactive favorites label and count');
    const category = chips.nth(1);
    await category.press('Enter');
    await expect(category).toHaveAttribute('aria-pressed', 'true');
    await expect(category).toBeFocused();
    await assertReadable(category.locator('span'), 'selected category label and count');
    await favorites.press('Enter');
    await expect(favorites).toHaveAttribute('aria-pressed', 'true');
    await expect(favorites).toBeFocused();
    await assertReadable(favorites.locator(':scope > span:not(.sr-only)'), 'selected favorites label and count');
    await expect(headerFavorites).toHaveAttribute('aria-pressed', 'true');
    await assertReadable(headerFavorites.locator(':scope > span[aria-hidden="true"]'), 'selected header favorites count');
    await categories.screenshot({ path: testInfo.outputPath('selected-favorites.png') });
    await favorites.press('Enter');
    await expect(favorites).toHaveAttribute('aria-pressed', 'false');
    await assertReadable(page.locator('footer [class*="text-faint"], footer [class*="text-faint"] kbd'), 'preview escape hint and key');

    await page.goto('/learn/project-idea-mvp');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await expect.poll(() => page.evaluate(() => localStorage.getItem('engineering_guide_recently_viewed'))).toContain('project-idea-mvp');
    await page.goto('/dashboard');
    await settledTheme(page, theme);
    await expect(page.getByText('زيارة محفوظة', { exact: true }).first()).toBeVisible();
    await assertReadable(page.locator('[class*="text-faint"]').filter({ hasText: /زيارة محفوظة/ }), 'dashboard recent visit label');
    await assertReadable(page.locator('[class*="text-faint"]').filter({ hasText: /طبيعة الشارة/ }), 'dashboard badge limitations');
    await page.goto('/learn/stitch-to-frontend');
    await settledTheme(page, theme);
    await assertReadable(page.locator('[class*="text-faint"]').filter({ hasText: /[0-9—]/ }), 'session topic and prompt numbers');
    const first = page.locator('a [class*="text-faint"]').first();
    await first.locator('..').hover();
    await assertReadable(first, 'hovered session number');
    await page.goto('/learn/diagram-lab');
    await settledTheme(page, theme);
    await assertReadable(page.locator('[class*="text-faint"]').filter({ hasText: /مصدر|معاينة/ }), 'diagram source availability labels');
  });
}

for (const theme of ['light', 'dark'] as const) {
  test(`the desktop preview Esc key remains readable (${theme})`, async ({ page }) => {
    await page.setViewportSize({ width: 1024, height: 850 });
    await page.emulateMedia({ colorScheme: theme, reducedMotion: 'reduce' });
    await page.addInitScript(value => localStorage.setItem('theme', value), theme);
    await page.goto('/');
    await settledTheme(page, theme);
    const opener = page.locator('.home-hero-actions').getByRole('button', { name: 'معاينة سريعة' });
    await opener.press('Enter');
    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();
    const close = dialog.getByRole('button', { name: 'إغلاق', exact: true });
    await assertReadable(close.locator('kbd'), 'modal Escape hint');
    await close.focus();
    await expect(close).toBeFocused();
    await close.press('Escape');
    await expect(dialog).toBeHidden();
    await expect(opener).toBeFocused();
  });
}
