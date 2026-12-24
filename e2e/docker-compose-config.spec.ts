import { expect, test } from '@playwright/test';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const route = '/learn/docker-container-workflow';
const id = 'docker-compose-config-proof';
const title = 'مختبر Compose: متغير استبدال القالب مش بالضرورة متغير داخل الحاوية';

for (const javaScriptEnabled of [true, false]) {
  test(`Compose config reader at 320px (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto(route + '#' + id);
      const lab = page.getByRole('region', { name: title, exact: true });
      await expect(lab.getByRole('heading')).toBeFocused();
      const source = await lab.locator('pre code').textContent();
      expect(source).toContain('${LAB_PORT:?set LAB_PORT}');
      expect(source).toContain('env_file: [container.env]');
      expect(source).toContain('"config", *flags');
      const parse = spawnSync('python3', ['-I','-c','import ast,sys; ast.parse(sys.stdin.read())'], {
        input: source!, env: { NODE_ENV: 'test', PATH: process.env.PATH! }, encoding: 'utf8', timeout: 5000,
      });
      expect(parse.status, parse.stderr).toBe(0);
      const summary = lab.locator('summary');
      expect((await summary.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await summary.press('Enter');
      await expect(summary).toBeFocused();
      await expect(lab.locator('details')).toContainText('المضيف 8181 بدل 8081');
      await expect(lab.locator('details')).toContainText('غير محقون تلقائيًا');
      await expect(lab).toContainText('الإخراج الكامل قد يكشف متغيرات وأسرارًا');
      await expect(lab).toContainText('لا build ولا pull ولا up');
      if (javaScriptEnabled) {
        await context.grantPermissions(['clipboard-read','clipboard-write']);
        await lab.getByRole('button', { name: 'نسخ مختبر تحقق Compose' }).press('Enter');
        await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe(source);
        const prompt = page.locator('.code-container').filter({ hasText: 'Prompt 4 · تجهيز بيئة التشغيل والأسرار' }).getByRole('button', { name: 'نسخ البرومبت', exact: true });
        await prompt.press('Enter');
        await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toContain('لا تضف Redis إلا إذا اعتمدنا قرار الموضوع 48');
      }
      await lab.getByRole('link', { name: 'ارجع لنفس المثال في فهرس الدرس' }).press('Enter');
      await expect(page.locator('#reader-example-index-link-' + id)).toBeFocused();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally { await context.close(); }
  });
}

test('execute rendered Compose configuration-only lab with a real standalone CLI', async ({ page }) => {
  test.skip(!process.env.AI_COMPOSE_TEST_BIN, 'Supply a trusted standalone Docker Compose CLI to run this optional integration check.');
  await page.goto(route + '#' + id);
  const source = await page.getByRole('region', { name: title, exact: true }).locator('pre code').textContent();
  const home = mkdtempSync(join(tmpdir(), 'compose-test-home-'));
  try {
    const result = spawnSync('python3', ['-I', '-c', source!, process.env.AI_COMPOSE_TEST_BIN!], {
      env: { NODE_ENV: 'test', PATH: process.env.PATH!, HOME: home }, encoding: 'utf8', timeout: 30000,
    });
    expect(result.status, result.stderr).toBe(0);
    expect(result.stdout.trim().split('\n')).toEqual([
      'file port: 8081',
      'container env: {"LAB_MODE": "service", "LAB_RUNTIME_ONLY": "fixture"}',
      'shell port: 8181',
      'container env: {"LAB_MODE": "service", "LAB_RUNTIME_ONLY": "fixture"}',
      'missing required port: rejected',
    ]);
  } finally { rmSync(home, { recursive: true, force: true }); }
});
