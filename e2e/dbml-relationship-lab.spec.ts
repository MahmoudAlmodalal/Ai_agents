import { expect, test } from '@playwright/test';
import { spawnSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const route = '/learn/dbml-dbdiagram-io';
const anchor = 'dbml-relationship-local-lab';
const title = 'مختبر محلي: التصدير نجح، هل المفتاح الأجنبي صحيح؟';

for (const javaScriptEnabled of [true, false]) {
  test(`DBML relationship lab opens from the exact index (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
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
      await expect(lab).toContainText('سياسة الاحتفاظ والصلاحيات تحتاج قرارًا مستقلًا');
      await expect(lab).toContainText('@dbml/core@13.1.1');
      await expect(lab).toContainText('عرض المخطط وتوليد رابطه وتشغيل SQL أو migrations');
      const code = lab.locator('pre code');
      await expect(code).toBeVisible();
      await expect(code).toContainText('exporter.export(dbml, "postgres")');
      if (javaScriptEnabled) {
        await context.grantPermissions(['clipboard-read', 'clipboard-write']);
        await lab.getByRole('button', { name: 'نسخ مختبر علاقات DBML' }).press('Enter');
        await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe(await code.textContent());
      }
      await lab.getByRole('link', { name: 'ارجع لنفس المثال في فهرس الدرس' }).press('Enter');
      await expect(page.locator('#reader-example-index-link-' + anchor)).toBeFocused();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally { await context.close(); }
  });
}

test('the extracted DBML relationship lab really exports SQL and detects incorrect constraints', async ({ page, browser }, testInfo) => {
  await page.goto('/dashboard');
  const [archive] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: 'تنزيل مواد المسار فقط', exact: true }).click(),
  ]);
  const root = testInfo.outputPath('dbml-archive');
  const extracted = spawnSync('python3', ['-m', 'zipfile', '-e', await archive.path(), root], { encoding: 'utf8' });
  expect(extracted.status, extracted.stderr).toBe(0);
  const context = await browser.newContext({ offline: true, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const reader = await context.newPage();
    await reader.goto(pathToFileURL(root + '/course/topics/dbml-dbdiagram-io/lesson.html').href + '#' + anchor);
    const lab = reader.getByRole('region', { name: title, exact: true });
    const code = (await lab.locator('pre code').textContent())!;
    const directory = testInfo.outputPath('training');
    mkdirSync(directory, { recursive: true });
    const filename = directory + '/dbml_relation_lab.cjs';
    const run = (source: string) => {
      writeFileSync(filename, source, 'utf8');
      return spawnSync(process.execPath, [filename], {
        cwd: directory, encoding: 'utf8', timeout: 30000,
        env: { NODE_ENV: 'test', PATH: process.env.PATH!, HOME: directory, NODE_PATH: resolve('node_modules') },
      });
    };
    const good = run(code);
    expect(good.status, good.stderr).toBe(0);
    const lines = good.stdout.trim().split('\n');
    expect(lines.filter(line => line.includes('database-test=not-run'))).toEqual([
      'A-correct matches-training-rule database-test=not-run',
      'B-wrong-target wrong-target database-test=not-run',
      'C-no-fk missing-fk database-test=not-run',
      'D-nullable nullable-student database-test=not-run',
      'E-cascade wrong-delete-policy database-test=not-run',
      'F-missing-column export-rejected database-test=not-run',
      'G-broken-syntax export-rejected database-test=not-run',
    ]);
    expect(good.stdout).toContain('REFERENCES "equipment" ("id") ON DELETE RESTRICT');
    expect(good.stdout).toContain('REFERENCES "users" ("id") ON DELETE CASCADE');
    expect(good.stdout).toContain('D-nullable nullable-student database-test=not-run\n  "user_id" uuid\n');
    expect(good.stdout).toContain("Column 'missing' does not exist");
    for (const [from, to, failure] of [
      ['!relationship.includes(\'REFERENCES "users" ("id")\')', 'false', 'B-wrong-target'],
      ['!sql.includes(\'"user_id" uuid NOT NULL\')', 'false', 'D-nullable'],
      ['!relationship.startsWith(expectedRef)', 'false', 'E-cascade'],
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
