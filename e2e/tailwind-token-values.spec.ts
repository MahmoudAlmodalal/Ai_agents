import { expect, test } from '@playwright/test';

test('the Tailwind lesson distinguishes a named palette color from the sample token', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 844 });
  await page.goto('/learn/tailwind-css-responsive');
  const sample = page.getByRole('region', { name: 'نفس اسم اللون تقريبًا، هل القيمة نفسها؟' });
  const read = (kind: string) => sample.locator(`[data-token-swatch=${kind}]`).evaluate(el => {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 1;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = getComputedStyle(el).backgroundColor;
    ctx.fillRect(0, 0, 1, 1);
    return Array.from(ctx.getImageData(0, 0, 1, 1).data);
  });
  expect(await read('mapped')).toEqual([5, 150, 105, 255]);
  const defaultColor = await read('default');
  expect(defaultColor[3]).toBe(255);
  expect(defaultColor).not.toEqual(await read('mapped'));

  const answer = sample.locator('summary');
  await answer.press('Enter');
  await expect(answer).toBeFocused();
  await expect(sample).toContainText('كرّر الفحص للحالة العادية وعند مرور المؤشر');
  await expect(sample.getByRole('link')).toHaveAttribute('href', 'https://tailwindcss.com/docs/theme#theme-variable-namespaces');
  const css = page.locator('article pre code').filter({ hasText: '--color-brand: #059669' });
  await expect(css).toContainText('--radius-card: 1rem');
  await expect(css).toContainText('--font-interface: "Tajawal"');
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
});
