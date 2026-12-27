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

test('a slow clipboard retry replaces the last result and preserves active manual selection', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.addInitScript(() => {
    const attempts: Array<{ text: string; finish: (success: boolean) => void }> = [];
    Object.assign(window, { courseClipboardAttempts: attempts });
    Object.defineProperty(navigator, 'clipboard', { value: {
      writeText: (text: string) => new Promise<void>((resolve, reject) => {
        attempts.push({ text, finish: success => success ? resolve() : reject(new Error('Clipboard denied')) });
      }),
    } });
  });
  type Attempt = { text: string; finish: (success: boolean) => void };
  const attempts = () => page.evaluate(() =>
    (window as unknown as { courseClipboardAttempts: Attempt[] }).courseClipboardAttempts.map(attempt => attempt.text));
  const finish = (index: number, success: boolean) => page.evaluate(({ index, success }) =>
    (window as unknown as { courseClipboardAttempts: Attempt[] }).courseClipboardAttempts[index].finish(success), { index, success });

  await page.goto('/models');
  const summary = page.locator('#model-trial-template');
  const worksheet = summary.locator('..');
  await summary.press('Enter');
  const source = await worksheet.locator('pre').textContent() ?? '';
  const copy = worksheet.getByRole('button', { name: 'نسخ المسودة', exact: true });
  const status = worksheet.getByRole('status');
  const field = worksheet.getByRole('textbox', { name: 'نص المسودة للنسخ اليدوي' });
  await expect(copy).toBeEnabled();
  await copy.press('Enter');
  await expect(status).toHaveText('بانتظار استجابة الحافظة…');
  await expect(copy).toBeFocused();
  await expect(copy).toHaveAttribute('aria-disabled', 'true');
  await page.keyboard.press('Enter');
  expect(await attempts()).toEqual([source]);
  await finish(0, true);
  await expect(status).toHaveText('تم نسخ المسودة.');

  await copy.press('Enter');
  await expect(status).toHaveText('بانتظار استجابة الحافظة…');
  await expect(status).toBeVisible();
  await expect(worksheet.getByText('تم نسخ المسودة.', { exact: true })).toHaveCount(0);
  await finish(1, false);
  await expect(status).toContainText('تعذر النسخ التلقائي');
  await expect(field).toHaveValue(source);

  await copy.press('Enter');
  await expect(field).toBeVisible();
  await worksheet.getByRole('button', { name: 'تحديد نص المسودة', exact: true }).press('Enter');
  await expect(field).toBeFocused();
  await finish(2, true);
  await expect(status).toHaveText('تم نسخ المسودة.');
  await expect(field).toBeFocused();
  expect(await field.evaluate((area: HTMLTextAreaElement) => area.value.slice(area.selectionStart, area.selectionEnd))).toBe(source);
  expect(await attempts()).toEqual([source, source, source]);

  await field.press('Escape');
  await expect(field).toHaveCount(0);
  await expect(copy).toBeFocused();
  await expect(status).toBeEmpty();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});
