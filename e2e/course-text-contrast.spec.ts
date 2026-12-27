import { expect, test, type Page } from '@playwright/test';

import { assertReadable } from './contrastMeasurement';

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
