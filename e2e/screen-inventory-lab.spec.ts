import { expect, test } from '@playwright/test';
import { spawnSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const route = '/learn/screen-inventory';
const anchor = 'screen-inventory-local-lab';
const title = 'مختبر محلي: هل جرد الشاشة يغطي الإجراء دون شروط مخترعة؟';

for (const javaScriptEnabled of [true, false]) {
  test(`Screen inventory contract lab is readable from the exact index (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto(route);
      const index = page.locator('#reader-example-index');
      await index.press('Enter');
      await index.locator('..').getByRole('link', { name: title, exact: true }).press('Enter');
      await expect(page).toHaveURL(route + '#' + anchor);
      await expect(page.locator('#' + anchor)).toBeFocused();
      const example = page.getByRole('region', { name: title, exact: true });
      await expect(example).toContainText('لا شاشة جديدة لتسجيل الصورة');
      await expect(example).toContainText('ليست أسماء API أو قاعدة بيانات معتمدة');
      const code = example.locator('pre code');
      await expect(code).toBeVisible();
      await expect(code).toContainText('fields - required');
      await expect(example).toContainText('إذا تغير القرار فعلاً حدّث العقد ومصدره');
      await expect(example).toContainText('راجع شكل الجرد قبل مقارنة الحقول');
      await expect(example).toContainText('تُخفي التكرار');
      if (javaScriptEnabled) {
        await context.grantPermissions(['clipboard-read', 'clipboard-write']);
        await example.getByRole('button', { name: 'نسخ مختبر عقد الشاشة' }).press('Enter');
        await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe(await code.textContent());
      }
      await example.getByRole('link', { name: 'ارجع لنفس المثال في فهرس الدرس' }).press('Enter');
      await expect(page.locator('#reader-example-index-link-' + anchor)).toBeFocused();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
    }
  });
}

test('the actual extracted Screen inventory lab checks scoped data and conditional outcomes', async ({ page, browser }, testInfo) => {
  await page.goto('/dashboard');
  const [archive] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: 'تنزيل مواد المسار فقط', exact: true }).click(),
  ]);
  const root = testInfo.outputPath('screen-archive');
  const extracted = spawnSync('python3', ['-m', 'zipfile', '-e', await archive.path(), root], { encoding: 'utf8' });
  expect(extracted.status, extracted.stderr).toBe(0);
  const context = await browser.newContext({ offline: true, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const reader = await context.newPage();
    await reader.goto(pathToFileURL(root + '/course/topics/screen-inventory/lesson.html').href + '#' + anchor);
    const section = reader.getByRole('region', { name: title, exact: true });
    const code = await section.locator('pre code').textContent();
    expect(code).toContain('fields - required');
    const directory = testInfo.outputPath('training');
    mkdirSync(directory, { recursive: true });
    const filename = directory + '/screen_inventory_lab.py';
    const run = (source: string) => {
      writeFileSync(filename, source, 'utf8');
      return spawnSync('python3', [filename], { cwd: directory, encoding: 'utf8', timeout: 5000, env: { NODE_ENV: 'test', PATH: process.env.PATH!, HOME: directory, PYTHONNOUSERSITE: '1' } });
    };
    const result = run(code!);
    expect(result.status, result.stderr).toBe(0);
    expect(result.stdout.trim().split('\n')).toEqual([
      'sound draft-aligned implementation-test=not-run',
      'damaged draft-aligned implementation-test=not-run',
      'missing-damage missing-data implementation-test=not-run',
      'required-photo unapproved-required-data implementation-test=not-run',
      'photo-assumed photo-decision-unconfirmed implementation-test=not-run',
      'invented-route route-mismatch implementation-test=not-run',
      'wrong-role role-mismatch implementation-test=not-run',
      'wrong-action action-mismatch implementation-test=not-run',
      'no-source source-unconfirmed implementation-test=not-run',
      'wrong-source source-mismatch implementation-test=not-run',
      'unknown-inspection inspection-unconfirmed implementation-test=not-run',
      'wrong-result result-mismatch implementation-test=not-run',
      'wrong-stock stock-effect-mismatch implementation-test=not-run',
      'missing-row invalid-row implementation-test=not-run',
      'absent-data data-unconfirmed implementation-test=not-run',
      'null-data data-unconfirmed implementation-test=not-run',
      'empty-data missing-data implementation-test=not-run',
      'map-data invalid-data-list implementation-test=not-run',
      'text-data invalid-data-list implementation-test=not-run',
      'nested-data invalid-data-list implementation-test=not-run',
      'blank-field invalid-data-list implementation-test=not-run',
      'padded-field invalid-data-list implementation-test=not-run',
      'duplicate-field duplicate-data implementation-test=not-run',
      'blank-source source-unconfirmed implementation-test=not-run',
      'invalid-source source-invalid implementation-test=not-run',
    ]);
    for (const [from, to, failure] of [
      ['if not isinstance(row, dict):', 'if False:', 'AttributeError'],
      ['if data is None:', 'if False:', "AssertionError: ('absent-data'"],
      ['if not isinstance(data, list) or any(', 'if False and any(', "AssertionError: ('map-data'"],
      ['if len(data) != len(set(data)):', 'if False:', "AssertionError: ('duplicate-field'"],
      ['if source is None or (isinstance(source, str) and not source.strip()):', 'if source is None:', "AssertionError: ('blank-source'"],
      ['if fields - required:', 'if False:', "AssertionError: ('required-photo'"],
      ['required = DATA | ({"damageNote"} if inspection == "damaged" else set())', 'required = DATA', "AssertionError: ('damaged'"],
      ['if row.get(key) != BASE[key]:', 'if key != "role" and row.get(key) != BASE[key]:', "AssertionError: ('wrong-role'"],
      ['if inspection not in ("sound", "damaged"):', 'if False:', "AssertionError: ('unknown-inspection'"],
      ['if row.get("stockEffect") != stock:', 'if False:', "AssertionError: ('wrong-stock'"],
    ]) {
      const edited = code!.replace(from, to);
      expect(edited).not.toBe(code);
      const rejected = run(edited);
      expect(rejected.status).not.toBe(0);
      expect(rejected.stderr).toContain(failure);
    }
    await section.getByRole('link', { name: 'ارجع لنفس المثال في فهرس هذا الملف' }).press('Enter');
    await expect(reader.locator('#archive-example-link-' + anchor)).toBeFocused();
    expect(await reader.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});
