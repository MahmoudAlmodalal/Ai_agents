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

test('two authored examples do not race to replace the clipboard', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.addInitScript(() => {
    const writes: string[] = [];
    Reflect.set(window, 'authoredWrites', writes);
    Object.defineProperty(navigator, 'clipboard', { value: { writeText: (text: string) => {
      writes.push(text);
      if (writes.length === 1) return new Promise<void>(resolve => Reflect.set(window, 'resolveAuthoredCopy', resolve));
      return Promise.resolve();
    } } });
  });
  await page.goto('/learn/backend-architecture-api-contracts#reader-explanation');
  const source = page.locator('.topic-authored-html[data-code-copy-ready]');
  const controls = source.locator('button.copy-btn');
  await expect(controls.first()).toBeVisible();
  expect(await controls.count()).toBeGreaterThan(1);
  const first = controls.nth(0);
  const second = controls.nth(1);
  const firstText = await first.locator('xpath=ancestor::div[contains(@class,"code-container")][1]').locator('pre code').textContent();
  const secondText = await second.locator('xpath=ancestor::div[contains(@class,"code-container")][1]').locator('pre code').textContent();
  expect(firstText).not.toBe(secondText);
  const status = page.getByRole('status', { name: 'حالة نسخ كود الدرس', exact: true });
  await first.press('Enter');
  await expect(status).toContainText('بانتظار استجابة الحافظة');
  await expect(first).toBeFocused();
  for (const button of [first, second]) await expect(button).toHaveAttribute('aria-disabled', 'true');
  await second.focus();
  await page.keyboard.press('Enter');
  await expect(second).toBeFocused();
  expect(await page.evaluate(() => Reflect.get(window, 'authoredWrites'))).toEqual([firstText]);
  await page.evaluate(() => Reflect.get(window, 'resolveAuthoredCopy')());
  await expect(first).toHaveClass(/copied/);
  await expect(second).toBeEnabled();
  await expect(second).toBeFocused();
  await expect(status).toBeEmpty();
  await page.keyboard.press('Enter');
  await expect(second).toHaveClass(/copied/);
  expect(await page.evaluate(() => Reflect.get(window, 'authoredWrites'))).toEqual([firstText, secondText]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('copy fallback stays above a long local lab and is reachable before scrolling its code', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: async () => { throw new Error('Blocked'); } },
    });
  });
  await page.goto('/learn/postgresql-database-setup#migration-unique-local-lab');
  const copy = page.getByRole('button', { name: 'نسخ مختبر ترحيل القيد الفريد', exact: true });
  const block = copy.locator('xpath=ancestor::div[contains(@class,"code-container")][1]');
  const pre = block.locator('pre');
  const original = await pre.locator('code').textContent();
  const toggle = block.getByRole('button', { name: /^لفّ السطور:/ });
  await expect(toggle).toBeVisible();
  expect((await pre.boundingBox())!.height).toBeGreaterThan(800);
  await copy.scrollIntoViewIfNeeded();
  await copy.press('Enter');
  await expect(copy).toBeFocused();
  const panel = block.locator('.manual-code-copy');
  const select = panel.getByRole('button', { name: 'تحديد الكود للنسخ' });
  await expect(panel).toBeVisible();
  expect((await panel.boundingBox())!.y + (await panel.boundingBox())!.height)
    .toBeLessThanOrEqual((await pre.boundingBox())!.y + 1);
  await page.keyboard.press('Tab');
  await expect(toggle).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(select).toBeFocused();
  await expect(select).toBeInViewport();
  await page.keyboard.press('Enter');
  expect(await page.evaluate(() => window.getSelection()?.toString())).toBe(original);
  await page.keyboard.press('Tab');
  const close = panel.getByRole('button', { name: 'إغلاق مساعدة نسخ الكود' });
  await expect(close).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(copy).toBeFocused();
  await expect(copy).toBeInViewport();
  await expect(panel).toHaveCount(0);
  expect(await pre.locator('code').textContent()).toBe(original);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});
