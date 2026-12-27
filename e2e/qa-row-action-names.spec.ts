import { expect, test } from '@playwright/test';

const route = '/learn/integrated-project-qa';
const id = 'qa-row-action-name-proof';
const title = 'مختبر QA: زرين باسم تفاصيل، كيف نعرف تفاصيل أي معدّة؟';

for (const javaScriptEnabled of [true, false]) {
  test(`QA naming lab reader at 320px (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto(route + '#' + id);
      const lab = page.getByRole('region', { name: title, exact: true });
      await expect(lab.getByRole('heading')).toBeFocused();
      const source = await lab.locator('pre code').textContent();
      expect(source).toContain('aria-labelledby="action-2 cam-2"');
      expect(source).toContain('status.textContent = button.dataset.target');
      const summary = lab.locator('summary');
      expect((await summary.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await summary.press('Enter');
      await expect(summary).toBeFocused();
      await expect(lab.locator('details')).toContainText('في الفحص العام بالاسم يوجد تطابقان');
      await expect(lab.locator('details')).toContainText('يجب أن يظهر CAM-02 في منطقة النتيجة');
      await expect(lab).toContainText('لا تُستنتج من نجاحه شهادة WCAG');
      if (javaScriptEnabled) {
        await context.grantPermissions(['clipboard-read','clipboard-write']);
        await lab.getByRole('button', { name: 'نسخ مختبر أسماء الأزرار' }).press('Enter');
        await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe(source);
      }
      await lab.getByRole('link', { name: 'ارجع لنفس المثال في فهرس الدرس' }).press('Enter');
      await expect(page.locator('#reader-example-index-link-' + id)).toBeFocused();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally { await context.close(); }
  });
}

test('render the exact authored QA HTML as an isolated fixture, test names and keyboard target', async ({ page, browser }) => {
  await page.goto(route + '#' + id);
  const source = await page.getByRole('region', { name: title, exact: true }).locator('pre code').textContent();
  const context = await browser.newContext({ offline: true, viewport: { width: 320, height: 800 } });
  try {
    const fixture = await context.newPage();
    const requests: string[] = [];
    fixture.on('request', request => requests.push(request.url()));
    await fixture.setContent(source!);
    const before = fixture.getByRole('region', { name: 'قبل الإصلاح', exact: true });
    const after = fixture.getByRole('region', { name: 'بعد الإصلاح', exact: true });
    await expect(before.getByRole('button', { name: 'تفاصيل', exact: true })).toHaveCount(2);
    await expect(before.getByRole('button').first()).toHaveAccessibleName('تفاصيل');
    await expect(before.getByRole('button').last()).toHaveAccessibleName('تفاصيل');
    await expect(after.getByRole('button', { name: 'تفاصيل', exact: true })).toHaveCount(0);
    const first = after.getByRole('button', { name: 'تفاصيل كاميرا CAM-01', exact: true });
    const second = after.getByRole('button', { name: 'تفاصيل كاميرا CAM-02', exact: true });
    for (const button of [first, second]) {
      await expect(button).toHaveCount(1);
      await expect(button).toHaveText('تفاصيل');
      const box = (await button.boundingBox())!;
      expect(box.width).toBeGreaterThanOrEqual(44);
      expect(box.height).toBeGreaterThanOrEqual(44);
    }
    await fixture.keyboard.press('Tab');
    await expect(before.getByRole('button').first()).toBeFocused();
    await fixture.keyboard.press('Tab');
    await expect(before.getByRole('button').last()).toBeFocused();
    await fixture.keyboard.press('Enter');
    await expect(before.getByRole('status')).toHaveText('CAM-02');
    await fixture.keyboard.press('Tab');
    await expect(first).toBeFocused();
    await fixture.keyboard.press('Enter');
    await expect(after.getByRole('status')).toHaveText('CAM-01');
    await fixture.keyboard.press('Tab');
    await expect(second).toBeFocused();
    await fixture.keyboard.press('Enter');
    await expect(after.getByRole('status')).toHaveText('CAM-02');
    await expect(before.getByRole('status')).toHaveText('CAM-02');
    expect(await fixture.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    expect(requests).toEqual([]);
  } finally { await context.close(); }
});
