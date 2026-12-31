import { expect, test } from '@playwright/test';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const slug = 'database-performance-engineering';
const route = '/learn/' + slug;
const id = 'db-literal-like-proof';
const title = 'مختبر البحث: القيمة وصلت كمعامل، ليش الرمز % رجّع كل النتائج؟';
const run = (source: string) => spawnSync('python3', ['-I', '-c', source], {
  env: { NODE_ENV: 'test', PATH: process.env.PATH! }, encoding: 'utf8', timeout: 10000,
});

function verify(source: string) {
  const result = run(source);
  expect(result.status, result.stderr).toBe(0);
  expect(result.stderr).toBe('');
  expect(result.stdout.trim().split('\n')).toEqual([
    'percent: pattern=[1, 2, 3, 4, 5, 6, 7, 8, 10, 11, 12] literal=[1, 8, 11, 12]',
    'underscore: pattern=[1, 2, 3, 4, 5, 6, 7, 8, 10, 11, 12] literal=[3, 10, 12]',
    'prefix and symbol: pattern=[3, 4] literal=[3]',
    'escape char: pattern=[5, 10, 11] literal=[5, 10, 11]',
    'escape and underscore: pattern=[5, 10, 11] literal=[10]',
    'text and percent: pattern=[1, 2, 12] literal=[1, 12]',
    'apostrophe: pattern=[7] literal=[7]',
    'missing: pattern=[] literal=[]',
    'empty: pattern=[] literal=[]',
    'mixed symbols after insert: pattern=[5, 10, 11, 13] literal=[13]',
    'case / Camera: LIKE=[14, 15] instr=[14]',
    'case / Écran: LIKE=[16] instr=[16]',
    'case / أداة: LIKE=[18] instr=[18]',
    'case / أداة: LIKE=[19] instr=[19]',
    'NFC: each Arabic form matches [18, 19]; originals unchanged',
    'SQLite fixture only; performance and product tests NOT RUN',
  ]);
  for (const [from, to, diagnostic] of [
    ['.replace("%", "!%")', '', "AssertionError: ('literal', 'percent'"],
    ['.replace("_", "!_")', '', "AssertionError: ('literal', 'underscore'"],
    ['.replace("!", "!!")', '', "AssertionError: ('literal', 'escape char'"],
    [`(" ESCAPE '!'" if literal else "")`, '""', "AssertionError: ('literal', 'percent'"],
    ['instr(label, ?) > 0',`label LIKE '%' || ? || '%'`,'AssertionError'],
    ['instr(nfc(label), ?) > 0','instr(label, ?) > 0','NFC policy'],
    ['(nfc(query),)','(query,)','NFC policy'],
  ]) {
    const changed = source.replace(from, to);
    expect(changed).not.toBe(source);
    const bad = run(changed);
    expect(bad.status).not.toBe(0);
    expect(bad.stderr).toContain(diagnostic);
  }
}

for (const javaScriptEnabled of [true, false]) {
  test('actual SQLite bound parameters preserve literal LIKE search only with explicit escaping (scripts ' + javaScriptEnabled + ')', async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto(route + '#' + id);
      const lab = page.getByRole('region', { name: title, exact: true });
      await expect(lab.getByRole('heading')).toBeFocused();
      const source = (await lab.locator('pre code').textContent())!;
      verify(source);
      const summary = lab.locator('summary');
      expect((await summary.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await summary.press('Enter');
      await expect(lab.locator('details')).toContainText('السجل 9 اسمه NULL');
      await expect(lab.locator('details')).toContainText('تظهر نتيجة حرفية واحدة لهذا النص المركب');
      await expect(lab).toContainText('لم نقس الأداء أو نفحص قاعدة حقيقية');
      await expect(lab.locator('details')).toContainText('NFC، نطبّق التطبيع على الاسم والكلمة معًا');
      if (javaScriptEnabled) {
        await context.grantPermissions(['clipboard-read', 'clipboard-write']);
        await lab.getByRole('button', { name: 'نسخ مختبر البحث الحرفي' }).press('Enter');
        await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe(source);
      }
      await lab.getByRole('link', { name: 'ارجع لنفس المثال في فهرس الدرس' }).press('Enter');
      await expect(page.locator('#reader-example-index-link-' + id)).toBeFocused();
      await lab.getByRole('link', { name: 'راجع فحص الفهرس بعد تثبيت صحة النتائج' }).press('Enter');
      await expect(page.locator('#db-index-plan-proof')).toBeFocused();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
    }
  });
}

test('both extracted archives preserve bound literal LIKE search and scope', async ({ page, browser }, testInfo) => {
  await page.goto(route + '#' + id);
  const source = (await page.getByRole('region', { name: title, exact: true }).locator('pre code').textContent())!;
  await page.goto('/dashboard');
  await expect(page.getByTestId('archive-readiness')).toContainText('الحزمتان جاهزتان للتجهيز', { timeout: 30000 });
  const context = await browser.newContext({ offline: true, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const reader = await context.newPage();
    const network: string[] = [];
    reader.on('request', request => { if (/^https?:/.test(request.url())) network.push(request.url()); });
    for (const [label, kind] of [['تنزيل مواد المسار فقط','materials'], ['تنزيل الحزمة مع سجلاتي','personal']] as const) {
      const [file] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: label, exact: true }).press('Enter')]);
      const root = testInfo.outputPath(kind);
      const unpack = spawnSync('python3', ['-m','zipfile','-e',await file.path(),root], { encoding: 'utf8' });
      expect(unpack.status, unpack.stderr).toBe(0);
      const folder = root + '/course/topics/' + slug + '/';
      await reader.goto(pathToFileURL(folder + 'lesson.html').href);
      const entry = reader.locator('#archive-example-link-' + id);
      await entry.press('Enter');
      const lab = reader.getByRole('region', { name: title, exact: true });
      await expect(lab.getByRole('heading')).toBeFocused();
      const actual = (await lab.locator('pre code').textContent())!;
      expect(actual).toBe(source);
      verify(actual);
      await lab.locator(':scope > details > summary').press('Enter');
      await expect(lab).toContainText('السجل 9 اسمه NULL');
      expect(readFileSync(folder + 'learning-summary.md', 'utf8')).toContain('NFC على الاسم والكلمة معًا');
      expect(readFileSync(folder + 'rubric-evidence-' + slug + '.md', 'utf8')).toContain('لم يُفحص بعد');
      await lab.getByRole('link', { name: 'ارجع لنفس المثال في فهرس هذا الملف' }).press('Enter');
      await expect(entry).toBeFocused();
      expect(await reader.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
      expect(network).toEqual([]);
    }
  } finally {
    await context.close();
  }
});
