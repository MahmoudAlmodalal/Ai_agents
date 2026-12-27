import { expect, test } from '@playwright/test';
import { spawnSync } from 'node:child_process';

const route = '/learn/database-performance-engineering';
const id = 'db-index-plan-proof';
const title = 'مختبر الفهرس: البحث وحده مش نفس البحث والترتيب';

for (const javaScriptEnabled of [true, false]) {
  test(`index plan comparison at 320px (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto(route + '#' + id);
      const lab = page.getByRole('region', { name: title, exact: true });
      await expect(lab.getByRole('heading')).toBeFocused();
      const source = await lab.locator('pre code').textContent();
      expect(source).toContain('sqlite3.connect(":memory:", cached_statements=0)');
      expect(source).toContain('ORDER BY created_tick DESC, id DESC LIMIT ?');
      const summary = lab.locator('summary');
      expect((await summary.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await summary.press('Enter');
      await expect(summary).toBeFocused();
      await expect(lab.locator('details')).toContainText('خطوة الترتيب المؤقت تبقى');
      await expect(lab.locator('details')).toContainText('قد تختلف صياغتها أو يختار المحرك خطة مختلفة');
      await expect(lab).toContainText('غياب الترتيب المؤقت لا يثبت سرعة الشاشة');
      if (javaScriptEnabled) {
        await context.grantPermissions(['clipboard-read','clipboard-write']);
        await lab.getByRole('button', { name: 'نسخ مختبر مقارنة خطة الفهرس' }).press('Enter');
        await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe(source);
      }
      await lab.getByRole('link', { name: 'ارجع لنفس المثال في فهرس الدرس' }).press('Enter');
      await expect(page.locator('#reader-example-index-link-' + id)).toBeFocused();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally { await context.close(); }
  });
}

test('execute rendered SQLite plan lab and verify observed ordered result and plan', async ({ page }) => {
  await page.goto(route + '#' + id);
  const source = await page.getByRole('region', { name: title, exact: true }).locator('pre code').textContent();
  const run = spawnSync('python3', ['-I', '-c', source!], {
    env: { NODE_ENV: 'test', PATH: process.env.PATH! }, encoding: 'utf8', timeout: 5000,
  });
  expect(run.status, run.stderr).toBe(0);
  // The specific planner observations here belong to the test runtime,
  // not an API guarantee made by the learner's example.
  expect(run.stdout).toMatch(/^SQLite: \d+\.\d+\.\d+/);
  const [, baseline, status, composite] = run.stdout.split(/\n(?:baseline|status only|composite)\n/);
  const result = 'rows: 20 first: 1000 last: 810 exact match: True';
  expect(baseline).toContain('SCAN loans');
  expect(baseline).toContain('TEMP B-TREE FOR ORDER BY');
  expect(status).toMatch(/SEARCH loans USING (?:COVERING )?INDEX idx_status \(/);
  expect(status).toContain('TEMP B-TREE FOR ORDER BY');
  expect(composite).toMatch(/SEARCH loans USING COVERING INDEX idx_status_order \(/);
  expect(composite).not.toContain('TEMP B-TREE');
  for (const phase of [baseline, status, composite]) expect(phase).toContain(result);
});
