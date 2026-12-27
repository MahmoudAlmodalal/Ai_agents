import { expect, test } from '@playwright/test';
import { spawnSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { BORROWHUB_SCREEN_ROUTES } from '../src/data/borrowHubScreenRoutes';

const route = '/learn/stitch-mcp-integration';
const anchor = 'stitch-handoff-local-lab';
const title = 'مختبر محلي: هل الملف المسترجع هو مرجع التصميم المعتمد؟';

for (const javaScriptEnabled of [true, false]) {
  test(`Stitch handoff lab and reference template remain readable (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto(route);
      const index = page.locator('#reader-example-index');
      await index.press('Enter');
      await index.locator('..').getByRole('link', { name: title, exact: true }).press('Enter');
      await expect(page).toHaveURL(route + '#' + anchor);
      await expect(page.locator('#' + anchor)).toBeFocused();
      const lab = page.getByRole('region', { name: title, exact: true });
      await expect(lab).toContainText('لا هوية صاحب التصميم أو صحة الصلاحيات أو جودة الواجهة');
      await expect(lab).toContainText('لا رد MCP حقيقي ولا صور مصممة في Stitch');
      const code = lab.locator('pre code');
      await expect(code).toBeVisible();
      await expect(code).toContainText('digest(record.asset) != APPROVED["digest"]');
      if (javaScriptEnabled) {
        await context.grantPermissions(['clipboard-read', 'clipboard-write']);
        await lab.getByRole('button', { name: 'نسخ مختبر مطابقة مرجع Stitch' }).press('Enter');
        await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe(await code.textContent());
      }
      await lab.getByRole('link', { name: 'ارجع لنفس المثال في فهرس الدرس' }).press('Enter');
      await expect(page.locator('#reader-example-index-link-' + anchor)).toBeFocused();
      const template = await page.locator('pre code').filter({ hasText: 'Screen Inventory — BorrowHub local teaching IDs' }).textContent();
      for (const [id, route] of Object.entries(BORROWHUB_SCREEN_ROUTES)) {
        const row = template!.split('\n').find(line => line.startsWith('| ' + id + ' |'));
        expect(row).toContain(' / ' + route + ' |');
        expect(row).toContain('| UNKNOWN | UNKNOWN | Not Run |');
      }
      expect(template).not.toContain('| SCREEN-');
      expect(template).toContain('Repository exclusion/track-history verification: Not Run');
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally { await context.close(); }
  });
}

test('the extracted Stitch handoff lab checks actual training bytes and token provenance', async ({ page, browser }, testInfo) => {
  await page.goto('/dashboard');
  const [archive] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: 'تنزيل مواد المسار فقط', exact: true }).click(),
  ]);
  const root = testInfo.outputPath('stitch-handoff-archive');
  const extracted = spawnSync('python3', ['-m', 'zipfile', '-e', await archive.path(), root], { encoding: 'utf8' });
  expect(extracted.status, extracted.stderr).toBe(0);
  const context = await browser.newContext({ offline: true, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const reader = await context.newPage();
    await reader.goto(pathToFileURL(root + '/course/topics/stitch-mcp-integration/lesson.html').href + '#' + anchor);
    const lab = reader.getByRole('region', { name: title, exact: true });
    const code = (await lab.locator('pre code').textContent())!;
    const directory = testInfo.outputPath('training');
    mkdirSync(directory, { recursive: true });
    const filename = directory + '/stitch_handoff_lab.py';
    const run = (source: string) => {
      writeFileSync(filename, source, 'utf8');
      return spawnSync('python3', [filename], {
        cwd: directory, encoding: 'utf8', timeout: 5000,
        env: { NODE_ENV: 'test', PATH: process.env.PATH!, HOME: directory, PYTHONNOUSERSITE: '1' },
      });
    };
    const good = run(code);
    expect(good.status, good.stderr).toBe(0);
    expect(good.stdout.trim().split('\n')).toEqual([
      'mcp-record matches-training-reference provider-run=not-run',
      'manual-record matches-training-reference provider-run=not-run',
      'unconfirmed-scope scope-unconfirmed provider-run=not-run',
      'other-project wrong-identity provider-run=not-run',
      'other-screen wrong-identity provider-run=not-run',
      'missing-revision revision-unknown provider-run=not-run',
      'old-revision stale-or-different-revision provider-run=not-run',
      'wrong-width wrong-context provider-run=not-run',
      'missing-file asset-not-observed provider-run=not-run',
      'same-name-old-file asset-bytes-mismatch provider-run=not-run',
      'screenshot-estimate token-unknown provider-run=not-run',
      'missing-token token-unknown provider-run=not-run',
      'value-conflict token-conflict provider-run=not-run',
    ]);
    for (const [from, to, failure] of [
      ['digest(record.asset) != APPROVED["digest"]', 'False', 'same-name-old-file'],
      ['record.gap_source != "token-export"', 'False', 'screenshot-estimate'],
      ['record.revision != APPROVED["revision"]', 'False', 'old-revision'],
      ['record.context != APPROVED["context"]', 'False', 'wrong-width'],
      ['not record.scope_confirmed', 'False', 'unconfirmed-scope'],
    ]) {
      const edited = code.replace(from, to);
      expect(edited).not.toBe(code);
      const result = run(edited);
      expect(result.status).not.toBe(0);
      expect(result.stderr).toContain(failure);
    }
    await lab.getByRole('link', { name: 'ارجع لنفس المثال في فهرس هذا الملف' }).press('Enter');
    await expect(reader.locator('#archive-example-link-' + anchor)).toBeFocused();
    expect(await reader.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally { await context.close(); }
});
