import { expect, test } from '@playwright/test';
import { spawnSync } from 'node:child_process';

const route = '/learn/project-portfolio-entry';
const id = 'portfolio-latency-correctness-proof';
const title = 'مختبر Portfolio: الوسيط انخفض، بس الإجابات الصحيحة قلّت';

for (const javaScriptEnabled of [true, false]) {
  test(`portfolio metric reader at 320px (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto(route + '#' + id);
      const lab = page.getByRole('region', { name: title, exact: true });
      await expect(lab.getByRole('heading')).toBeFocused();
      const source = await lab.locator('pre code').textContent();
      expect(source).toContain('status == 200 and item == expected_item');
      expect(source).toContain('median(valid_ms) if valid_ms else None');
      const summary = lab.locator('summary');
      expect((await summary.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await summary.press('Enter');
      await expect(summary).toBeFocused();
      await expect(lab.locator('details')).toContainText('24/30 حالة صحيحة');
      await expect(lab.locator('details')).toContainText('6 من 30 حالة غير صحيحة');
      await expect(lab).toContainText('عند غياب النتائج الصحيحة اكتب أن وسيطها غير متاح');
      if (javaScriptEnabled) {
        await context.grantPermissions(['clipboard-read','clipboard-write']);
        await lab.getByRole('button', { name: 'نسخ مختبر حساب أثر الفشل على القياس' }).press('Enter');
        await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe(source);
      }
      await expect(page.locator('.code-container').filter({ hasText: 'Markdown · بطاقة Portfolio' }).locator('pre code')).toContainText('Valid results / total attempts, errors and exclusions');
      await lab.getByRole('link', { name: 'ارجع لنفس المثال في فهرس الدرس' }).press('Enter');
      await expect(page.locator('#reader-example-index-link-' + id)).toBeFocused();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally { await context.close(); }
  });
}

test('execute rendered portfolio metric calculation on complete synthetic attempts', async ({ page }) => {
  await page.goto(route + '#' + id);
  const source = await page.getByRole('region', { name: title, exact: true }).locator('pre code').textContent();
  const run = spawnSync('python3', ['-I','-c',source!], {
    env: { NODE_ENV: 'test', PATH: process.env.PATH! }, encoding: 'utf8', timeout: 5000,
  });
  expect(run.status, run.stderr).toBe(0);
  expect(run.stdout.trim().split('\n')).toEqual([
    'before: 30 attempts | HTTP 200=30',
    'correct=30 | wrong body=0 | HTTP errors=0',
    'valid-only median=200 ms | invalid=0%',
    'after: 30 attempts | HTTP 200=27',
    'correct=24 | wrong body=3 | HTTP errors=3',
    'valid-only median=120 ms | invalid=20%',
    'valid-only median decrease: 40%',
    'Different correctness: do not claim overall improvement',
  ]);
});
