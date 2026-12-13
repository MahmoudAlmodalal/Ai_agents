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
    await expect(explanation.getByText('JavaScript متوقف. حدّد نص الكود أو البرومبت وانسخه يدويًا.', { exact: true })).toBeVisible();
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
    await expect(explanation.getByText(/JavaScript متوقف/)).toBeHidden();
    await expect(code).toBeVisible();
  } finally {
    await context.close();
  }
});

test('normal lesson copying still has the real button and no manual-only notice', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/learn/conceptual-domain-model');
  const explanation = page.getByRole('region', { name: 'الشرح الكامل' });
  await expect(explanation.getByText(/JavaScript متوقف/)).toBeHidden();
  await explanation.getByRole('button', { name: 'نسخ كود النموذج المفاهيمي', exact: true }).press('Enter');
  await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toContain('<br/>');
});
