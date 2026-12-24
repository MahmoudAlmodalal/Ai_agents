import { expect, test } from '@playwright/test';

const route = '/learn/project-demo-day';
const id = 'demo-repeatable-fixture-proof';
const title = 'مختبر Demo Day: ما تعيد العرض على بقايا المحاولة الأولى';

for (const javaScriptEnabled of [true, false]) {
  test(`demo repeatability reader at 320px (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto(route + '#' + id);
      const lab = page.getByRole('region', { name: title, exact: true });
      await expect(lab.getByRole('heading')).toBeFocused();
      const source = await lab.locator('pre code').textContent();
      expect(source).toContain('fixture = freshFixture()');
      expect(source).toContain('fixture.records.push(id)');
      const summary = lab.locator('summary');
      expect((await summary.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await summary.press('Enter');
      await expect(summary).toBeFocused();
      await expect(lab.locator('details')).toContainText('DEMO-1-2 rejected');
      await expect(lab.locator('details')).toContainText('DEMO-2-1 accepted');
      await expect(lab).toContainText('لا تستخدم معرّفات هذا المختبر كدليل لحفظ مشروعك');
      if (javaScriptEnabled) {
        await context.grantPermissions(['clipboard-read','clipboard-write']);
        await lab.getByRole('button', { name: 'نسخ مختبر تكرار العرض' }).press('Enter');
        await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe(source);
      }
      await lab.getByRole('link', { name: 'ارجع لنفس المثال في فهرس الدرس' }).press('Enter');
      await expect(page.locator('#reader-example-index-link-' + id)).toBeFocused();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally { await context.close(); }
  });
}

test('render exact authored Demo Day HTML and repeat with a fresh local fixture only', async ({ page, browser }) => {
  await page.goto(route + '#' + id);
  const source = await page.getByRole('region', { name: title, exact: true }).locator('pre code').textContent();
  const context = await browser.newContext({ offline: true, viewport: { width: 320, height: 800 } });
  try {
    const fixture = await context.newPage();
    const requests: string[] = [];
    fixture.on('request', request => requests.push(request.url()));
    await fixture.setContent(source!);
    const state = fixture.locator('#state');
    const status = fixture.getByRole('status');
    const submit = fixture.getByRole('button', { name: 'نفّذ طلب التدريب' });
    const reset = fixture.getByRole('button', { name: 'جهّز محاولة عرض جديدة' });
    await expect(state).toHaveText('Run 1 | available=1 | records=0');
    for (const button of [submit, reset]) {
      const box = (await button.boundingBox())!;
      expect(box.height).toBeGreaterThanOrEqual(44);
      expect(box.width).toBeGreaterThanOrEqual(44);
    }
    await fixture.keyboard.press('Tab');
    await expect(submit).toBeFocused();
    await fixture.keyboard.press('Enter');
    await expect(status).toHaveText('DEMO-1-1: accepted | one training record');
    await expect(state).toHaveText('Run 1 | available=0 | records=1');
    await fixture.keyboard.press('Enter');
    await expect(status).toHaveText('DEMO-1-2: rejected | no new record');
    await expect(state).toHaveText('Run 1 | available=0 | records=1');
    await fixture.keyboard.press('Tab');
    await expect(reset).toBeFocused();
    await fixture.keyboard.press('Enter');
    await expect(state).toHaveText('Run 2 | available=1 | records=0');
    await expect(status).toHaveText('Run 2: ready | fresh training fixture');
    await fixture.keyboard.press('Shift+Tab');
    await expect(submit).toBeFocused();
    await fixture.keyboard.press('Enter');
    await expect(state).toHaveText('Run 2 | available=0 | records=1');
    await expect(status).toHaveText('DEMO-2-1: accepted | one training record');
    await expect(fixture.getByRole('list', { name: 'سجل المحاولات' }).getByRole('listitem')).toHaveText([
      'Run 1: ready | fresh training fixture',
      'DEMO-1-1: accepted | one training record',
      'DEMO-1-2: rejected | no new record',
      'Run 2: ready | fresh training fixture',
      'DEMO-2-1: accepted | one training record',
    ]);
    expect(await fixture.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    expect(requests).toEqual([]);
  } finally { await context.close(); }
});
