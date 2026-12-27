import { expect, test, type Locator } from '@playwright/test';

const directories = [
  { title: 'فهرس أمثلة وأقسام الشرح', path: '/learn/examples', scope: /هاي روابط للشرح، مش ملفات أو نتائج تشغيل/ },
  { title: 'فهرس أسماء ملفات التدريب', path: '/learn/training-files', scope: /فتح الاسم يوصلك إلى الشرح وخيار التنزيل/ },
  { title: 'فهرس أوراق دليل التقييم', path: '/learn/rubric-worksheets', scope: /لا تشمل تقييماتك المحفوظة/ },
] as const;

async function expectKeyboardLink(link: Locator, path: string, width: number) {
  await expect(link).toHaveAttribute('href', path);
  await expect(link).not.toHaveAttribute('download', /.*/);
  await link.focus();
  await expect(link).toBeFocused();
  // The mobile drawer intentionally slides into the viewport. Wait for
  // the actual geometry to settle instead of sampling mid-translation.
  await expect.poll(async () => {
    const box = (await link.boundingBox())!;
    return box.height >= 43.99 && box.width >= 44 &&
      box.x >= -0.1 && box.x + box.width <= width + 0.1;
  }).toBe(true);
}

for (const width of [320, 1366]) {
  test(`global navigation opens each directory and identifies the current page at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto('/about');
    const trigger = page.getByRole('button', { name: width === 320 ? 'فتح قائمة التنقل الرئيسية' : 'عرض المزيد من أقسام Ai_agents', exact: true });
    const menu = width === 320 ? page.getByRole('dialog', { name: 'قائمة التنقل الجانبية' }) : page.locator('#desktop-more-navigation');
    for (const directory of directories) {
      await expect(trigger).toBeEnabled();
      await trigger.press('Enter');
      const link = menu.getByRole('link', { name: directory.title, exact: true });
      await expectKeyboardLink(link, directory.path, width);
      await link.press('Enter');
      await expect(page).toHaveURL(directory.path);
      await expect(page.getByRole('heading', { name: directory.title, level: 1, exact: true })).toBeVisible();
      await expect(page.getByRole('main')).toContainText(directory.scope);
      await expect(menu).toBeHidden();
      await trigger.press('Enter');
      await expect(menu.getByRole('link', { name: directory.title, exact: true })).toHaveAttribute('aria-current', 'page');
      await expect(menu.locator('[aria-current]')).toHaveCount(1);
      await menu.getByRole('link', { name: directory.title, exact: true }).press('Escape');
      await expect(menu).toBeHidden();
      await expect(trigger).toBeFocused();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    }
  });
}

test('native navigation opens all directories without scripts', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/about');
    for (const dir of directories) {
      const navigation = page.getByRole('navigation', { name: 'أقسام الموقع دون JavaScript' });
      await page.locator('summary').filter({ hasText: 'تصفّح الأقسام بدون JavaScript' }).press('Enter');
      const link = navigation.getByRole('link', { name: dir.title, exact: true });
      await expectKeyboardLink(link, dir.path, 320);
      await link.press('Enter');
      await expect(page).toHaveURL(dir.path);
      await expect(page.getByRole('heading', { name: dir.title, level: 1, exact: true })).toBeVisible();
      await expect(page.getByRole('main')).toContainText(dir.scope);
      await page.locator('summary').filter({ hasText: 'تصفّح الأقسام بدون JavaScript' }).press('Enter');
      await expect(navigation.getByRole('link', { name: dir.title, exact: true })).toHaveAttribute('aria-current', 'page');
      await expect(navigation.locator('[aria-current]')).toHaveCount(1);
      await page.locator('summary').filter({ hasText: 'تصفّح الأقسام بدون JavaScript' }).press('Enter');
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    }
  } finally {
    await context.close();
  }
});

for (const javaScriptEnabled of [true, false]) {
  test(`footer directory shortcuts work with scripts ${javaScriptEnabled}`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto('/about');
      for (const dir of directories) {
        const link = page.getByRole('contentinfo').getByRole('link', { name: dir.title, exact: true });
        await expectKeyboardLink(link, dir.path, 320);
        await link.press('Enter');
        await expect(page).toHaveURL(dir.path);
        await expect(page.getByRole('heading', { name: dir.title, level: 1, exact: true })).toBeVisible();
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
      }
    } finally {
      await context.close();
    }
  });
}
