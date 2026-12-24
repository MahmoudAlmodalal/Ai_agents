import { expect, test } from '@playwright/test';

const route = '/learn/frontend-architecture-planning';
const anchor = 'frontend-task-readiness-example';
const title = 'مثال: هل المهمة الثالثة جاهزة لمجرد أن البناء نجح؟';

for (const javaScriptEnabled of [true, false]) {
  test(`task readiness worked example and index at 320px (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto(route);
      const index = page.locator('summary#reader-example-index');
      await index.press('Enter');
      await index.locator('..').getByRole('link', { name: title, exact: true }).press('Enter');
      await expect(page).toHaveURL(route + '#' + anchor);
      await expect(page.locator('#' + anchor)).toBeFocused();
      const example = page.getByRole('region', { name: title, exact: true });
      await expect(example).toContainText('SCR-02');
      await expect(example).toContainText('/equipment');
      await expect(example.locator('ol li')).toHaveCount(3);
      await expect(example.locator('ol li').nth(1)).toContainText('مسودة العقد لا تتضمن');
      const source = await example.locator('pre code').textContent();
      expect(source).toContain('contract-review-stale');
      expect(source).toContain('card-tests=not-run');
      await expect(example).toContainText('لا يقرأ المستودع');
      if (javaScriptEnabled) {
        await context.grantPermissions(['clipboard-read', 'clipboard-write']);
        await example.getByRole('button', { name: 'نسخ مختبر جاهزية المهمة' }).press('Enter');
        await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe(source);
      }

      const details = example.locator('details');
      const summary = details.locator('summary');
      await expect(details).not.toHaveAttribute('open', '');
      expect((await summary.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await summary.press('Enter');
      await expect(summary).toBeFocused();
      await expect(details).toContainText('المهمة 03 غير جاهزة.');
      await expect(details.locator('ul')).toContainText('BH-01 / available');
      await expect(details.locator('ul')).toContainText('BH-02 / borrowed');
      await expect(details.locator('ul')).toContainText('لم يُشغّل');
      await expect(details.getByRole('link', { name: 'الموضوع 30' })).toHaveAttribute('href', '/learn/typescript-types');
      await expect(example.getByRole('link', { name: /في الموضوع 36/ })).toHaveAttribute('href', '/learn/spec-kit-workflow#spec-kit-analysis-example-title');
      await example.getByRole('link', { name: 'ارجع لنفس المثال في فهرس الدرس' }).press('Enter');
      await expect(page).toHaveURL(route + '#reader-example-index-link-' + anchor);
      await expect(page.locator('#reader-example-index-link-' + anchor)).toBeFocused();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
      expect(await page.evaluate(() => localStorage.getItem('ai-agents-reader-place-v1:frontend-architecture-planning'))).toBeNull();
    } finally {
      await context.close();
    }
  });
}
