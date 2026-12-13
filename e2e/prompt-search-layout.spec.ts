import { expect, test } from '@playwright/test';

for (const width of [320, 1280]) {
  test(`the RTL prompt search icon does not cover text at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto('/prompts');
    const input = page.getByRole('searchbox', { name: 'ابحث في البرومبتات' });
    await expect(input).toBeVisible();
    await expect(input).toHaveAccessibleDescription(/الخطوة ٢٦/);
    const spacing = await input.evaluate(element => {
      const icon = element.closest('label')?.querySelector('svg');
      if (!icon) throw new Error('Search icon missing');
      const field = element.getBoundingClientRect();
      const glyph = icon.getBoundingClientRect();
      const css = getComputedStyle(element);
      return {
        direction: css.direction,
        clearance: parseFloat(css.paddingInlineStart) - (field.right - glyph.left),
        centerOffset: Math.abs((field.top + field.height / 2) - (glyph.top + glyph.height / 2)),
      };
    });
    expect(spacing.direction).toBe('rtl');
    expect(spacing.clearance).toBeGreaterThanOrEqual(4);
    expect(spacing.centerOffset).toBeLessThanOrEqual(2);
    await input.fill('٢٦');
    await expect(input).toBeFocused();
    await expect(input).toHaveValue('٢٦');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
  });
}
