import { expect, test } from '@playwright/test';
import { spawnSync } from 'node:child_process';

const route = '/learn/project-handoff-package';
const id = 'handoff-clean-clone-proof';
const title = 'مختبر التسليم: جرب رابط التقرير في نسختين من Git';

for (const javaScriptEnabled of [true, false]) {
  test(`handoff clone reader at 320px (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto(route + '#' + id);
      const lab = page.getByRole('region', { name: title, exact: true });
      await expect(lab.getByRole('heading')).toBeFocused();
      const source = await lab.locator('pre code').textContent();
      expect(source).toContain('TemporaryDirectory(prefix="handoff-clone-")');
      expect(source).toContain('git(source, "add", "--", "docs/TEST_RESULTS.md")');
      expect(source).toContain('git(review1, "rev-parse", "HEAD") == first');
      const summary = lab.locator('summary');
      expect((await summary.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await summary.press('Enter');
      await expect(summary).toBeFocused();
      await expect(lab.locator('details')).toContainText('النسخة الأولى بقيت على معرّفها السابق');
      await expect(lab).toContainText('لا يثبت صلاحيات GitHub أو رفع النسخة');
      if (javaScriptEnabled) {
        await context.grantPermissions(['clipboard-read','clipboard-write']);
        await lab.getByRole('button', { name: 'نسخ مختبر نسخة التسليم النظيفة' }).press('Enter');
        await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe(source);
      }
      await lab.getByRole('link', { name: 'ارجع لنفس المثال في فهرس الدرس' }).press('Enter');
      await expect(page.locator('#reader-example-index-link-' + id)).toBeFocused();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally { await context.close(); }
  });
}

test('execute rendered handoff Git lab using independent temporary clones', async ({ page }) => {
  await page.goto(route + '#' + id);
  const source = await page.getByRole('region', { name: title, exact: true }).locator('pre code').textContent();
  const run = spawnSync('python3', ['-I','-c',source!], {
    env: { NODE_ENV: 'test', PATH: process.env.PATH! }, encoding: 'utf8', timeout: 15000,
  });
  expect(run.status, run.stderr).toBe(0);
  const lines = run.stdout.trim().split('\n');
  expect(lines).toHaveLength(6);
  expect(lines[0]).toMatch(/^first commit: [0-9a-f]{40,64}$/);
  expect(lines[1]).toBe('developer report: present');
  expect(lines[2]).toBe('first clone exact commit: report missing');
  expect(lines[3]).toMatch(/^second commit: [0-9a-f]{40,64}$/);
  expect(lines[0].split(': ')[1]).not.toBe(lines[3].split(': ')[1]);
  expect(lines[4]).toBe('second clone exact commit: report present | Not Run');
  expect(lines[5]).toBe('first clone still unchanged');
});
