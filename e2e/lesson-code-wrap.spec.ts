import { expect, test, type Locator } from '@playwright/test';

const extraWidth = (pre: Locator) => pre.evaluate(node => node.scrollWidth - node.clientWidth);

test('wrapping a long diagram affects only reading, not the copied source', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/learn/conceptual-domain-model');
  const copy = page.getByRole('button', { name: 'نسخ كود النموذج المفاهيمي', exact: true });
  const block = copy.locator('xpath=ancestor::div[contains(@class,"code-container")][1]');
  const pre = block.locator('pre');
  const toggle = block.getByRole('button', { name: /^لفّ السطور:/ });
  const source = await pre.locator('code').textContent();
  await expect(toggle).toBeVisible();
  expect(await extraWidth(pre)).toBeGreaterThan(50);
  expect((await toggle.boundingBox())?.height).toBeGreaterThanOrEqual(44);
  await pre.evaluate(node => { node.scrollLeft = 42; });
  await toggle.press('Enter');
  await expect(toggle).toBeFocused();
  await expect(toggle).toHaveAttribute('aria-pressed', 'true');
  await expect.poll(() => extraWidth(pre)).toBeLessThanOrEqual(1);
  await expect(pre).not.toHaveAttribute('tabindex');
  await expect(pre.locator('code')).toHaveText(/<br\/>/);
  await copy.press('Enter');
  await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe(source);
  await toggle.press('Space');
  await expect(toggle).toHaveAttribute('aria-pressed', 'false');
  expect(await extraWidth(pre)).toBeGreaterThan(50);
  expect(await pre.evaluate(node => node.scrollLeft)).toBe(42);
  await page.emulateMedia({ media: 'print' });
  await expect(toggle).toBeHidden();
  await expect(page.getByRole('region', { name: 'الشرح الكامل' }).locator('pre code').filter({ hasText: 'flowchart LR' }).first()).toBeVisible();
});

test('wide code which already fits does not add a wrapping control to the tab order', async ({ page }) => {
  await page.setViewportSize({ width: 1920, height: 1000 });
  await page.goto('/learn/ai-coding-agent');
  const copy = page.getByRole('button', { name: 'نسخ الكود', exact: true });
  const block = copy.locator('xpath=ancestor::div[contains(@class,"code-container")][1]');
  const pre = block.locator('pre');
  const toggle = block.locator('button.code-wrap-toggle');
  await expect(toggle).toHaveCount(1);
  expect(await extraWidth(pre)).toBeLessThanOrEqual(1);
  await expect(toggle).toBeHidden();
  await expect(pre).not.toHaveAttribute('tabindex');
  await page.setViewportSize({ width: 320, height: 800 });
  await expect(toggle).toBeVisible();
});


test('a long code block is reachable by Tab and scrolls horizontally with arrow keys', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/learn/conceptual-domain-model');
  const block = page.getByRole('button', { name: 'نسخ كود النموذج المفاهيمي', exact: true })
    .locator('xpath=ancestor::div[contains(@class,"code-container")][1]');
  const pre = block.locator('pre');
  const toggle = block.getByRole('button', { name: /^لفّ السطور:/ });
  await expect(pre).toHaveAccessibleDescription(/استخدم الأسهم بعد التركيز عليه/);
  await expect(pre).toHaveAttribute('tabindex', '0');
  await toggle.focus();
  await page.keyboard.press('Tab');
  await expect(pre).toBeFocused();
  await page.keyboard.press('ArrowRight');
  await expect.poll(() => pre.evaluate(node => node.scrollLeft)).toBeGreaterThan(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('arrow keys scroll long code inside the preview instead of changing lessons', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const searchOpener = page.getByRole('button', { name: 'البحث', exact: true });
  await expect(searchOpener).toBeEnabled();
  await searchOpener.press('Enter');
  await page.getByRole('searchbox', { name: 'ابحث في المواضيع', exact: true }).fill('درس ٩');
  const card = page.locator('article.topic-card').filter({ has: page.locator('a[data-catalog-result="conceptual-domain-model:read"]') });
  const opener = card.getByRole('button', { name: 'معاينة سريعة' });
  await expect(opener).toBeVisible();
  const catalogURL = page.url();
  await opener.press('Enter');
  const dialog = page.getByRole('dialog', { name: /النموذج المفاهيمي/ });
  const block = dialog.getByRole('button', { name: 'نسخ كود النموذج المفاهيمي', exact: true })
    .locator('xpath=ancestor::div[contains(@class,"code-container")][1]');
  const pre = block.locator('pre');
  await expect(pre).toHaveAttribute('data-code-overflow', '');
  await block.getByRole('button', { name: /^لفّ السطور:/ }).focus();
  await page.keyboard.press('Tab');
  await expect(pre).toBeFocused();
  await page.keyboard.press('ArrowRight');
  await expect.poll(() => pre.evaluate(node => node.scrollLeft), { timeout: 4000 }).toBeGreaterThan(0);
  const right = await pre.evaluate(node => node.scrollLeft);
  await page.keyboard.press('ArrowLeft');
  await expect.poll(() => pre.evaluate(node => node.scrollLeft)).toBeLessThan(right);
  await expect(pre).toBeFocused();
  await expect(dialog).toBeVisible();
  await expect(page).toHaveURL(catalogURL);
  await page.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0);
  await expect(opener).toBeFocused();
});

test('without scripts, narrow screens wrap authored code without changing its selected text', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/conceptual-domain-model');
    const block = page.getByRole('region', { name: 'الشرح الكامل' }).locator('.code-container')
      .filter({ has: page.locator('pre code', { hasText: 'flowchart LR' }) }).first();
    const pre = block.locator('pre');
    const code = pre.locator('code');
    await expect(pre).toHaveCSS('white-space', 'pre-wrap');
    await expect(code).toHaveCSS('white-space', 'pre-wrap');
    await expect(pre).toHaveCSS('direction', 'ltr');
    await expect.poll(() => extraWidth(pre)).toBeLessThanOrEqual(1);
    await expect(block.getByRole('button')).toHaveCount(0);
    const original = await code.textContent();
    expect(original).toContain('<br/>');
    expect(original).toContain('\n');
    const selected = await code.evaluate(node => {
      const range = document.createRange();
      range.selectNodeContents(node);
      const selection = window.getSelection()!;
      selection.removeAllRanges();
      selection.addRange(range);
      return selection.toString();
    });
    expect(selected).toBe(original);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    await page.setViewportSize({ width: 1280, height: 800 });
    await expect(pre).toHaveCSS('white-space', 'pre');
    expect(await code.textContent()).toBe(original);
  } finally {
    await context.close();
  }
});

test('repeated terminal labels identify their specific code section for keyboard users', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.setViewportSize({ width: 320, height: 780 });
  await page.goto('/learn/python-backend-foundation');
  const reader = page.getByRole('region', { name: 'الشرح الكامل' });
  const environment = reader.getByRole('button', { name: /^لفّ السطور: Bash · Terminal.*إنشاء البيئة الافتراضية/ });
  const dependencies = reader.getByRole('button', { name: /^لفّ السطور: Bash · Terminal.*إدارة الاعتماديات/ });
  await expect(environment).toBeVisible();
  await expect(dependencies).toBeVisible();
  const envSource = reader.getByRole('region', { name: /^كود قابل للتمرير: Bash · Terminal.*إنشاء البيئة الافتراضية/ });
  const depSource = reader.getByRole('region', { name: /^كود قابل للتمرير: Bash · Terminal.*إدارة الاعتماديات/ });
  const envId = await environment.getAttribute('aria-controls');
  const depId = await dependencies.getAttribute('aria-controls');
  expect(envId).not.toBe(depId);
  await expect(envSource).toHaveAttribute('id', envId!);
  await expect(depSource).toHaveAttribute('id', depId!);
  for (const toggle of [environment, dependencies]) expect((await toggle.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  const expectedSource = await depSource.locator('code').textContent();
  await environment.press('Enter');
  await expect(environment).toHaveAttribute('aria-pressed', 'true');
  await expect(environment).toBeFocused();
  await expect(envSource).toHaveCount(0);
  await expect(dependencies).toHaveAttribute('aria-pressed', 'false');
  await dependencies.focus();
  await page.keyboard.press('Tab');
  await expect(depSource).toBeFocused();
  await page.keyboard.press('ArrowRight');
  await expect.poll(() => depSource.evaluate(node => node.scrollLeft)).toBeGreaterThan(0);
  await reader.getByRole('button', { name: 'نسخ أوامر التثبيت', exact: true }).press('Enter');
  await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe(expectedSource);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});
