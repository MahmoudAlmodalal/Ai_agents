import { expect, test } from '@playwright/test';
import { spawnSync } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { getTopicLearningContent } from '../src/lib/learningContent';

const route = '/learn/state-diagram';
const anchor = 'state-transition-local-lab';
const title = 'مختبر محلي: هل الحالة النهائية تثبت صحة الانتقالات؟';

for (const javaScriptEnabled of [true, false]) {
  test(`State transition history lab is readable from the exact index (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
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
      await expect(example).toContainText('صحة آخر حالة وحدها لا تثبت صحة المسار');
      await expect(example).toContainText('هذا ليس سجل BorrowHub حقيقيًا');
      const code = example.locator('pre code');
      await expect(code).toBeVisible();
      await expect(code).toContainText('RULES.get((current, event))');
      await expect(example).toContainText('سجل ناقص لا يعني أن التسليم لم يحصل');
      await expect(example).toContainText('نفس الطلب ونفس الحالة، لكن أي إصدار؟');
      await expect(example).toContainText('ليست ساعة أو ضمانًا لحداثة القراءة أو لقطة ذرية');
      const answer = example.getByText('اكشف نتيجة التحقق من هوية القراءة', { exact: true });
      expect((await answer.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await answer.press('Enter');
      await expect(example).toContainText('حتى عند عدم وجود انتقالات، قراءة Approved لطلب آخر لا تكفي');
      await page.evaluate(()=>document.documentElement.style.fontSize='32px');
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
      await page.evaluate(()=>document.documentElement.style.fontSize='16px');
      const [download] = await Promise.all([page.waitForEvent('download'), example.getByRole('link',{name:'تنزيل ملف المختبر: state_transition_lab.py',exact:true}).press('Enter')]);
      const actual = readFileSync(await download.path(),'utf8');
      expect(actual).toBe(await code.textContent());
      const run = spawnSync('python3',['-I','-c',actual],{env:{NODE_ENV:'test',PATH:process.env.PATH!},encoding:'utf8',timeout:5000});
      expect(run.status,run.stderr).toBe(0);
      expect(run.stdout).toContain('other-snapshot wrong-snapshot-request product-test=not-run');
      if (javaScriptEnabled) {
        await context.grantPermissions(['clipboard-read', 'clipboard-write']);
        await example.getByRole('button', { name: 'نسخ مختبر سجل الانتقالات' }).press('Enter');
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

test('the actual extracted State lab reviews transitions rather than just the final status', async ({ page, browser }, testInfo) => {
  await page.goto('/dashboard');
  await expect(page.getByTestId('archive-readiness')).toContainText('الحزمتان جاهزتان للتجهيز',{timeout:30000});
  const context = await browser.newContext({ offline: true, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const reader = await context.newPage();
    for(const [label,kind] of [['تنزيل مواد المسار فقط','materials'],['تنزيل الحزمة مع سجلاتي','personal']] as const){
      const [archive] = await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:label,exact:true}).press('Enter')]);
      const root = testInfo.outputPath(kind);
      const extracted = spawnSync('python3',['-m','zipfile','-e',await archive.path(),root],{encoding:'utf8'});
      expect(extracted.status,extracted.stderr).toBe(0);
      await reader.goto(pathToFileURL(root + '/course/topics/state-diagram/lesson.html').href + '#' + anchor);
      const section = reader.getByRole('region', { name: title, exact: true });
      const code = await section.locator('pre code').textContent();
      expect(code).toContain('RULES.get((current, event))');
      expect(readFileSync(root+'/course/topics/state-diagram/labs/state_transition_lab.py','utf8')).toBe(code);
      expect(readFileSync(root+'/course/topics/state-diagram/learning-summary.md','utf8')).toContain('نراجع معرّف القراءة والحالة معًا');
      expect(readFileSync(root+'/course/topics/state-diagram/rubric-evidence-state-diagram.md','utf8')).toContain('لم يُفحص بعد');
      await section.getByText('اكشف نتيجة التحقق من هوية القراءة',{exact:true}).press('Enter');
      await expect(section).toContainText('حتى عند عدم وجود انتقالات، قراءة Approved لطلب آخر لا تكفي');
      const directory = testInfo.outputPath('training-'+kind);
      mkdirSync(directory, { recursive: true });
      const filename = directory + '/state_transition_lab.py';
      const run = (source: string) => {
        writeFileSync(filename, source, 'utf8');
        return spawnSync('python3', [filename], { cwd: directory, encoding: 'utf8', timeout: 5000, env: { NODE_ENV: 'test', PATH: process.env.PATH!, HOME: directory, PYTHONNOUSERSITE: '1' } });
      };
      const result = run(code!);
      expect(result.status, result.stderr).toBe(0);
      expect(result.stdout.trim().split('\n')).toEqual([
        'valid-history consistent product-test=not-run',
        'skipped-handover invalid-transition product-test=not-run',
        'student-handover wrong-actor product-test=not-run',
        'failed-guard failed-guard product-test=not-run',
        'unknown-guard unknown-guard product-test=not-run',
        'wrong-target wrong-target product-test=not-run',
        'broken-chain broken-chain product-test=not-run',
        'different-request wrong-request product-test=not-run',
        'missing-history incomplete-evidence product-test=not-run',
        'snapshot-mismatch snapshot-mismatch product-test=not-run',
        'other-snapshot wrong-snapshot-request product-test=not-run',
        'unidentified-snapshot unknown-snapshot-request product-test=not-run',
        'other-approved wrong-snapshot-request product-test=not-run',
        'still-approved consistent product-test=not-run',
        'matching-revision consistent-at-revision product-test=not-run',
        'older-read wrong-snapshot-revision product-test=not-run',
        'newer-read wrong-snapshot-revision product-test=not-run',
        'unknown-revision unknown-snapshot-revision product-test=not-run',
        'gap revision-gap-or-duplicate product-test=not-run',
        'duplicate-revision revision-gap-or-duplicate product-test=not-run',
        'partial-revisions incomplete-evidence product-test=not-run',
        'no-change-checkpoint consistent-at-revision product-test=not-run',
        'no-change-newer wrong-snapshot-revision product-test=not-run',
      ]);
      for (const [from, to, failure] of [
        ['if actor != required_actor:', 'if False:', "AssertionError: ('student-handover'"],
        ['if guard is None:\n            return "unknown-guard"', 'if guard is None:\n            guard = True', "AssertionError: ('unknown-guard'"],
        ['if request != REQUEST:', 'if False:', "AssertionError: ('different-request'"],
        ['if after != target:', 'if False:', "AssertionError: ('wrong-target'"],
        ['if snapshot_request != REQUEST:', 'if False:', "AssertionError: ('other-snapshot'"],
        ['if snapshot_request is None:', 'if False:', "AssertionError: ('unidentified-snapshot'"],
        ['if type(revision) is not int or revision != expected:', 'if False:', "AssertionError: ('older-read'"],
        ['if type(number) is not int or number != expected:', 'if False:', "AssertionError: ('gap'"],
        ['if revision is None:', 'if False:', "AssertionError: ('unknown-revision'"],
        ['("Approved", "handover"): ("staff", "Active"),', '("Approved", "inspect-return"): ("staff", "Returned"),\n    ("Approved", "handover"): ("staff", "Active"),', "AssertionError: ('skipped-handover'"],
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
    }
  } finally {
    await context.close();
  }
});

test('genuine saved State lesson preserves revision and checkpoint evidence',async({page,context})=>{
  await page.setViewportSize({width:320,height:800});
  await page.goto(route+'#'+anchor);
  const source=(await page.getByRole('region',{name:title,exact:true}).locator('pre code').textContent())!;
  await expect.poll(()=>page.evaluate(()=>Boolean(navigator.serviceWorker?.controller)),{timeout:20000}).toBe(true);
  await page.getByRole('button',{name:'حفظ للمطالعة بدون إنترنت',exact:true}).press('Enter');
  const saved=page.getByRole('button',{name:'إزالة النسخة المحفوظة بدون إنترنت',exact:true});
  const error=page.locator('[aria-label="أدوات قراءة الموضوع"]').getByRole('alert');
  await expect(saved.or(error)).toBeVisible({timeout:90000});
  if(await error.isVisible())throw Error(await error.innerText());
  const fresh=await context.newPage();
  await fresh.setViewportSize({width:320,height:800});
  const cdp=await context.newCDPSession(fresh);
  await cdp.send('Network.enable');
  await cdp.send('Network.setCacheDisabled',{cacheDisabled:true});
  await page.close();
  await context.setOffline(true);
  expect((await fresh.goto(route+'#'+anchor))?.fromServiceWorker()).toBe(true);
  const lab=fresh.getByRole('region',{name:title,exact:true});
  await expect(lab.getByRole('heading')).toBeFocused();
  expect(await lab.locator('pre code').textContent()).toBe(source);
  await expect(lab).toContainText('ليست ساعة أو ضمانًا لحداثة القراءة أو لقطة ذرية');
  const run=spawnSync('python3',['-I','-c',source],{env:{NODE_ENV:'test',PATH:process.env.PATH!},encoding:'utf8',timeout:15000});
  expect(run.status,run.stderr).toBe(0);
  expect(run.stdout).toContain('older-read wrong-snapshot-revision product-test=not-run');
  expect(run.stdout).toContain('duplicate-revision revision-gap-or-duplicate product-test=not-run');
  await expect(fresh.locator('.learning-activities')).toHaveAttribute('data-offline-content-version',String(getTopicLearningContent('state-diagram')!.contentVersion));
  expect(await fresh.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
});
