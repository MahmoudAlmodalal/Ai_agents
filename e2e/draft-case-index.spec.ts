import { expect, test } from '@playwright/test';

for (const javaScriptEnabled of [true, false]) {
  test(`draft review case navigation works by keyboard (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 780 } });
    try {
      const page = await context.newPage();
      await page.goto('/learn/production/16');
      const index = page.getByRole('navigation', { name: 'أمثلة مراجعة اقتراح الذكاء' });
      const links = index.getByRole('link');
      await expect(links).toHaveCount(8);
      for (const link of await links.all()) {
        const fragment = (await link.getAttribute('href'))!;
        expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        await link.press('Enter');
        const answer = page.locator('summary' + fragment);
        await expect(answer).toBeFocused();
        const details = answer.locator('..');
        if (!javaScriptEnabled && !(await details.evaluate(el => (el as HTMLDetailsElement).open))) await answer.press('Enter');
        const back = details.getByRole('link', { name: 'ارجع لفهرس أمثلة مراجعة الاقتراح' });
        await expect(back).toBeVisible();
        await expect(answer).toBeInViewport();
        await back.focus();
        await expect(back).toBeFocused();
        await back.press('Enter');
        await expect(page).toHaveURL('/learn/production/16#draft-case-index');
        await expect(index.getByRole('heading')).toBeFocused();
        await expect(details).toHaveAttribute('open', '');
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
    }
  });
}
