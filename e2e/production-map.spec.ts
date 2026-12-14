import { expect, test } from '@playwright/test';

const steps = [
  ['اربط واختبر', 14, 'integration-review.md'],
  ['أضف قيمة', 16, 'ai-evaluation.md'],
  ['انشر وشغّل', 17, 'local-deployment.md'],
  ['اعرض ما أنجزت', 20, 'case-study.md'],
] as const;

for (const javaScriptEnabled of [true, false]) {
  test(`production map links to its four lesson cards on a phone (JavaScript ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 360, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto('/learn/production');
      const map = page.getByRole('navigation', { name: 'خريطة الرحلة' });
      await expect(map.getByRole('link')).toHaveCount(4);
      for (const [title, number, artifact] of steps) {
        const link = map.getByRole('link', { name: new RegExp(title) });
        const fragment = `#production-lecture-${number}`;
        await expect(link).toHaveAttribute('href', fragment);
        expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        await link.press('Enter');
        await expect(page).toHaveURL(`/learn/production${fragment}`);
        const card = page.locator(fragment);
        await expect(card).toBeFocused();
        await expect(card).toBeInViewport();
        await expect.poll(() => card.evaluate(el => el.getBoundingClientRect().top >=
          (document.querySelector('.site-header-main')?.getBoundingClientRect().bottom ?? 0)
        )).toBe(true);
        await expect(card.locator('code')).toHaveText(artifact);
        if (number !== 20) {
          await page.goBack();
          await expect(page).toHaveURL('/learn/production');
        }
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
      await page.locator('#production-lecture-20').press('Enter');
      await expect(page).toHaveURL('/learn/production/20');
      await expect(page.getByRole('heading', { name: /مخرج المحاضرة/ })).toBeVisible();
    } finally {
      await context.close();
    }
  });
}

for (const javaScriptEnabled of [true, false]) {
  test(`the seven-lecture index is a keyboard destination (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 740 } });
    try {
      const page = await context.newPage();
      await page.goto('/learn/production');
      const browse = page.getByRole('link', { name: 'تصفّح المحاضرات السبع', exact: true });
      expect((await browse.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await browse.press('Enter');
      await expect(page).toHaveURL('/learn/production#lectures');
      const index = page.getByRole('region', { name: 'سبع خطوات لتسليم منتج', exact: true });
      await expect(index).toBeFocused();
      const heading = index.getByRole('heading', { name: 'سبع خطوات لتسليم منتج', exact: true });
      await expect(heading).toBeInViewport();
      await expect.poll(() => heading.evaluate(el => el.getBoundingClientRect().top -
        (document.querySelector('.site-header-main')?.getBoundingClientRect().bottom ?? 0))).toBeGreaterThanOrEqual(0);
      await expect(index.getByRole('link')).toHaveCount(7);
      await page.keyboard.press('Tab');
      const first = index.getByRole('link').first();
      await expect(first).toBeFocused();
      await expect(first).toHaveAttribute('href', '/learn/production/14');
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
      await first.press('Enter');
      await expect(page).toHaveURL('/learn/production/14');
    } finally {
      await context.close();
    }
  });
}
