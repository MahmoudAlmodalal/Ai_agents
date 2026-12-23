import { expect, test } from '@playwright/test';

const lesson = '/learn/nextjs-app-router#next-navigation-state-example';
const one = '/learn/nextjs-navigation-practice/one';
const two = '/learn/nextjs-navigation-practice/two';

test('actual Next Link keeps the shared layout counter while a sibling page starts fresh', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto(lesson);
  const example = page.getByRole('region', { name: 'مثال: أي عداد يبقى بعد التنقل بين الصفحات؟' });
  await example.getByRole('link', { name: 'افتح مختبر التنقل الفعلي (يحتاج اتصالًا)' }).press('Enter');
  await expect(page).toHaveURL(one);
  await expect(page.getByRole('heading', { name: 'الصفحة الأولى', exact: true })).toBeVisible();
  const layoutCount = page.getByRole('status', { name: 'عداد التخطيط' });
  const pageCount = page.getByRole('status', { name: 'عداد الصفحة' });
  const incrementLayout = page.getByRole('button', { name: 'زِد عداد التخطيط' });
  const incrementPage = page.getByRole('button', { name: 'زِد عداد الصفحة' });
  await expect(incrementLayout).toBeEnabled();
  await expect(incrementPage).toBeEnabled();
  await expect(layoutCount).toContainText('0');
  await expect(pageCount).toContainText('0');
  await incrementLayout.press('Enter');
  await incrementPage.press('Enter');
  await expect(layoutCount).toContainText('1');
  await expect(pageCount).toContainText('1');
  // A marker in the real document distinguishes client routing from reload.
  await page.evaluate(() => Reflect.set(window, 'practiceNavigationMarker', 'same-document'));
  const clientLink = page.getByRole('link', { name: 'افتح الصفحة الثانية باستخدام Link' });
  expect((await clientLink.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await clientLink.press('Enter');
  await expect(page).toHaveURL(two);
  await expect(page.getByRole('heading', { name: 'الصفحة الثانية', exact: true })).toBeVisible();
  expect(await page.evaluate(() => Reflect.get(window, 'practiceNavigationMarker'))).toBe('same-document');
  await expect(layoutCount).toContainText('1');
  await expect(pageCount).toContainText('0');
  await incrementPage.press('Enter');
  await expect(pageCount).toContainText('1');
  const native = page.getByRole('link', { name: 'افتح الصفحة الأولى برابط HTML عادي' });
  await native.press('Enter');
  await expect(page).toHaveURL(one);
  await expect(page.getByRole('heading', { name: 'الصفحة الأولى', exact: true })).toBeVisible();
  await expect(incrementPage).toBeEnabled();
  expect(await page.evaluate(() => Reflect.get(window, 'practiceNavigationMarker'))).toBeUndefined();
  await expect(layoutCount).toContainText('0');
  await expect(pageCount).toContainText('0');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  await page.getByRole('link', { name: 'ارجع للمثال المكتوب في درس Next.js' }).press('Enter');
  await expect(page).toHaveURL(lesson);
  await expect(page.locator('#next-navigation-state-example')).toBeFocused();
});

test('without JavaScript the navigation lab links work but the counters do not pretend to be active', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto(one);
    await expect(page.getByRole('button', { name: 'زِد عداد التخطيط' })).toBeDisabled();
    await expect(page.getByRole('button', { name: 'زِد عداد الصفحة' })).toBeDisabled();
    await page.getByRole('link', { name: 'افتح الصفحة الثانية باستخدام Link' }).press('Enter');
    await expect(page).toHaveURL(two);
    await expect(page.getByRole('heading', { name: 'الصفحة الثانية', exact: true })).toBeVisible();
    await expect(page.getByRole('button', { name: 'زِد عداد الصفحة' })).toBeDisabled();
    await page.getByRole('link', { name: 'افتح الصفحة الأولى برابط HTML عادي' }).press('Enter');
    await expect(page).toHaveURL(one);
    await page.getByRole('link', { name: 'ارجع للمثال المكتوب في درس Next.js' }).press('Enter');
    await expect(page).toHaveURL(lesson);
    const example = page.locator('#next-navigation-state-example').locator('..');
    const answer = example.locator('summary');
    await answer.press('Enter');
    await expect(answer).toBeFocused();
    await expect(example.locator('details ul')).toContainText('عداد التخطيط 1');
    await expect(example.locator('details ul')).toContainText('بدء العدادين من صفر');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});
