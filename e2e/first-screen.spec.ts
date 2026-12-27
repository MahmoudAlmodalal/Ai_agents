import { expect, test } from '@playwright/test';

const url = '/examples/first-screen/index.html';

test('first screen loads only on request and isolated previews never resolve submitted resources', async ({ page }) => {
  const requests: string[] = [];
  page.on('request', request => requests.push(request.url()));
  await page.goto('/learn/project-idea-mvp');
  await page.goto('/learn/practice/first-screen');
  expect(requests.some(request => request.includes('/examples/first-screen/'))).toBe(false);
  await page.getByRole('link', { name: 'افتح محرّر أول شاشة للتجربة المعزولة' }).click();
  await expect(page).toHaveURL(url);
  const frame = page.frameLocator('#preview');
  const output = frame.getByRole('heading', { level: 1 });
  await expect(output).toHaveText('مهامي لهذا اليوم');
  await expect(page.locator('#preview')).toHaveAttribute('sandbox', '');
  const html = page.locator('#html');
  const preview = page.getByRole('button', { name: 'اعرض النتيجة' });
  await html.fill('<h1>عنوان جديد</h1>\n<p>التمرين</p>\n<button>ابدأ</button>');
  await page.locator('#css').fill('button { background-color: #116644 }');
  await preview.click();
  await expect(output).toHaveText('عنوان جديد');
  await expect(frame.getByRole('button')).toHaveCSS('background-color', 'rgb(17, 102, 68)');
  const before = requests.length;
  for (const invalid of ['<img src="https://example.invalid/picture">', '<form action="https://example.invalid"></form>']) {
    await html.fill('<h1>عنوان</h1>\n' + invalid);
    await preview.click();
    await expect(page.getByRole('status')).toContainText('السطر 2');
    await expect(output).toHaveText('عنوان جديد');
  }
  expect(requests.slice(before)).toEqual([]);
  const reset = page.getByRole('button', { name: 'استعد المثال' });
  page.once('dialog', dialog => dialog.dismiss());
  await reset.click();
  await expect(output).toHaveText('عنوان جديد');
  page.once('dialog', dialog => dialog.accept());
  await reset.click();
  await expect(output).toHaveText('مهامي لهذا اليوم');
  for (const width of [320, 360, 390, 768, 1024, 1366, 1440]) {
    await page.setViewportSize({ width, height: 810 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
  }
});

test('first screen offers source only without frame isolation', async ({ page }) => {
  await page.addInitScript(() => { Reflect.deleteProperty(HTMLIFrameElement.prototype, 'sandbox'); });
  await page.goto(url);
  await expect(page.getByRole('status')).toContainText('تعذّر عزل المعاينة');
  await expect(page.locator('#html')).toHaveValue(/مهامي/);
  await expect(page.locator('#preview')).toBeHidden();
  expect(await page.locator('#preview').getAttribute('srcdoc')).toBeNull();
});
