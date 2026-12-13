import { expect, test } from '@playwright/test';

test('a design reference is evidence that an icon appears, not approval to build a feature', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/screen-inventory#screen-reference-scope');
    const example = page.getByRole('region', { name: 'باللقطة في قلب. هل اعتمدنا ميزة المفضّلة؟' });
    await expect(example).toContainText('اللقطة ما بتبيّن شو بيصير');
    await expect(example.getByRole('button')).toHaveCount(0);
    const summary = example.getByText('شو بكتب في الجرد قبل ما أطلب التنفيذ؟', { exact: true });
    const answer = summary.locator('..');
    await expect(answer).not.toHaveAttribute('open', '');
    await summary.press('Enter');
    await expect(summary).toBeFocused();
    await expect(answer).toHaveAttribute('open', '');
    await expect(answer).toContainText('docs/SCREEN_INVENTORY.md');
    await expect(answer).toContainText('لا تضف صفحة مفضّلة ولا زرًا يوهم المستخدم');
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});
