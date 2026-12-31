import { expect, test } from '@playwright/test';
import { copyFileSync, mkdirSync, readFileSync, readdirSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import {
  PRODUCTION_INCIDENT_LAB_FILENAME, PRODUCTION_INCIDENT_LAB_ID, PRODUCTION_INCIDENT_LAB_RESOURCE,
  PRODUCTION_INCIDENT_LAB_SOURCE, PRODUCTION_INCIDENT_LAB_OUTPUT,
} from '../src/data/productionIncidentLab';
import { PRODUCTION_INCIDENT_LAB_LOOKUP, PRODUCTION_SUPPLEMENT_CATALOG } from '../src/data/productionSupplement';

const href = PRODUCTION_INCIDENT_LAB_LOOKUP.href;
const filename = PRODUCTION_INCIDENT_LAB_FILENAME;
const target = '#' + PRODUCTION_INCIDENT_LAB_ID;

function verifyPython(path: string, cwd: string) {
  expect(readFileSync(path, 'utf8')).toBe(PRODUCTION_INCIDENT_LAB_SOURCE);
  const before = readdirSync(cwd).sort();
  for (const flags of [[], ['-O']]) {
    const run = spawnSync('python3', ['-I', ...flags, path], { cwd, encoding: 'utf8', timeout: 30000 });
    expect(run.status, run.stderr).toBe(0);
    expect(run.stderr).toBe('');
    expect(run.stdout.trimEnd()).toBe(PRODUCTION_INCIDENT_LAB_OUTPUT);
    expect(readdirSync(cwd).sort()).toEqual(before);
    for(const [from,to,diagnostic] of [
      ['check(len(ids) == len(intake), "intake must have unique IDs")','pass','duplicate intake accepted'],
      ['[(ids[0], "failure")],\n       (4, 1, 1, 1, 3, 0, 0, 0)','[(ids[0], "success")],\n       (4, 1, 1, 1, 3, 0, 0, 0)','one measured failure'],
      ['report("scoped join", current, mixed_scope,','report("scoped join", [key[1:] for key in current], [(key[1:], status) for key, status in mixed_scope],','scoped join'],
      ['report("scoped join", current, mixed_scope,','report("scoped join", [(key[0],key[2]) for key in current], [((key[0],key[2]), status) for key,status in mixed_scope],','scoped join'],
      ['intake = group_a + group_b','intake = group_a + group_b[:9]','combined groups'],
      ['outcomes = outcomes_a + outcomes_b','outcomes = outcomes_b','combined groups'],
      ['measured_rate = combined[3] / combined[2]','measured_rate = mean_rates','group rate aggregation'],
    ] as const){
      const changed=PRODUCTION_INCIDENT_LAB_SOURCE.replace(from,to);
      expect(changed).not.toBe(PRODUCTION_INCIDENT_LAB_SOURCE);
      const rejected=spawnSync('python3',['-I',...flags,'-c',changed],{cwd,encoding:'utf8',timeout:30000});
      expect(rejected.status).not.toBe(0);
      expect(rejected.stderr).toContain('AssertionError');
      expect(rejected.stderr).toContain(diagnostic);
      expect(rejected.stdout).not.toContain('TRAINING ONLY: unknown outcomes remain unknown');
      expect(readdirSync(cwd).sort()).toEqual(before);
    }
  }
}

for (const javaScriptEnabled of [true, false]) {
  test(`actual incident supplement reconciles independently known outcomes and downloads without network (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }, testInfo) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      let downloads = 0;
      page.on('download', () => downloads++);
      await page.goto('/learn/production/19');
      const toc = page.getByRole('navigation', { name: 'داخل المحاضرة' });
      await toc.getByRole('link', { name: /مختبر إضافي: incident_coverage_lab.py/ }).press('Enter');
      await expect(page).toHaveURL(href);
      await expect(page.locator(target)).toBeFocused();
      const lab = page.getByRole('region', { name: 'مختبر إضافي: التغطية ونسبة الفشل من نفس المحاولات' });
      await expect(lab).toContainText('خمس عشرة حالة اصطناعية');
      await expect(lab).toContainText('لا يوجد اتصال بمراقبة حيّة');
      await lab.getByText('اقرأ كود المختبر قبل التشغيل', { exact: true }).press('Enter');
      expect(await lab.getByLabel('كود مختبر تغطية الحادث', { exact: true }).textContent()).toBe(PRODUCTION_INCIDENT_LAB_SOURCE);
      await lab.getByText('قارن مع مخرجات التشغيل المتوقعة', { exact: true }).press('Enter');
      expect(await lab.getByLabel('مخرجات مختبر تغطية الحادث', { exact: true }).textContent()).toBe(PRODUCTION_INCIDENT_LAB_OUTPUT);
      await expect(lab).toContainText('0 فشل من 60 مقاسة، 40 مجهولة');
      await expect(lab).toContainText('العدد الخام ما بيثبت التطابق');
      await expect(lab).toContainText('لا تستنتج نجاحها من محاولة شبكة');
      await expect(lab).toContainText('الفشل المقاس غير قابل للحساب (0 من 0)');
      await expect(lab).toContainText('الفشل المقاس 100% من محاولة مقاسة واحدة');
      await expect(lab).toContainText('نوقف حساب المقام');
      await expect(lab).toContainText('لا نستنتج من إعادة استخدام المعرّف أن العملية نفسها انتهت');
      await expect(lab).toContainText('النطاق الممكن من 1% إلى 91%');
      const link = lab.getByRole('link', { name: 'تنزيل مختبر تغطية الحادث: incident_coverage_lab.py', exact: true });
      expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      expect(downloads).toBe(0);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
      await page.evaluate(() => {document.documentElement.style.fontSize='32px';});
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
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
  await field.fill('draft_source_lab.py');
  await expect(result).toHaveAttribute('href', '/learn/production/16#draft-source-validation-lab');
  await field.fill('clean_guide_lab.py');
  await expect(result).toHaveAttribute('href', '/learn/production/17#clean-start-guide-lab');
  await field.fill('rollback_compatibility_lab.py');
  await expect(result).toHaveAttribute('href', '/learn/production/18#release-rollback-compatibility-lab');
  await field.fill('«INCIDENT_COVERAGE_LAB.PY»،');
  await expect(result).toHaveAttribute('href', href);
  await expect(result).toHaveAccessibleName(/مختبر إضافي للمحاضرة 19.*incident_coverage_lab.py/);
  await expect(page.locator('#topics article.topic-card')).toHaveCount(0);
  await field.press('Enter');
  await expect(result).toBeFocused();
  await result.press('Enter');
  await expect(page).toHaveURL(href);
  await expect(page.locator(target)).toBeFocused();
  await page.goBack();
  await expect(result).toBeFocused();
  await expect(field).toHaveValue('«INCIDENT_COVERAGE_LAB.PY»،');
});

for (const [path, fieldName, regionName] of [
  ['/learn/missing-incident-lab', 'اسم الدرس أو رقمه', 'دور على الدرس اللي كنت بدك تفتحه'],
  ['/templates', 'ابحث باسم المرجع أو اختصاره أو اسم الملف', 'بحث القوالب المرجعية'],
] as const) {
  test(`the exact archive path resolves Lecture 19 through ${path}`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    await page.goto(path);
    const field = page.getByRole('searchbox', { name: fieldName, exact: true });
    const region = path === '/templates' ? page.getByRole('search', { name: regionName }) : page.getByRole('region', { name: regionName });
    const link = region.getByRole('link', { name: /incident_coverage_lab\.py/ });
    await field.fill(PRODUCTION_INCIDENT_LAB_RESOURCE.path);
    await expect(link).toHaveAttribute('href', href);
    await expect(region.getByRole('status')).toContainText('للمحاضرة 19');
    await field.press('Enter');
    await expect(link).toBeFocused();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    await link.press('Enter');
    await expect(page).toHaveURL(href);
    await expect(page.locator(target)).toBeFocused();
  });
}

test('both archives keep the incident lab exact, with no extra core lab or worksheet counts', async ({ page, browser }, testInfo) => {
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
  const path = root + '/' + PRODUCTION_INCIDENT_LAB_RESOURCE.path;
  verifyPython(path, root + '/resources/production-labs');
  const [personal] = await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:'تنزيل الحزمة مع سجلاتي',exact:true}).press('Enter')]);
  const personalRoot=testInfo.outputPath('personal');
  const unpacked=spawnSync('python3',['-m','zipfile','-e',(await personal.path())!,personalRoot],{encoding:'utf8'});
  expect(unpacked.status,unpacked.stderr).toBe(0);
  const personalManifest=JSON.parse(readFileSync(personalRoot+'/resources/availability-manifest.json','utf8'));
  expect(personalManifest.includedProductionSupplementLabs).toEqual(manifest.includedProductionSupplementLabs);
  verifyPython(personalRoot+'/'+PRODUCTION_INCIDENT_LAB_RESOURCE.path,personalRoot+'/resources/production-labs');
  for(const archiveRoot of [root,personalRoot]){
    const worksheet=readFileSync(archiveRoot+'/resources/production-worksheets/runbook.md','utf8');
    expect(worksheet).toContain('إذا جمعت نسب الفشل لمجموعات متفاوتة التغطية: [تعريف الفشل');
    expect(worksheet).not.toContain('mean of group rates=50.0%');
  }
  const context = await browser.newContext({ offline: true, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const reader = await context.newPage();
    const requests: string[] = [];
    reader.on('request', request => { if (/^https?:/.test(request.url())) requests.push(request.url()); });
    await reader.goto(pathToFileURL(root + '/index.html').href + '#production-worksheets');
    const lab = reader.getByRole('complementary', { name: 'مختبر إضافي للمحاضرة 19: تغطية القياس' });
    const link = lab.getByRole('link', { name: 'افتح مصدر مختبر تغطية الحادث: incident_coverage_lab.py' });
    await expect(link).toHaveAttribute('href', './' + PRODUCTION_INCIDENT_LAB_RESOURCE.path);
    const destination = pathToFileURL(path).href;
    const opened = Promise.any([
      reader.waitForEvent('download', { timeout: 6000 }).then(file => ({ file })),
      reader.waitForURL(destination, { timeout: 6000 }).then(() => ({ file: null })),
    ]);
    await link.press('Enter');
    const { file } = await opened;
    if (file) expect(readFileSync((await file.path())!, 'utf8')).toBe(PRODUCTION_INCIDENT_LAB_SOURCE);
    else await expect(reader).toHaveURL(destination);
    expect(requests).toEqual([]);
  } finally { await context.close(); }
});
