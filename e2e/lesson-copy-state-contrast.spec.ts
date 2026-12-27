import { expect, test } from '@playwright/test';
import { assertReadable } from './contrastMeasurement';

for (const theme of ['light', 'dark'] as const) {
  test('authored copy feedback stays readable and locates the pending write (' + theme + ')', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    await page.emulateMedia({ colorScheme: theme, reducedMotion: 'reduce' });
    await page.addInitScript(value => {
      localStorage.setItem('theme', value);
      const writes: string[] = [];
      Reflect.set(window, 'copyStateWrites', writes);
      Object.defineProperty(navigator, 'clipboard', {
        value: { writeText(text: string) {
          writes.push(text);
          return new Promise<void>((resolve, reject) => {
            Reflect.set(window, 'finishCopyState', (ok: boolean) => ok ? resolve() : reject(new Error('fixture rejected')));
          });
        } },
      });
    }, theme);
    await page.goto('/learn/backend-architecture-api-contracts');
    await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
    const root = page.locator('.topic-authored-html[data-code-copy-ready]');
    const buttons = root.locator('.copy-btn');
    const first = buttons.nth(0), second = buttons.nth(1);
    await expect(first).toBeVisible();
    const original = await first.textContent(), other = await second.textContent();
    const source = await first.locator('xpath=ancestor::div[contains(@class,"code-container")][1]').locator('pre code').textContent();
    const status = page.getByRole('status', { name: 'حالة نسخ كود الدرس' });

    await assertReadable(first, theme + ' idle copy');
    await first.press('Enter');
    await expect(status).toContainText('بانتظار استجابة الحافظة');
    await expect(first).toHaveAttribute('aria-disabled', 'true');
    await expect(first).toHaveText('بانتظار الحافظة…');
    await expect(second).toHaveText(other!);
    await assertReadable(first, theme + ' first pending copy');
    await assertReadable(second, theme + ' first pending neighbor');
    await page.evaluate(() => Reflect.get(window, 'finishCopyState')(true));
    await expect(first).toHaveClass(/copied/);
    await expect(first).toBeEnabled();
    await expect(first).toHaveCSS('background-color', 'rgb(4, 120, 87)');
    // Sample the actual success state in one DOM read; never let a
    // readability poll pass later on the restored idle label.
    const success = await first.evaluate(el => {
      const style = getComputedStyle(el);
      const luminance = (rgb: string) => (rgb.match(/\d+(?:\.\d+)?/g) ?? []).slice(0, 3)
        .map(Number).map(n => n / 255)
        .map(n => n <= 0.04045 ? n / 12.92 : ((n + 0.055) / 1.055) ** 2.4)
        .reduce((sum, n, i) => sum + n * [0.2126, 0.7152, 0.0722][i], 0);
      const fg = luminance(style.color), bg = luminance(style.backgroundColor);
      return { label: el.textContent, foreground: style.color, background: style.backgroundColor,
        opacity: style.opacity, ratio: (Math.max(fg, bg) + 0.05) / (Math.min(fg, bg) + 0.05) };
    });
    console.log(theme + ' success actual fill: ' + JSON.stringify(success));
    expect(success.label).toBe('✓ تم النسخ!');
    expect(success.opacity).toBe('1');
    expect(success.ratio).toBeGreaterThanOrEqual(4.5);
    await expect(first).toBeFocused();
    await expect(first).toHaveText(original!);
    await expect(first).toBeEnabled();

    // A second attempt remains pending until the actual promise resolves.
    await first.press('Enter');
    await expect(first).toHaveText('بانتظار الحافظة…');
    await expect(first).not.toHaveClass(/copied/);
    await expect(second).toHaveText(other!);
    await expect(second).toHaveAttribute('aria-disabled', 'true');
    await assertReadable(first, theme + ' pending active copy');
    await assertReadable(second, theme + ' pending neighboring copy');
    const bounds = (await first.boundingBox())!;
    expect(bounds.height).toBeGreaterThanOrEqual(44);
    expect(bounds.width).toBeGreaterThanOrEqual(44);
    expect(bounds.x).toBeGreaterThanOrEqual(0);
    expect(bounds.x + bounds.width).toBeLessThanOrEqual(320);
    await second.focus();
    await page.keyboard.press('Enter');
    await expect(second).toBeFocused();
    expect(await page.evaluate(() => Reflect.get(window, 'copyStateWrites'))).toEqual([source, source]);
    await page.evaluate(() => Reflect.get(window, 'finishCopyState')(false));
    await expect(first).toHaveText(original!);
    await expect(second).toHaveText(other!);
    await expect(first).toBeEnabled();
    await expect(second).toBeEnabled();
    await expect(status).toBeEmpty();
    await expect(second).toBeFocused();
    const panel = first.locator('xpath=ancestor::div[contains(@class,"code-container")][1]').locator('.manual-code-copy');
    await expect(panel).toBeVisible();
    await assertReadable(panel.locator(':scope > span'), theme + ' manual recovery explanation');
    await assertReadable(panel.locator('button'), theme + ' manual recovery actions');
    await expect(first).not.toHaveClass(/copied/);

    await first.press('Enter');
    await expect(first).toHaveText('بانتظار الحافظة…');
    await panel.getByRole('button', { name: /^إغلاق مساعدة نسخ الكود/ }).press('Enter');
    await expect(panel).toHaveCount(0);
    await page.evaluate(() => Reflect.get(window, 'finishCopyState')(true));
    await expect(first).toHaveText(original!);
    await expect(first).toBeEnabled();
    await expect(status).toBeEmpty();
    await expect(first).not.toHaveClass(/copied/);
    await expect(first).toBeFocused();
    expect(await page.evaluate(() => Reflect.get(window, 'copyStateWrites'))).toEqual([source, source, source]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  });
}
