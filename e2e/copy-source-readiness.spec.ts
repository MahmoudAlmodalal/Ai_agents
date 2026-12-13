import { expect, test } from '@playwright/test';

test('a visible source stays readable before copying is available', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  let resume = () => {};
  const wait = new Promise<void>(resolve => { resume = resolve; });
  await page.route(url => url.pathname.includes('/_next/static/chunks/') && url.pathname.endsWith('.js'), async route => {
    await wait;
    await route.continue();
  });
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', { value: { writeText: () => Promise.reject(new Error('Blocked')) } });
  });
  await page.goto('/models', { waitUntil: 'commit' });
  const summary = page.locator('#model-trial-template');
  const worksheet = summary.locator('..');
  const copy = worksheet.getByRole('button', { name: 'نسخ المسودة' });
  try {
    await summary.press('Enter');
    await expect(worksheet.locator('pre')).toContainText('نتيجة التجربة: لم يُختبر');
    await expect(copy).toBeVisible();
    await expect(copy).toBeDisabled();
  } finally {
    resume();
  }
  await expect(copy).toBeEnabled();
  await copy.press('Enter');
  await expect(worksheet.getByRole('status')).toContainText('تعذر النسخ التلقائي');
  await expect(worksheet.getByRole('textbox', { name: 'نص المسودة للنسخ اليدوي' })).toHaveValue(await worksheet.locator('pre').textContent() ?? '');
});


test('prompt controls wait for scripts while the original is focusable', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.setViewportSize({ width: 320, height: 800 });
  let resume = () => {};
  const wait = new Promise<void>(resolve => { resume = resolve; });
  await page.route(url => url.pathname.includes('/_next/static/chunks/') && url.pathname.endsWith('.js'), async route => {
    await wait;
    await route.continue();
  });
  await page.goto('/prompts/prompt-01-grill-me-product-discovery', { waitUntil: 'commit' });
  const source = page.getByLabel('نص البرومبت الأصلي', { exact: true });
  const copy = page.getByRole('button', { name: 'نسخ النسخة المحددة', exact: true });
  const guidance = page.getByText(/أزرار التخصيص والنسخ تحتاج تحميل JavaScript/);
  try {
    await expect(source).toContainText('Act as a Senior Product Manager');
    await source.focus();
    await expect(source).toBeFocused();
    await expect(guidance).toBeVisible();
    for (const name of ['الأصل', 'تخصيص بالمتغيرات', 'تخصيصي', 'نسخ النسخة المحددة']) {
      const control = page.getByRole('button', { name: new RegExp(`^${name}`) });
      await expect(control).toBeDisabled();
      expect((await control.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    }
  } finally {
    resume();
  }
  await expect(copy).toBeEnabled();
  await expect(guidance).toHaveCount(0);
  await copy.press('Enter');
  await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe(await source.textContent());
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('prompt originals remain readable with a truthful notice when JavaScript is disabled', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/prompts/prompt-01-grill-me-product-discovery');
    const source = page.getByLabel('نص البرومبت الأصلي', { exact: true });
    await expect(source).toBeVisible();
    await source.focus();
    await expect(source).toBeFocused();
    await expect(page.getByText(/النص الأصلي متاح للقراءة والتحديد/)).toBeVisible();
    await expect(page.getByRole('button', { name: 'نسخ النسخة المحددة', exact: true })).toBeDisabled();
    await expect(page.getByRole('button', { name: 'تخصيصي', exact: true })).toBeDisabled();
  } finally {
    await context.close();
  }
});
