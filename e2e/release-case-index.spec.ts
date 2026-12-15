import { expect, test } from '@playwright/test';

for (const javaScriptEnabled of [true, false]) {
  test(`release cases are discoverable and return to the index (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 780 } });
    try {
      const page = await context.newPage();
      await page.goto('/learn/production/18');
      const index = page.getByRole('navigation', { name: 'أمثلة قرار الإصدار' });
      const links = index.getByRole('link');
      await expect(links).toHaveCount(9);
      for (const link of await links.all()) {
        const fragment = (await link.getAttribute('href'))!;
        expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        await link.press('Enter');
        await expect(page).toHaveURL('/learn/production/18' + fragment);
        const answer = page.locator('summary' + fragment);
        await expect(answer).toBeFocused();
        const details = answer.locator('..');
        if (!javaScriptEnabled && !(await details.evaluate(el => (el as HTMLDetailsElement).open))) await answer.press('Enter');
        const back = details.getByRole('link', { name: 'ارجع لفهرس أمثلة الإصدار' });
        await back.press('Enter');
        await expect(page).toHaveURL('/learn/production/18#release-case-index');
        await expect(index.getByRole('heading')).toBeFocused();
        await expect(details).toHaveAttribute('open', '');
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
    }
  });
}
