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

test('numbered view controls are touch-sized and keep the selected view through reference-only results', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/prompts');
  const view = page.getByRole('group', { name: 'طريقة العرض' });
  const grid = view.getByRole('button', { name: 'شبكة', exact: true });
  const list = view.getByRole('button', { name: 'قائمة مرقّمة', exact: true });
  const source = page.getByRole('combobox', { name: 'صفِّ حسب نوع المصدر' });
  const search = page.getByRole('searchbox', { name: 'ابحث في البرومبتات' });
  const filters = page.getByRole('region', { name: 'البحث والتصفية' }).getByRole('combobox');
  await expect(filters).toHaveCount(4);
  for (const button of [grid, list, ...await filters.all()]) {
    const box = (await button.boundingBox())!;
    expect(box.height).toBeGreaterThanOrEqual(44);
    expect(box.width).toBeGreaterThanOrEqual(44);
  }
  await source.selectOption('catalog');
  await search.fill('برومبت ٢٢');
  const result = page.locator('#catalog-card-prompt-22-stitch-mcp-connection-verification');
  await expect(result).toBeVisible();
  await grid.press('Enter');
  await expect(grid).toBeFocused();
  await expect(grid).toHaveAttribute('aria-pressed', 'true');
  await expect(view).toHaveAccessibleDescription(/الخطوات المرقّمة فقط.*البحث والفلاتر ما بيتغيّروا/);
  await expect(result).toBeVisible();
  await expect(search).toHaveValue('برومبت ٢٢');
  await expect(source).toHaveValue('catalog');

  await search.fill('cheatsheet-a-prepare-and-execute');
  await source.selectOption('cheatsheet-core');
  await expect(page.locator('#catalog-card-cheatsheet-a-prepare-and-execute')).toBeVisible();
  await expect(view).toHaveAccessibleDescription(/ما في خطوات مرقّمة بالنتائج الحالية/);
  await expect(list).toHaveAttribute('aria-disabled', 'true');
  await list.focus();
  await page.keyboard.press('Enter');
  await expect(list).toBeFocused();
  await expect(grid).toHaveAttribute('aria-pressed', 'true');
  await expect(list).toHaveAttribute('aria-pressed', 'false');
  await expect(search).toHaveValue('cheatsheet-a-prepare-and-execute');
  await expect(source).toHaveValue('cheatsheet-core');

  await source.selectOption('catalog');
  await search.fill('برومبت ٢٢');
  await expect(result).toBeVisible();
  await expect(list).toBeEnabled();
  await list.press('Enter');
  await expect(list).toHaveAttribute('aria-pressed', 'true');
  await expect(search).toHaveValue('برومبت ٢٢');
  await expect(source).toHaveValue('catalog');
  await expect(page).toHaveURL('/prompts');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});
