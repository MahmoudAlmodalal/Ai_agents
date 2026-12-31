import { expect, test } from '@playwright/test';
import { copyFileSync, mkdirSync, readFileSync, readdirSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import {
  PRODUCTION_DRAFT_LAB_FILENAME, PRODUCTION_DRAFT_LAB_ID, PRODUCTION_DRAFT_LAB_RESOURCE,
  PRODUCTION_DRAFT_LAB_SOURCE, PRODUCTION_DRAFT_LAB_OUTPUT,
} from '../src/data/productionDraftLab';
import { PRODUCTION_DRAFT_LAB_LOOKUP, PRODUCTION_SUPPLEMENT_CATALOG } from '../src/data/productionSupplement';

const href = PRODUCTION_DRAFT_LAB_LOOKUP.href;
const filename = PRODUCTION_DRAFT_LAB_FILENAME;
const target = '#' + PRODUCTION_DRAFT_LAB_ID;

function verifyPython(path: string, cwd: string) {
  expect(readFileSync(path, 'utf8')).toBe(PRODUCTION_DRAFT_LAB_SOURCE);
  const before = readdirSync(cwd).sort();
  for (const flags of [[], ['-O']]) {
    const run = spawnSync('python3', ['-I', ...flags, path], { cwd, encoding: 'utf8', timeout: 30000 });
    expect(run.status, run.stderr).toBe(0);
    expect(run.stderr).toBe('');
    expect(run.stdout.trimEnd()).toBe(PRODUCTION_DRAFT_LAB_OUTPUT);
    for(const [old,replacement] of [
      ['if len(keys) != len(set(keys)):','if False:'],
      ['if not isinstance(pairs, ObjectPairs):','if not isinstance(pairs, list):'],
      [',\n                           parse_constant=reject_constant',''],
      ['parse_constant=reject_constant','parse_constant=reject_constant, parse_float=reject_constant'],
    ]){
      const mutant=PRODUCTION_DRAFT_LAB_SOURCE.replace(old,replacement);
      expect(mutant).not.toBe(PRODUCTION_DRAFT_LAB_SOURCE);
      const bad=spawnSync('python3',['-I',...flags,'-B','-c',mutant],{cwd,encoding:'utf8',timeout:10000});
      expect(bad.status,bad.stderr).not.toBe(0);
      expect(bad.stderr).toContain('AssertionError');
      expect(bad.stdout).not.toContain('REVIEW ONLY');
    }
    expect(readdirSync(cwd).sort()).toEqual(before);
  }
}

for (const javaScriptEnabled of [true, false]) {
  test(`actual JSON supplement validates draft contract and evidence and downloads without network (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }, testInfo) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      let downloads = 0;
      page.on('download', () => downloads++);
      await page.goto('/learn/production/16');
      const toc = page.getByRole('navigation', { name: 'داخل المحاضرة' });
      await toc.getByRole('link', { name: /مختبر إضافي: draft_source_lab.py/ }).press('Enter');
      await expect(page).toHaveURL(href);
      await expect(page.locator(target)).toBeFocused();
      const lab = page.getByRole('region', { name: 'مختبر إضافي: JSON صحيح، هل الدليل يدعم الموعد؟' });
      await expect(lab).toContainText('22 مسودة اصطناعية');
      await expect(lab).toContainText('لا يستخرج معنى النص الحر، لا يقيّم نموذجًا أو دقته');
      await lab.getByText('اقرأ كود المختبر قبل التشغيل', { exact: true }).press('Enter');
      expect(await lab.getByLabel('كود مختبر مصدر المسودة', { exact: true }).textContent()).toBe(PRODUCTION_DRAFT_LAB_SOURCE);
      await lab.getByText('قارن مع مخرجات التشغيل المتوقعة', { exact: true }).press('Enter');
      expect(await lab.getByLabel('مخرجات مختبر مصدر المسودة', { exact: true }).textContent()).toBe(PRODUCTION_DRAFT_LAB_OUTPUT);
      await expect(lab).toContainText('لا نحكم على دعم المصدر إن لم يصل فحصه');
      await expect(lab).toContainText('موعد التقرير لا يدعم موعد الشرائح');
      await expect(lab).toContainText('لا تساوي بينهم');
      await expect(lab).toContainText('نحتفظ بالأزواج أولًا، ونرفض التكرار قبل تحويلها إلى dict');
      await expect(lab).toContainText('العدد 1e400 صحيح التركيب');
      const link = lab.getByRole('link', { name: 'تنزيل مختبر مصدر المسودة: draft_source_lab.py', exact: true });
      expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      expect(downloads).toBe(0);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
      await page.evaluate(()=>document.documentElement.style.fontSize='32px');
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
      await context.setOffline(true);
      const [file] = await Promise.all([page.waitForEvent('download'), link.press('Enter')]);
      expect(file.suggestedFilename()).toBe(filename);
      const cwd = testInfo.outputPath('training');
      mkdirSync(cwd, { recursive: true });
      const path = cwd + '/' + filename;
      copyFileSync((await file.path())!, path);
      verifyPython(path, cwd);
      expect(downloads).toBe(1);
    } finally { await context.close(); }
  });
}

test('all production supplement filenames are distinct from core labs and worksheet results', async ({ page }) => {
  await page.setViewportSize({ width: 1024, height: 800 });
  await page.goto('/');
  const field = page.getByRole('searchbox', { name: 'ابحث في المواضيع' });
  const result = page.locator('#production-lecture-search-result');
  await field.fill('version_guard_lab.py');
  await expect(result).toHaveAttribute('href', '/learn/production/14#integration-version-guard-lab');
  await field.fill('assertion_reach_lab.py');
  await expect(result).toHaveAttribute('href', '/learn/production/15#qa-assertion-reach-lab');
  await field.fill('«DRAFT_SOURCE_LAB.PY»،');
  await expect(result).toHaveAttribute('href', href);
  await expect(result).toHaveAccessibleName(/مختبر إضافي للمحاضرة 16.*draft_source_lab.py/);
  await expect(page.locator('#topics article.topic-card')).toHaveCount(0);
  await field.press('Enter');
  await expect(result).toBeFocused();
  await result.press('Enter');
  await expect(page).toHaveURL(href);
  await expect(page.locator(target)).toBeFocused();
  await page.goBack();
  await expect(result).toBeFocused();
  await expect(field).toHaveValue('«DRAFT_SOURCE_LAB.PY»،');
});

for (const [path, fieldName, regionName] of [
  ['/learn/missing-draft-lab', 'اسم الدرس أو رقمه', 'دور على الدرس اللي كنت بدك تفتحه'],
  ['/templates', 'ابحث باسم المرجع أو اختصاره أو اسم الملف', 'بحث القوالب المرجعية'],
] as const) {
  test(`the exact archive path resolves Lecture 16 through ${path}`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    await page.goto(path);
    const field = page.getByRole('searchbox', { name: fieldName, exact: true });
    const region = path === '/templates' ? page.getByRole('search', { name: regionName }) : page.getByRole('region', { name: regionName });
    const link = region.getByRole('link', { name: /draft_source_lab\.py/ });
    await field.fill(PRODUCTION_DRAFT_LAB_RESOURCE.path);
    await expect(link).toHaveAttribute('href', href);
    await expect(region.getByRole('status')).toContainText('للمحاضرة 16');
    await field.press('Enter');
    await expect(link).toBeFocused();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    await link.press('Enter');
    await expect(page).toHaveURL(href);
    await expect(page.locator(target)).toBeFocused();
  });
}

test('extracted materials include the three production supplements, not extra core lab or worksheet counts', async ({ page, browser }, testInfo) => {
  await page.goto('/dashboard');
  await expect(page.getByTestId('archive-readiness')).toContainText('الحزمتان جاهزتان للتجهيز', { timeout: 30000 });
  const [archive] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'تنزيل مواد المسار فقط', exact: true }).press('Enter')]);
  const root = testInfo.outputPath('materials');
  const extract = spawnSync('python3', ['-m', 'zipfile', '-e', (await archive.path())!, root], { encoding: 'utf8' });
  expect(extract.status, extract.stderr).toBe(0);
  const manifest = JSON.parse(readFileSync(root + '/resources/availability-manifest.json', 'utf8'));
  expect(manifest.includedProductionWorksheets).toHaveLength(7);
  expect(manifest.includedLocalLabExamples).toHaveLength(56);
  expect(manifest.includedProductionSupplementLabs).toEqual(PRODUCTION_SUPPLEMENT_CATALOG.map(({ resource }) => resource));
  const path = root + '/' + PRODUCTION_DRAFT_LAB_RESOURCE.path;
  verifyPython(path, root + '/resources/production-labs');
  const context = await browser.newContext({ offline: true, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const reader = await context.newPage();
    const requests: string[] = [];
    reader.on('request', request => { if (/^https?:/.test(request.url())) requests.push(request.url()); });
    await reader.goto(pathToFileURL(root + '/index.html').href + '#production-worksheets');
    const lab = reader.getByRole('complementary', { name: 'مختبر إضافي للمحاضرة 16: عقد المسودة والمصدر' });
    const link = lab.getByRole('link', { name: 'افتح مصدر مختبر المسودة: draft_source_lab.py' });
    await expect(link).toHaveAttribute('href', './' + PRODUCTION_DRAFT_LAB_RESOURCE.path);
    const destination = pathToFileURL(path).href;
    const opened = Promise.any([
      reader.waitForEvent('download', { timeout: 6000 }).then(file => ({ file })),
      reader.waitForURL(destination, { timeout: 6000 }).then(() => ({ file: null })),
    ]);
    await link.press('Enter');
    const { file } = await opened;
    if (file) expect(readFileSync((await file.path())!, 'utf8')).toBe(PRODUCTION_DRAFT_LAB_SOURCE);
    else await expect(reader).toHaveURL(destination);
    expect(requests).toEqual([]);
  } finally { await context.close(); }
});
