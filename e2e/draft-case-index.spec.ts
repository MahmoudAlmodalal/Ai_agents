import { expect, test } from '@playwright/test';

for (const javaScriptEnabled of [true, false]) {
  test(`draft review case navigation works by keyboard (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 780 } });
    try {
      const page = await context.newPage();
      await page.goto('/learn/production/16');
      const index = page.getByRole('navigation', { name: 'أمثلة مراجعة اقتراح الذكاء' });
      const links = index.getByRole('link');
      await expect(links).toHaveCount(10);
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


test('duplicate and similarly titled tasks stay distinct in the practice and blank worksheet', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/16#draft-case-duplicates');
    const summary = page.locator('#draft-case-duplicates');
    if (await summary.locator('..').getAttribute('open') === null) await summary.press('Enter');
    const example = summary.locator('..');
    await expect(example).toContainText('حافظ على الفصل مع كل مهمة');
    await expect(example).toContainText('لا تحذف واجبًا موجودًا');
    await example.getByRole('link', { name: 'افتح قالب توثيق تكرار الاقتراحات' }).press('Enter');
    const worksheet = page.locator('#ai-evaluation-worksheet');
    await expect(worksheet).toBeFocused();
    if (await worksheet.locator('..').getAttribute('open') === null) await worksheet.press('Enter');
    const template = worksheet.locator('..').getByRole('textbox', { name: 'قالب Markdown' });
    await expect(template).toHaveValue(/تكرار اقتراح أو تشابه مهمتين.*ما الذي يميّزهما في المصدر/);
    await expect(template).not.toHaveValue(/راجع مثال ٢/);
  } finally {
    await context.close();
  }
});
