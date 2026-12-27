import { expect, test } from '@playwright/test';
import { spawnSync } from 'node:child_process';

const route = '/learn/backend-architecture-api-contracts';
const id = 'api-request-contract-proof';
const title = 'تجربة: جسم JSON صالح، هل كل حقوله مسموحة للطالب؟';
const output = [
  'default duplicate parser: last value', 'valid 200 DRAFT_VALIDATED',
  'extra 422 UNKNOWN_FIELD', 'owner 422 UNKNOWN_FIELD', 'status 422 UNKNOWN_FIELD',
  'missing 422 MISSING_FIELD', 'null 422 INVALID_FIELD', 'blank 422 INVALID_FIELD',
  'wrong-type 422 INVALID_FIELD', 'array 422 EXPECTED_OBJECT', 'malformed 400 BAD_JSON',
  'duplicate 400 JSON_POLICY', 'nan 400 JSON_POLICY',
];

for (const javaScriptEnabled of [true, false]) {
  test(`request contract rejects malformed and unauthorized fields in the exact runnable source (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, viewport: { width: 320, height: 800 }, javaScriptEnabled });
    try {
      const page = await context.newPage();
      await page.goto(route + '#' + id);
      const example = page.getByRole('region', { name: title, exact: true });
      await expect(example.getByRole('heading')).toBeFocused();
      const code = await example.locator('pre code').textContent();
      expect(code).not.toBeNull();
      const run = spawnSync('python3', ['-I', '-c', code!], { env: { NODE_ENV: 'test', PATH: process.env.PATH! }, encoding: 'utf8', timeout: 5000 });
      expect(run.status, run.stderr).toBe(0);
      expect(run.stdout.trim().split('\n')).toEqual(output);
      const details = example.locator('details');
      await expect(details).not.toHaveAttribute('open', '');
      const summary = details.locator('summary');
      expect((await summary.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await summary.press('Enter');
      await expect(summary).toBeFocused();
      await expect(details).toContainText('يرفض التكرار قبل تحويله إلى قاموس');
      await expect(details).toContainText('كل رفض ينتج');
      await expect(example).toContainText('لم يثبت HTTP');
      const copy = example.getByRole('button', { name: 'نسخ تجربة عقد جسم الطلب' });
      if (javaScriptEnabled) {
        await context.grantPermissions(['clipboard-read', 'clipboard-write']);
        await copy.press('Enter');
        await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe(code);
      } else {
        await expect(copy).toBeHidden();
      }
      await example.getByRole('link', { name: 'ارجع لنفس المثال في فهرس الدرس' }).press('Enter');
      await expect(page.locator('#reader-example-index-link-' + id)).toBeFocused();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
    }
  });
}
