import { expect, test } from '@playwright/test';

for (const javaScriptEnabled of [true, false]) {
  test(`numbered prompt shortcuts focus the card without opening it (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto('/prompts#prompt-build-path');
      const heading = page.locator('#prompt-build-path');
      const library = page.locator('section[aria-labelledby="prompt-build-path"]');
      await expect(library).toHaveAccessibleName('مسار البرومبتات — ابدأ من الخطوة 1');
      const summary = library.getByText('بعرف رقم الخطوة في المسار', { exact: true });
      await expect(heading).toBeFocused();
      await summary.press('Enter');
      const list = library.getByRole('list', { name: 'اختصارات الخطوات الظاهرة', exact: true });
      const links = list.getByRole('link');
      await expect(list).toHaveAccessibleDescription(/مش أرقام البرومبت في المصدر/);
      await expect(links).toHaveCount(34);
      await expect(links.locator('bdi[dir="ltr"]')).toHaveText(Array.from({ length: 34 }, (_, i) => String(i + 1)));
      const jump = links.getByText('34', { exact: true }).locator('..');
      expect((await jump.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      const target = (await jump.getAttribute('href'))!;
      await jump.press('Enter');
      await expect(page).toHaveURL('/prompts' + target);
      await expect(library.locator(target)).toBeFocused();
      await expect(library.locator(target)).toBeInViewport();
      if (javaScriptEnabled) {
        const query = page.getByRole('searchbox', { name: 'ابحث في البرومبتات', exact: true });
        await query.fill('٢٦');
        await expect(library).toHaveAccessibleName('خطوات البناء المطابقة للتصفية');
        await expect(library).toContainText('كل خطوة احتفظت برقمها الأصلي');
        await expect(library).not.toContainText('ابدأ من الخطوة 1');
        await expect(links).toHaveCount(1);
        await expect(links.first().locator('bdi')).toHaveText('26');
        const grid = page.getByRole('button', { name: 'شبكة', exact: true });
        await grid.press('Enter');
        await expect(grid).toHaveAttribute('aria-pressed', 'true');
        const id = (await links.first().getAttribute('href'))!;
        await links.first().press('Enter');
        await expect(page).toHaveURL('/prompts' + id);
        await expect(library.locator(id)).toBeFocused();
        await expect(query).toHaveValue('٢٦');
        await expect(grid).toHaveAttribute('aria-pressed', 'true');
        await query.fill('');
        await expect(library).toHaveAccessibleName('مسار البرومبتات — ابدأ من الخطوة 1');
        await expect(links).toHaveCount(34);
        await expect(grid).toHaveAttribute('aria-pressed', 'true');
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
    }
  });
}
