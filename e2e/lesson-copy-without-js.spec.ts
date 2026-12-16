import { expect, test } from '@playwright/test';

test('a lesson with JavaScript disabled explains manual copying without exposing dead copy buttons', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/conceptual-domain-model');
    const explanation = page.getByRole('region', { name: 'الشرح الكامل' });
    const code = explanation.locator('pre code').filter({ hasText: 'flowchart LR' }).first();
    await expect(code).toBeVisible();
    await expect(explanation.getByRole('button', { name: 'نسخ كود النموذج المفاهيمي', exact: true })).toHaveCount(0);
    await expect(explanation.getByText('النسخ التلقائي يحتاج JavaScript. إذا زر النسخ مش ظاهر، حدّد نص الكود أو البرومبت وانسخه يدويًا.', { exact: true })).toBeVisible();
    const selected = await code.evaluate(node => {
      const selection = window.getSelection()!;
      const range = document.createRange();
      range.selectNodeContents(node);
      selection.removeAllRanges();
      selection.addRange(range);
      return selection.toString();
    });
    expect(selected).toContain('<br/>');
    expect(selected).toBe(await code.textContent());
    await page.emulateMedia({ media: 'print' });
    await expect(explanation.getByText(/النسخ التلقائي يحتاج/)).toBeHidden();
    await expect(code).toBeVisible();
  } finally {
    await context.close();
  }
});

test('normal lesson copying still has the real button and no manual-only notice', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/learn/conceptual-domain-model');
  const explanation = page.getByRole('region', { name: 'الشرح الكامل' });
  await expect(explanation.getByText(/النسخ التلقائي يحتاج/)).toBeHidden();
  await explanation.getByRole('button', { name: 'نسخ كود النموذج المفاهيمي', exact: true }).press('Enter');
  await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toContain('<br/>');
});

test.describe('lesson controls without JavaScript', () => {
  test.use({ javaScriptEnabled: false, viewport: { width: 320, height: 780 } });

  test('unavailable local actions are replaced by a working reading shortcut', async ({ page }) => {
    await page.goto('/learn/project-idea-mvp');
    const tools = page.locator('[aria-label="أدوات قراءة الموضوع"]');
    await expect(tools).toContainText('أزرار الحفظ والمفضلة والنسخ تحتاج JavaScript');
    await expect(tools.getByRole('button')).toHaveCount(0);
    const explanation = tools.getByRole('link', { name: 'انتقل للشرح بدون JavaScript' });
    expect((await explanation.boundingBox())?.height).toBeGreaterThanOrEqual(44);
    await explanation.press('Enter');
    await expect(page).toHaveURL(/#reader-explanation$/);
    const content = page.getByRole('region', { name: 'الشرح الكامل' });
    await expect(content).toBeFocused();
    await expect(content).toBeInViewport();
    await expect(content).toContainText('MVP');
  });
});

for (const mode of ['delayed', 'blocked'] as const) {
  test(`the authored copy button does not look usable before the handler is ready (${mode})`, async ({ page, context }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    await page.setViewportSize({ width: 320, height: 800 });
    let release = () => {};
    const gate = new Promise<void>(resolve => { release = resolve; });
    await page.route('**/_next/static/**/*.js', async route => {
      if (mode === 'blocked') return route.abort();
      await gate;
      await route.continue();
    });
    try {
      await page.goto('/learn/conceptual-domain-model', { waitUntil: 'commit' });
      const content = page.getByRole('region', { name: 'الشرح الكامل' });
      const copy = content.getByRole('button', { name: 'نسخ كود النموذج المفاهيمي', exact: true });
      const help = content.getByText(/النسخ التلقائي يحتاج/);
      await expect(help).toBeVisible();
      await expect(copy).toHaveCount(0);
      const code = content.locator('pre code').filter({ hasText: 'flowchart LR' }).first();
      await expect(code).toBeVisible();
      const source = await code.textContent();
      if (mode === 'delayed') {
        release();
        await expect(copy).toBeVisible();
        await expect(help).toHaveCount(0);
        await copy.press('Enter');
        await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe(source);
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      release();
    }
  });
}
