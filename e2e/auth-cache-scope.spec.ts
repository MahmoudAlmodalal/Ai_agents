import { expect, test } from '@playwright/test';
import { spawnSync } from 'node:child_process';

const route = '/learn/auth-permissions';
const id = 'auth-cache-scope-proof';
const title = 'تمرين: نفس رابط الطلبات، لكن صلاحية المستخدم تغيّرت';

for (const javaScriptEnabled of [true, false]) {
  test('protected response cache comparison at 320px, scripts ' + javaScriptEnabled, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto(route + '#' + id);
      const example = page.getByRole('region', { name: title, exact: true });
      await expect(example.getByRole('heading')).toBeFocused();
      const code = await example.locator('pre code').textContent();
      const result = spawnSync('python3', ['-I', '-c', code!], {
        env: { NODE_ENV: 'test', PATH: process.env.PATH! }, encoding: 'utf8', timeout: 5000,
      });
      expect(result.status, result.stderr).toBe(0);
      expect(result.stderr).toBe('');
      expect(result.stdout.trim().split('\n')).toEqual([
        "path-only (('allowed', ('R-A',)), ('allowed', ('R-A',)), ('allowed', ('R-A',)), ('allowed', ('R-A',)))",
        "actor-only (('allowed', ('R-A',)), ('allowed', ('R-B',)), ('allowed', ('R-A',)), ('allowed', ('R-B',)))",
        "no-protected-response-cache (('allowed', ('R-A',)), ('allowed', ('R-B',)), ('denied', ()), ('allowed', ('R-B',)))",
      ]);
      const summary = example.locator('summary');
      await expect(example.getByRole('list')).toBeHidden();
      expect((await summary.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await summary.press('Enter');
      await expect(example.getByRole('listitem')).toHaveCount(3);
      await expect(example.getByRole('listitem').nth(1)).toContainText('الرد القديم يتجاوز سحب الإذن');
      await expect(example.getByRole('listitem').last()).toContainText('يُرفض A بلا سجل');
      await expect(example).toContainText('ليس Redis أو browser cache أو CDN أو اختبار HTTP حقيقيًا');
      await expect(example).toContainText('لا تعتبر ردّ 200 وحده نجاحًا');
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
      await example.getByRole('link', { name: 'ارجع لنفس المثال في فهرس الدرس' }).press('Enter');
      await expect(page.locator('#reader-example-index-link-' + id)).toBeFocused();
      const link = example.getByRole('link', { name: 'راجع تمرين TTL والإبطال في الموضوع 48' });
      expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await link.press('Enter');
      await expect(page).toHaveURL(/redis-optional-infrastructure#cache-aside-clock-local-lab$/);
      await expect(page.locator('#cache-aside-clock-local-lab')).toBeVisible();
    } finally {
      await context.close();
    }
  });
}
