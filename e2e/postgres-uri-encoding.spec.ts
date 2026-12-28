import { expect, test } from '@playwright/test';
import { spawnSync } from 'node:child_process';

const route = '/learn/postgresql-database-setup';
const id = 'postgres-uri-encoding-proof';
const title = 'تجربة: كلمة المرور فيها @ و /، لماذا يتغير معنى الرابط؟';

for (const javaScriptEnabled of [true, false]) {
  test(`PostgreSQL URI source and component encoding exercise (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto(route + '#' + id);
      const section = page.getByRole('region', { name: title, exact: true });
      await expect(section.getByRole('heading')).toBeFocused();
      await expect(section).toContainText('الرابط بعد الترميز ما زال سرًا');
      const code = await section.locator('pre code').textContent();
      expect(code).not.toBeNull();
      const run = spawnSync('python3', ['-I', '-c', code!], { env: { NODE_ENV: 'test', PATH: process.env.PATH! }, encoding: 'utf8', timeout: 5000 });
      expect(run.status, run.stderr).toBe(0);
      expect(run.stdout.trim().split('\n')).toEqual([
        'raw interpolation: mismatch', 'encoded fields: exact match', 'explicit URI: unchanged',
        'empty explicit URI: rejected', 'invalid host: rejected', 'invalid port: rejected',
      ]);
      const details = section.locator('details');
      await expect(details).not.toHaveAttribute('open', '');
      const summary = details.locator('summary');
      expect((await summary.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await summary.press('Enter');
      await expect(summary).toBeFocused();
      await expect(details).toContainText('URI فارغ موجود ليس دعوة للرجوع إلى قاعدة افتراضية');
      const config = page.locator('.code-container').filter({ hasText: 'Python · src/database/connection.py' }).locator('pre code');
      await expect(config).toContainText('"target": "Not checked"');
      await expect(config).toContainText('"source": settings.DATABASE_URI_SOURCE');
      await expect(config).not.toContainText('settings.DB_HOST');
      await section.getByRole('link', { name: 'ارجع لنفس المثال في فهرس الدرس' }).press('Enter');
      await expect(page.locator('#reader-example-index-link-' + id)).toBeFocused();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);

      await page.goto('/learn/python-backend-foundation');
      const loader = page.locator('.code-container').filter({ hasText: 'Python · src/config/settings.py' }).locator('pre code');
      const guard = 'if not __debug__:\n    raise SystemExit("Checks not run: disable -O and unset PYTHONOPTIMIZE, then rerun.")\n\n';
      expect(code!.startsWith(guard)).toBe(true);
      await expect(loader).toContainText(code!.slice(guard.length).split('from urllib.parse import unquote')[0].trim());
      await expect(loader).not.toContainText('Checks not run');
      await expect(loader).toContainText('DATABASE_URL, DATABASE_URI_SOURCE = select_database_uri(os.environ)');
      await expect(loader).not.toContainText('postgresql://{DB_USER}:{DB_PASSWORD}');
    } finally {
      await context.close();
    }
  });
}
