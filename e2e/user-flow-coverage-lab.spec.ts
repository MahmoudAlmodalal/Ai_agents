import { expect, test } from '@playwright/test';
import { spawnSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { getTopicLearningContent } from '../src/lib/learningContent';
import { observeWorkerReadiness } from './support/worker-readiness';

const route = '/learn/user-flow-modeling';
const anchor = 'user-flow-coverage-local-lab';
const title = 'مختبر محلي: تتبّع كل فرع حتى نتيجة مفهومة للمستخدم';

for (const javaScriptEnabled of [true, false]) {
  test(`User Flow coverage lab is readable from the exact index (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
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
      await expect(example).toContainText('نقطتا توقف للرصد في هذا النموذج');
      await expect(example).toContainText('لا يقرأ بيانات طالب أو مخزن');
      const code = example.locator('pre code');
      await expect(code).toBeVisible();
      await expect(code).toContainText('assert (result, path)');
      await expect(example).toContainText('الحالة الثامنة توقف التتبّع عند جواب غير محدد');
      await expect(example).toContainText('فصلنا قائمة الإجابات التدريبية');
      await expect(example).toContainText('المسار المارّ به فقط');
      await expect(example).toContainText('جرد الأسهم غير تتبّع المسارات');
      await expect(example).toContainText('قد تمر المسارات السبعة المعروفة كما هي');
      await expect(example).toContainText('لا يقرأ Mermaid أو يثبت إمكانية وصول كل عقدة');
      if (javaScriptEnabled) {
        await context.grantPermissions(['clipboard-read', 'clipboard-write']);
        await example.getByRole('button', { name: 'نسخ مختبر تغطية User Flow' }).press('Enter');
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

test('the actual extracted User Flow lab checks 26 paths and inventory cases with missing or unexpected branches', async ({ page, browser }, testInfo) => {
  await page.goto('/dashboard');
  const [archive] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: 'تنزيل مواد المسار فقط', exact: true }).click(),
  ]);
  const root = testInfo.outputPath('user-flow-archive');
  const extracted = spawnSync('python3', ['-m', 'zipfile', '-e', await archive.path(), root], { encoding: 'utf8' });
  expect(extracted.status, extracted.stderr).toBe(0);
  const context = await browser.newContext({ offline: true, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const reader = await context.newPage();
    await reader.goto(pathToFileURL(root + '/course/topics/user-flow-modeling/lesson.html').href + '#' + anchor);
    const section = reader.getByRole('region', { name: title, exact: true });
    const code = await section.locator('pre code').textContent();
    expect(code).toContain('assert (result, path)');
    const directory = testInfo.outputPath('training');
    mkdirSync(directory, { recursive: true });
    const filename = directory + '/user_flow_coverage_lab.py';
    const run = (source: string) => {
      writeFileSync(filename, source, 'utf8');
      return spawnSync('python3', [filename], { cwd: directory, encoding: 'utf8', timeout: 5000, env: { NODE_ENV: 'test', PATH: process.env.PATH!, HOME: directory, PYTHONNOUSERSITE: '1' } });
    };
    const result = run(code!);
    expect(result.status, result.stderr).toBe(0);
    expect(result.stdout.trim().split('\n')).toEqual([
      'unapproved account→stop-account product-test=not-run',
      'unavailable account→stock→stop-stock product-test=not-run',
      'over-limit account→stock→limit→stop-limit product-test=not-run',
      'review-pending account→stock→limit→review→wait-review product-test=not-run',
      'rejected account→stock→limit→review→stop-reject product-test=not-run',
      'approved-only account→stock→limit→review→handover→wait-handover product-test=not-run',
      'handed-over account→stock→limit→review→handover→active product-test=not-run',
      'unanswered decision-unresolved product-test=not-run',
      'explicit-null decision-unresolved account product-test=not-run',
      'invalid-label invalid-answer account product-test=not-run',
      'blank-answer invalid-answer account product-test=not-run',
      'list-answer invalid-answer account product-test=not-run',
      'missing-answer-map invalid-answers - product-test=not-run',
      'missing-flow-map invalid-flow - product-test=not-run',
      'missing-expected-edge missing-branch account product-test=not-run',
      'bad-edge-map invalid-flow account product-test=not-run',
      'bad-destination invalid-destination account product-test=not-run',
      'unknown-destination unknown-node account→typo product-test=not-run',
      'unknown-decision unknown-decision account→extra product-test=not-run',
      'early-stop stop-account account→stop-account product-test=not-run',
      'normal inventory edge-inventory=matches paths-match=True product-test=not-run',
      'unused extra answer edge-inventory=unexpected-edge:account:maybe paths-match=True product-test=not-run',
      'terminal has edges edge-inventory=terminal-entry:active paths-match=True product-test=not-run',
      'unvisited decision edge-inventory=unexpected-decision:extra paths-match=True product-test=not-run',
      'missing stock branch edge-inventory=missing-edge:stock:no paths-match=False product-test=not-run',
      'valid names wrong destination edge-inventory=matches paths-match=False product-test=not-run',
    ]);
    for (const [from, to, failure] of [
      ['if branch is None:', 'if node not in answers:', "AssertionError: ('explicit-null'"],
      ['if not isinstance(branch, str) or branch not in ALLOWED[node]:', 'if not isinstance(branch, str):', "AssertionError: ('invalid-label'"],
      ['if branch not in edges:', 'if False:', 'KeyError'],
      ['if not isinstance(destination, str) or not destination.strip():', 'if False:', 'TypeError'],
      ['"no": "stop-stock"', '"no": "review"', "AssertionError: ('unavailable', 'decision-unresolved'"],
      ['"not-confirmed": "wait-handover"', '"not-confirmed": "active"', "AssertionError: ('approved-only', 'active'"],
      ['"pending": "wait-review"', '"pending": "review"', "AssertionError: ('review-pending', 'cycle-needs-review'"],
      ['for branch in sorted(set(edges) - labels):', 'for branch in []:', "AssertionError: ('unused extra answer'"],
      ['for node in sorted(set(flow) - set(ALLOWED)):', 'for node in []:', "AssertionError: ('terminal has edges'"],
      ['matched = paths_match(flow)', 'matched = True', "AssertionError: ('missing stock branch'"],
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


test('the saved User Flow lesson retains the independent edge inventory and walk checks',async({page,context,baseURL})=>{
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
  expect(result.stdout.trim().split('\n')).toHaveLength(26);
  expect(result.stdout).toContain('unused extra answer edge-inventory=unexpected-edge:account:maybe paths-match=True');
  expect(result.stdout).toContain('valid names wrong destination edge-inventory=matches paths-match=False');
  await expect(lab).toContainText('جرد الأسهم غير تتبّع المسارات');
  await expect(fresh.locator('.learning-activities')).toHaveAttribute('data-offline-content-version',String(getTopicLearningContent('user-flow-modeling')!.contentVersion));
  expect(await fresh.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
});
