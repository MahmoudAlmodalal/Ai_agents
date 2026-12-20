import { expect, test } from '@playwright/test';

const samples = [
  ['agent-skills', 'نسخ قالب الـ Brief'],
  ['conceptual-domain-model', 'نسخ كود النموذج المفاهيمي'],
  ['use-case-diagram', 'نسخ كود حالات الاستخدام'],
  ['backend-architecture-api-contracts', 'نسخ مثال استجابة API دون محتوى'],
  ['frontend-backend-integration', 'نسخ ورقة مطابقة عقد API'],
] as const;

for (const [slug, copyLabel] of samples) {
  test('touch and keyboard can reach the code controls at 320px: ' + slug, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    await page.addInitScript(() => {
      Object.defineProperty(navigator, 'clipboard', {
        value: { writeText: async () => { throw new Error('Blocked'); } },
      });
    });
    await page.goto('/learn/' + slug);
    const copy = page.getByRole('button', { name: copyLabel, exact: true, includeHidden: true });
    await expect(copy).toBeVisible();
    const block = copy.locator('xpath=ancestor::div[contains(@class,"code-container")][1]');
    const rect = await copy.boundingBox();
    const box = await block.boundingBox();
    expect(rect?.height).toBeGreaterThanOrEqual(44);
    expect(rect?.width).toBeGreaterThanOrEqual(44);
    expect(rect!.x).toBeGreaterThanOrEqual(box!.x);
    expect(rect!.x + rect!.width).toBeLessThanOrEqual(Math.min(320, box!.x + box!.width));
    await copy.press('Enter');
    await expect(copy).toBeFocused();
    await expect(copy).toHaveCSS('outline-width', '2px');
    await expect(copy).not.toHaveClass(/copied/);
    const select = block.locator('button.manual-code-select');
    await expect(select).toBeVisible();
    expect((await select.boundingBox())?.height).toBeGreaterThanOrEqual(44);
    await select.press('Enter');
    const code = await block.locator('pre code').textContent();
    expect(await page.evaluate(() => window.getSelection()?.toString())).toBe(code);
    const close = block.getByRole('button', { name: 'إغلاق مساعدة نسخ الكود', exact: true });
    expect((await close.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await close.press('Escape');
    await expect(copy).toBeFocused();
    await expect(copy).toBeInViewport();
    await expect(close).toHaveCount(0);
    expect(await block.locator('pre code').textContent()).toBe(code);
    await copy.press('Enter');
    await close.press('Enter');
    await expect(copy).toBeFocused();
    await expect(select).toHaveCount(0);
    await copy.press('Enter');
    await expect(select).toBeVisible();

    await page.emulateMedia({ media: 'print' });
    await expect(block.locator('pre code')).toBeVisible();
    await expect(copy).toBeHidden();
    await expect(select).toBeHidden();
  });
}
