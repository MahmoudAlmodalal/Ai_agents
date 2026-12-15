import { expect, test } from '@playwright/test';

for (const javaScriptEnabled of [true, false]) {
  test(`release cases are discoverable and return to the index (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 780 } });
    try {
      const page = await context.newPage();
      await page.goto('/learn/production/18');
      const index = page.getByRole('navigation', { name: 'أمثلة قرار الإصدار' });
      const links = index.getByRole('link');
      await expect(links).toHaveCount(10);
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


test('the release worksheet records keyboard and mouse checks separately', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 780 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/18#release-keyboard-save');
    const summary = page.locator('#release-keyboard-save');
    await summary.press('Enter');
    const example = summary.locator('..');
    await expect(example).toContainText('رحلة الماوس نجحت في المثال');
    await expect(example).toContainText('رحلة الكيبورد فشلت عند زر التأكيد');
    await expect(example).toContainText('أجّل نشر التغيير');
    await example.getByRole('link', { name: 'افتح قالب توثيق فحص الكيبورد' }).press('Enter');
    const worksheet = page.locator('#release-decision-worksheet');
    await expect(worksheet).toBeFocused();
    if (await worksheet.locator('..').getAttribute('open') === null) await worksheet.press('Enter');
    const template = worksheet.locator('..').getByRole('textbox', { name: 'قالب Markdown' });
    await expect(template).toHaveValue(/طرق التفاعل المطلوبة.*آخر خطوة جُرّبت.*لم يُفحص/);
    await expect(template).not.toHaveValue(/رحلة الكيبورد فشلت/);
  } finally {
    await context.close();
  }
});
