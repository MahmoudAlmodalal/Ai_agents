import { expect, test } from '@playwright/test';
import { spawnSync } from 'node:child_process';

const route = '/learn/full-stack-journey-testing';
const id = 'test-fixture-isolation-proof';
const title = 'مختبر: الاختبار بنجح مع المجموعة، وبيفشل لوحده';

for (const javaScriptEnabled of [true, false]) {
  test('test fixtures with forward, reverse and standalone execution at 320px, scripts ' + javaScriptEnabled, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto(route + '#' + id);
      const example = page.getByRole('region', { name: title, exact: true });
      await expect(example.getByRole('heading')).toBeFocused();
      const source = await example.locator('pre code').textContent();
      const result = spawnSync('python3', ['-I', '-c', source!], {
        env: { NODE_ENV: 'test', PATH: process.env.PATH! }, encoding: 'utf8', timeout: 5000,
      });
      expect(result.status, result.stderr).toBe(0);
      expect(result.stderr).toBe('');
      expect(result.stdout.trim().split('\n')).toEqual([
        'shared forward ran: 2 failed: []',
        "shared reverse ran: 2 failed: ['test_duplicate', 'test_create']",
        "shared alone ran: 1 failed: ['test_duplicate']",
        'isolated forward ran: 2 failed: []',
        'isolated reverse ran: 2 failed: []',
        'isolated alone ran: 1 failed: []',
        'fixture comparison: OK',
      ]);
      const summary = example.locator('summary');
      await expect(example.getByRole('list')).toHaveCount(0);
      expect((await summary.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await summary.press('Enter');
      await expect(example.getByRole('listitem')).toHaveCount(6);
      await expect(example.locator('details')).toContainText('لا أن كل اختبار في النسخة الأولى نجح');
      await expect(example).toContainText('لا تثبت عزل قاعدة بيانات أو اختبارات متوازية أو Full-Stack حقيقي');
      if (javaScriptEnabled) {
        await context.grantPermissions(['clipboard-read', 'clipboard-write']);
        await example.getByRole('button', { name: 'نسخ مختبر استقلال الاختبارات' }).press('Enter');
        await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe(source);
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
      await example.getByRole('link', { name: 'ارجع لنفس المثال في فهرس الدرس' }).press('Enter');
      await expect(page.locator('#reader-example-index-link-' + id)).toBeFocused();
    } finally {
      await context.close();
    }
  });
}
