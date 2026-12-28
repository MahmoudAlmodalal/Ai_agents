import { expect, test } from '@playwright/test';
import { spawnSync } from 'node:child_process';

const route = '/learn/python-backend-foundation';
const id = 'python-runtime-mode-proof';
const title = 'تجربة: كلمة False كنص، هل تطفئ وضع DEBUG فعلًا؟';
const outputs = [
  "bool('False'): True", 'missing-mode reject', "local-default-debug accept ('development', False)",
  "local-debug accept ('development', True)", "prod-off accept ('production', False)",
  'prod-on reject', 'mode-typo reject', 'debug-typo reject', 'blank-debug reject', "normalized accept ('test', False)",
];

for (const javaScriptEnabled of [true, false]) {
  test(`runtime mode validation uses the exact parser from the configuration example (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, viewport: { width: 320, height: 800 }, javaScriptEnabled });
    try {
      const page = await context.newPage();
      await page.goto(route + '#' + id);
      const section = page.getByRole('region', { name: title, exact: true });
      await expect(section.getByRole('heading')).toBeFocused();
      const code = await section.locator('pre code').textContent();
      expect(code).not.toBeNull();
      // The assertion-dependent training harness has a guard; the reusable
      // application parser deliberately keeps its explicit validation only.
      const guard = 'if not __debug__:\n    raise SystemExit("Checks not run: disable -O and unset PYTHONOPTIMIZE, then rerun.")\n\n';
      expect(code!.startsWith(guard)).toBe(true);
      const parser = code!.slice(guard.length).split('print("bool')[0].trim();
      const loader = page.locator('.code-container').filter({ hasText: 'Python · src/config/settings.py' }).locator('pre code');
      await expect(loader).toContainText(parser);
      await expect(loader).not.toContainText('Checks not run');
      await expect(loader).toContainText('ENVIRONMENT, DEBUG = read_runtime_mode(os.environ)');
      await expect(loader).toContainText('override=False');
      await expect(loader).toContainText('Provide an explicit DATABASE_URL for production');
      const executed = spawnSync('python3', ['-I', '-c', code!], {
        encoding: 'utf8', env: { NODE_ENV: 'test', PATH: process.env.PATH! }, timeout: 5000,
      });
      expect(executed.status, executed.stderr).toBe(0);
      expect(executed.stdout.trim().split('\n')).toEqual(outputs);
      const details = section.locator('details');
      await expect(details).not.toHaveAttribute('open', '');
      const summary = details.locator('summary');
      expect((await summary.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await summary.press('Enter');
      await expect(summary).toBeFocused();
      await expect(details).toContainText('لا تستنتج الوضع الفعلي من قراءة الملف وحده');
      await expect(section.getByRole('link', { name: /راجع طريقة التحقق/ })).toHaveAttribute('href', '/learn/postgresql-database-setup#postgres-target-check');
      await section.getByRole('link', { name: 'ارجع لنفس المثال في فهرس الدرس' }).press('Enter');
      await expect(page).toHaveURL(route + '#reader-example-index-link-' + id);
      await expect(page.locator('#reader-example-index-link-' + id)).toBeFocused();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
    }
  });
}
