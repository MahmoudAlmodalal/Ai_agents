import { PRODUCTION_SUPPLEMENT_CATALOG } from '../src/data/productionSupplement';
import { expect, test } from '@playwright/test';
import { copyFileSync, mkdirSync, readFileSync, readdirSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import {
  PRODUCTION_VERSION_LAB_FILENAME, PRODUCTION_VERSION_LAB_ID, PRODUCTION_VERSION_LAB_OUTPUT,
  PRODUCTION_VERSION_LAB_RESOURCE, PRODUCTION_VERSION_LAB_SOURCE,
} from '../src/data/productionVersionLab';

function verifyPython(path: string, cwd: string) {
  const before = readdirSync(cwd).sort();
  expect(readFileSync(path, 'utf8')).toBe(PRODUCTION_VERSION_LAB_SOURCE);
  const run = spawnSync('python3', ['-I', path], { cwd, encoding: 'utf8', timeout: 30000 });
  expect(run.status, run.stderr).toBe(0);
  expect(run.stderr).toBe('');
  expect(run.stdout.trimEnd()).toBe(PRODUCTION_VERSION_LAB_OUTPUT);
  const mutations = [
    ['sql += " AND generation=?"\n            args += (original[0],)', 'sql += " AND generation=?"\n            args += (recreated[0],)', 'generation guard'],
    ['recreated[3], recreated[0]', 'recreated[3], original[0]', 'new generation control'],
    ['if advance_version:\n            sql += ", version=version+1"', 'if False:\n            sql += ", version=version+1"', 'alternate writer token'],
    ['rows = save_title(db, "Old draft", before[2])','rows = save_title(db, "Old draft", current[2])','stale draft rejected'],
  ] as const;
  for (const [original, changed, diagnostic] of mutations) {
    expect(PRODUCTION_VERSION_LAB_SOURCE.split(original)).toHaveLength(2);
    for (const flags of [[], ['-O']]) {
      const mutated = spawnSync('python3', ['-I', ...flags, '-c', PRODUCTION_VERSION_LAB_SOURCE.replace(original, changed)], { cwd, encoding: 'utf8', timeout: 30000 });
      expect(mutated.status, mutated.stderr).not.toBe(0);
      expect(mutated.stderr).toContain('AssertionError');
      expect(mutated.stderr).toContain(diagnostic);
    }
  }
  expect(readdirSync(cwd).sort()).toEqual(before);
}

for (const javaScriptEnabled of [true, false]) {
  test(`version-guard companion is a deliberate native download and runs actual in-memory SQL (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }, testInfo) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      let downloads = 0;
      page.on('download', () => downloads++);
      await page.goto('/learn/production/14#' + PRODUCTION_VERSION_LAB_ID);
      const lab = page.getByRole('region', { name: 'مختبر إضافي: افحص إصدار السجل فعليًا في SQLite' });
      await expect(lab).toBeVisible();
      await expect(lab).toContainText('مكتبة');
      await expect(lab).toContainText('لا يختبر ردود HTTP، الصلاحيات، طلبين متزامنين أو قاعدة مشروعك');
      await expect(lab).toContainText('مش واحد من مختبرات المواضيع ولا قالب توثيق');
      await expect(lab.locator('#' + PRODUCTION_VERSION_LAB_ID)).toBeVisible();
      const code = lab.getByText('اقرأ كود المختبر قبل التشغيل', { exact: true });
      await code.press('Enter');
      const source = lab.getByLabel('كود مختبر إصدار السجل', { exact: true });
      expect(await source.textContent()).toBe(PRODUCTION_VERSION_LAB_SOURCE);
      const output = lab.getByText('قارن مع المخرجات المتوقعة', { exact: true });
      await output.press('Enter');
      expect(await lab.getByLabel('المخرجات المتوقعة لاختبار الإصدار', { exact: true }).textContent()).toBe(PRODUCTION_VERSION_LAB_OUTPUT);
      await expect(lab).toContainText('إضافة هوية إنشاء ثابتة');
      await expect(lab).toContainText('لا تحتاج بالضرورة حقل generation إضافيًا');
      await expect(lab).toContainText('كل مسار يغيّر قيمة محمية يحدّث الإصدار');
      const link = lab.getByRole('link', { name: 'تنزيل مختبر الإصدار: version_guard_lab.py', exact: true });
      expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      expect(downloads).toBe(0);
      await context.setOffline(true);
      const [file] = await Promise.all([page.waitForEvent('download'), link.press('Enter')]);
      expect(file.suggestedFilename()).toBe(PRODUCTION_VERSION_LAB_FILENAME);
      await expect(link).toBeFocused();
      const cwd = testInfo.outputPath('training');
      mkdirSync(cwd, { recursive: true });
      const path = `${cwd}/${PRODUCTION_VERSION_LAB_FILENAME}`;
      copyFileSync((await file.path())!, path);
      verifyPython(path, cwd);
      expect(downloads).toBe(1);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
      await page.evaluate(()=>{document.documentElement.style.fontSize='32px';});
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    } finally { await context.close(); }
  });
}

test('extracted materials preserve the production supplementary Python lab separately from the 7 worksheets and 56 core labs', async ({ page, browser }, testInfo) => {
  await page.goto('/dashboard');
  await expect(page.getByTestId('archive-readiness')).toContainText('الحزمتان جاهزتان للتجهيز', { timeout: 30000 });
  const [archive] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'تنزيل مواد المسار فقط', exact: true }).press('Enter')]);
  const root = testInfo.outputPath('materials');
  const extracted = spawnSync('python3', ['-m', 'zipfile', '-e', (await archive.path())!, root], { encoding: 'utf8' });
  expect(extracted.status, extracted.stderr).toBe(0);
  const manifest = JSON.parse(readFileSync(root + '/resources/availability-manifest.json', 'utf8'));
  expect(manifest.includedProductionWorksheets).toHaveLength(7);
  expect(manifest.includedLocalLabExamples).toHaveLength(56);
  expect(manifest.includedProductionSupplementLabs).toEqual(PRODUCTION_SUPPLEMENT_CATALOG.map(({ resource }) => resource));
  const path = root + '/' + PRODUCTION_VERSION_LAB_RESOURCE.path;
  verifyPython(path, root + '/resources/production-labs');
  expect(readFileSync(root+'/resources/production-worksheets/integration-review.md','utf8')).toContain('إذا تغيرت قيمة محمية من مسار كتابة مختلف: [مرجع عقد الإصدار');
  const context = await browser.newContext({ offline: true, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const reader = await context.newPage();
    const requests: string[] = [];
    reader.on('request', request => { if (/^https?:/.test(request.url())) requests.push(request.url()); });
    await reader.goto(pathToFileURL(root + '/index.html').href + '#production-worksheets');
    const region = reader.getByRole('complementary', { name: 'مختبر إضافي للمحاضرة 14: إصدار السجل' });
    const link = region.getByRole('link', { name: 'افتح مصدر مختبر الإصدار: version_guard_lab.py' });
    expect(await link.getAttribute('href')).toBe('./' + PRODUCTION_VERSION_LAB_RESOURCE.path);
    expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    const destination = pathToFileURL(path).href;
    const opened = Promise.any([
      reader.waitForEvent('download', { timeout: 6000 }).then(file => ({ file })),
      reader.waitForURL(destination, { timeout: 6000 }).then(() => ({ file: null })),
    ]);
    await link.press('Enter');
    const { file } = await opened;
    if (file) expect(readFileSync((await file.path())!, 'utf8')).toBe(PRODUCTION_VERSION_LAB_SOURCE);
    else await expect(reader).toHaveURL(destination);
    expect(requests).toEqual([]);
  } finally { await context.close(); }
});
