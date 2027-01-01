import { expect, test } from '@playwright/test';
import { spawnSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { getTopicLearningContent } from '../src/lib/learningContent';
import { observeWorkerReadiness } from './support/worker-readiness';

const route = '/learn/srs';
const anchor = 'srs-active-limit-local-lab';
const title = 'مختبر محلي: اختبر حد الطلبين والرفض بدون تغيير السجل';

for (const javaScriptEnabled of [true, false]) {
  test(`SRS active limit lab is readable from the exact index (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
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
      await expect(example).toContainText('المتغيّر الوحيد هو عدد الطلبات النشطة قبل الإرسال');
      await expect(example).toContainText('لا يستخدم قاعدة بيانات');
      const code = example.locator('pre code');
      await expect(code).toBeVisible();
      await expect(code).toContainText('len(active_rows) >= 2');
      await expect(example).toContainText('التحقق من العدد وحده لا يكشف استبدال سجل أو تغيير حالته');
      await expect(example).toContainText('كلا التعريفين افتراضيان، لا نحسم قاعدة BorrowHub');
      await expect(example).toContainText('حالة مجهولة لدى طالب آخر لا تدخل في هذا العدّ المحدود');
      await expect(example).toContainText('مش عقد رفض API');
      if (javaScriptEnabled) {
        await context.grantPermissions(['clipboard-read', 'clipboard-write']);
        await example.getByRole('button', { name: 'نسخ مختبر حد الطلبات SRS' }).press('Enter');
        await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe(await code.textContent());
      }
      await example.getByRole('link', { name: 'ارجع لنفس المثال في فهرس الدرس' }).press('Enter');
      await expect(page.locator('#reader-example-index-link-' + anchor)).toBeFocused();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
      await page.evaluate(()=>document.documentElement.style.fontSize='32px');
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
    }
  });
}

test('the actual extracted SRS lab checks ten boundary and activity-definition cases and detects wrong owner or records', async ({ page, browser }, testInfo) => {
  await page.goto('/dashboard');
  const [archive] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: 'تنزيل مواد المسار فقط', exact: true }).click(),
  ]);
  const root = testInfo.outputPath('srs-archive');
  const extracted = spawnSync('python3', ['-m', 'zipfile', '-e', await archive.path(), root], { encoding: 'utf8' });
  expect(extracted.status, extracted.stderr).toBe(0);
  const context = await browser.newContext({ offline: true, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const reader = await context.newPage();
    await reader.goto(pathToFileURL(root + '/course/topics/srs/lesson.html').href + '#' + anchor);
    const section = reader.getByRole('region', { name: title, exact: true });
    const code = await section.locator('pre code').textContent();
    expect(code).toContain('len(active_rows) >= 2');
    const directory = testInfo.outputPath('training');
    mkdirSync(directory, { recursive: true });
    const filename = directory + '/srs_active_limit_lab.py';
    const run = (source: string) => {
      writeFileSync(filename, source, 'utf8');
      return spawnSync('python3', [filename], { cwd: directory, encoding: 'utf8', timeout: 5000, env: { NODE_ENV: 'test', PATH: process.env.PATH!, HOME: directory, PYTHONNOUSERSITE: '1' } });
    };
    const result = run(code!);
    expect(result.status, result.stderr).toBe(0);
    expect(result.stdout.trim().split('\n')).toEqual([
      'zero SUBMITTED 0 1 product-test=not-run',
      'one SUBMITTED 1 2 product-test=not-run',
      'at-limit LIMIT_REACHED 2 2 product-test=not-run',
      'above-limit LIMIT_REACHED 3 3 product-test=not-run',
      'Separate owners SUBMITTED active-before=1 rows-after=5 product-test=not-run',
      'Pending counts LIMIT_REACHED active-before=2 rows-after=2 product-test=not-run',
      'Pending excluded SUBMITTED active-before=1 rows-after=3 product-test=not-run',
      'Pending undecided RULE_UNCONFIRMED active-before=None rows-after=2 product-test=not-run',
      'Other owner unknown SUBMITTED active-before=0 rows-after=3 product-test=not-run',
      'Own state unknown RULE_UNCONFIRMED active-before=None rows-after=2 product-test=not-run',
    ]);
    const wrongBoundary = code!.replace('len(active_rows) >= 2:', 'len(active_rows) > 2:');
    expect(wrongBoundary).not.toBe(code);
    const boundaryResult = run(wrongBoundary);
    expect(boundaryResult.status).not.toBe(0);
    expect(boundaryResult.stderr).toContain("AssertionError: ('at-limit', 'response')");
    const wrongRecord = code!.replace('return ("LIMIT_REACHED", active_rows)', 'return ("LIMIT_REACHED", (NEW,) + active_rows[1:])');
    expect(wrongRecord).not.toBe(code);
    const recordResult = run(wrongRecord);
    expect(recordResult.status).not.toBe(0);
    expect(recordResult.stderr).toContain("AssertionError: ('at-limit', 'records')");
    const wrongStatus = code!.replace('return ("SUBMITTED", active_rows + (NEW,))', 'return ("SUBMITTED", active_rows + (("new-request", "APPROVED"),))');
    expect(wrongStatus).not.toBe(code);
    const statusResult = run(wrongStatus);
    expect(statusResult.status).not.toBe(0);
    expect(statusResult.stderr).toContain("AssertionError: ('zero', 'records')");
    for (const [before,after,label] of [
      ['if who == owner]', 'if True]', 'Separate owners'],
      ['count = sum(activity.get(state, False) for state in own)', 'count = len(own)', 'Separate owners'],
      ['if any(type(activity.get(state)) is not bool for state in own):', 'if False:', 'Pending undecided'],
    ]) {
      const changed=code!.replace(before,after);
      expect(changed).not.toBe(code);
      const bad=run(changed);
      expect(bad.status).not.toBe(0);
      expect(bad.stderr).toContain("AssertionError: ('"+label+"'");
    }
    await section.getByRole('link', { name: 'ارجع لنفس المثال في فهرس هذا الملف' }).press('Enter');
    await expect(reader.locator('#archive-example-link-' + anchor)).toBeFocused();
    expect(await reader.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});


test('the saved SRS limit keeps owner scope and undefined activity rule offline',async({page,context,baseURL})=>{
  await page.setViewportSize({width:320,height:800});
  const worker=observeWorkerReadiness(page,new URL(baseURL!).origin);
  await page.goto(route+'#'+anchor);
  await worker.wait();
  const source=(await page.getByRole('region',{name:title,exact:true}).locator('pre code').textContent())!;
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
  await expect(lab.getByRole('heading',{name:title,exact:true})).toBeFocused();
  expect(await lab.locator('pre code').textContent()).toBe(source);
  const result=spawnSync('python3',['-I','-c',source],{encoding:'utf8',timeout:5000,env:{NODE_ENV:'test',PATH:process.env.PATH!}});
  expect(result.status,result.stderr).toBe(0);
  expect(result.stdout.trim().split('\n')).toHaveLength(10);
  expect(result.stdout).toContain('Pending undecided RULE_UNCONFIRMED active-before=None rows-after=2 product-test=not-run');
  await expect(lab).toContainText('كلا التعريفين افتراضيان، لا نحسم قاعدة BorrowHub');
  await expect(fresh.locator('.learning-activities')).toHaveAttribute('data-offline-content-version',String(getTopicLearningContent('srs')!.contentVersion));
  expect(await fresh.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
});
