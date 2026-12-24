import { expect, test } from '@playwright/test';
import { spawnSync } from 'node:child_process';

const route = '/learn/redis-optional-infrastructure';
const id = 'cache-late-refill-proof';
const title = 'مختبر المخبأ: الإبطال نجح، لكن قراءة قديمة ملأت المفتاح من جديد';

for (const javaScriptEnabled of [true, false]) {
  test(`late cache refill proof at 320px (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto(route + '#' + id);
      const lab = page.getByRole('region', { name: title, exact: true });
      await expect(lab.getByRole('heading')).toBeFocused();
      const source = await lab.locator('pre code').textContent();
      expect(source).toContain('removed = cache.pop(a_key)');
      expect(source).toContain('cache[a_key] = a_snapshot');
      const summary = lab.locator('summary');
      expect((await summary.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await summary.press('Enter');
      await expect(summary).toBeFocused();
      await expect(lab.locator('details')).toContainText('المفتاح القديم ما زال موجودًا');
      await expect(lab.locator('details')).toContainText('في الحالتين A نفسها أعادت الاسم القديم');
      await expect(lab).toContainText('له كلفة قراءة');
      await expect(lab).toContainText('لا إثبات لاتساق Redis الموزّع أو التزامن الحقيقي');
      if (javaScriptEnabled) {
        await context.grantPermissions(['clipboard-read','clipboard-write']);
        await lab.getByRole('button', { name: 'نسخ مختبر إعادة الملء المتأخر' }).press('Enter');
        await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe(source);
      }
      await lab.getByRole('link', { name: 'ارجع لنفس المثال في فهرس الدرس' }).press('Enter');
      await expect(page.locator('#reader-example-index-link-' + id)).toBeFocused();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally { await context.close(); }
  });
}

test('execute rendered cache interleaving lab and verify both exact outcomes', async ({ page }) => {
  await page.goto(route + '#' + id);
  const source = await page.getByRole('region', { name: title, exact: true }).locator('pre code').textContent();
  const run = spawnSync('python3', ['-I', '-c', source!], {
    env: { NODE_ENV: 'test', PATH: process.env.PATH! }, encoding: 'utf8', timeout: 5000,
  });
  expect(run.status, run.stderr).toBe(0);
  expect(run.stdout.trim().split('\n')).toEqual([
    'versioned: False',
    "writer removed: (1, 'Camera')",
    "late A: (1, 'Camera')",
    "C: ('hit', (1, 'Camera'))",
    "source: (2, 'Camera and lenses')",
    "keys: ['category']",
    'versioned: True',
    "writer removed: (1, 'Camera')",
    "late A: (1, 'Camera')",
    "C: ('miss', (2, 'Camera and lenses'))",
    "source: (2, 'Camera and lenses')",
    "keys: ['category:1', 'category:2']",
  ]);
});
