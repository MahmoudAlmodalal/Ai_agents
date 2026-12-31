import { expect, test } from '@playwright/test';
import { spawnSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { getTopicLearningContent } from '../src/lib/learningContent';

const route = '/learn/use-case-diagram';
const anchor = 'use-case-relations-local-lab';
const title = 'مختبر محلي: الإلزامي والمشروط حتى عند الرفض';

for (const javaScriptEnabled of [true, false]) {
  test(`Use Case relations lab is readable from the exact index (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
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
      await expect(example).toContainText('فحص الأهلية إلزامي حتى لو انتهت المحاولة بالرفض');
      await expect(example).toContainText('ليست استدعاءات للنظام');
      const code = example.locator('pre code');
      await expect(code).toBeVisible();
      await expect(code).toContainText('condition is None');
      await expect(example).toContainText('ولا نعتبر نتيجة فحص غير معروفة إرجاعًا سليمًا');
      await expect(example).toContainText('اكتمال A وحده لا يكفي');
      await expect(example).toContainText('تقرير تلف A لا يعوض تقرير B المطلوب');
      await page.evaluate(() => document.documentElement.style.fontSize = '32px');
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
      await page.evaluate(() => document.documentElement.style.removeProperty('font-size'));
      if (javaScriptEnabled) {
        await context.grantPermissions(['clipboard-read', 'clipboard-write']);
        await example.getByRole('button', { name: 'نسخ مختبر include وextend' }).press('Enter');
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

test('the actual extracted Use Case lab distinguishes mandatory and conditional trace events', async ({ page, browser }, testInfo) => {
  await page.goto('/dashboard');
  const [archive] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: 'تنزيل مواد المسار فقط', exact: true }).click(),
  ]);
  const root = testInfo.outputPath('usecase-archive');
  const extracted = spawnSync('python3', ['-m', 'zipfile', '-e', await archive.path(), root], { encoding: 'utf8' });
  expect(extracted.status, extracted.stderr).toBe(0);
  const context = await browser.newContext({ offline: true, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const reader = await context.newPage();
    await reader.goto(pathToFileURL(root + '/course/topics/use-case-diagram/lesson.html').href + '#' + anchor);
    const section = reader.getByRole('region', { name: title, exact: true });
    const code = await section.locator('pre code').textContent();
    expect(code).toContain('condition is None');
    const directory = testInfo.outputPath('training');
    mkdirSync(directory, { recursive: true });
    const filename = directory + '/use_case_relations_lab.py';
    const run = (source: string) => {
      writeFileSync(filename, source, 'utf8');
      return spawnSync('python3', [filename], { cwd: directory, encoding: 'utf8', timeout: 5000, env: { NODE_ENV: 'test', PATH: process.env.PATH!, HOME: directory, PYTHONNOUSERSITE: '1' } });
    };
    const result = run(code!);
    expect(result.status, result.stderr).toBe(0);
    expect(result.stdout.trim().split('\n')).toEqual([
      'submit-eligible trace-consistent product-test=not-run',
      'submit-ineligible trace-consistent product-test=not-run',
      'skipped-check missing-include product-test=not-run',
      'partial-submission incomplete-trace product-test=not-run',
      'sound-return trace-consistent product-test=not-run',
      'damaged-return trace-consistent product-test=not-run',
      'missing-report missing-extension product-test=not-run',
      'unnecessary-report unexpected-extension product-test=not-run',
      'unknown-inspection condition-unknown product-test=not-run',
      'partial-return incomplete-trace product-test=not-run',
      'A-only trace-consistent product-test=not-run',
      'B-no-check missing-include product-test=not-run',
      'B-incomplete incomplete-trace product-test=not-run',
      'B-unattributed unattributed-event product-test=not-run',
      'B-own-check trace-consistent product-test=not-run',
      'B-no-report missing-extension product-test=not-run',
      'B-sound-return trace-consistent product-test=not-run',
    ]);
    for (const [from, to, failure] of [
      ['required = True', 'required = condition', "AssertionError: ('submit-ineligible'"],
      ['required = condition', 'required = True', "AssertionError: ('sound-return'"],
      ['return "incomplete-trace"', 'return "trace-consistent"', "AssertionError: ('partial-submission'"],
      ['return "condition-unknown"', 'return "trace-consistent"', "AssertionError: ('unknown-inspection'"],
      ['if attempt == target]', ']', "AssertionError: ('B-no-check'"],
      ['target in complete_ids', 'bool(complete_ids)', "AssertionError: ('B-incomplete'"],
      ['if any(attempt is None and event == relevant for attempt, event in records):', 'if False:', "AssertionError: ('B-unattributed'"],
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

test('genuine saved Use Case lesson preserves attempt-specific evidence', async ({page,context}) => {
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
  await expect(lab).toContainText('تقرير تلف A لا يعوض تقرير B المطلوب');
  const run=spawnSync('python3',['-I','-c',source],{env:{NODE_ENV:'test',PATH:process.env.PATH!},encoding:'utf8',timeout:15000});
  expect(run.status,run.stderr).toBe(0);
  expect(run.stdout).toContain('B-no-check missing-include product-test=not-run');
  expect(run.stdout).toContain('B-unattributed unattributed-event product-test=not-run');
  await expect(fresh.locator('.learning-activities')).toHaveAttribute('data-offline-content-version',String(getTopicLearningContent('use-case-diagram')!.contentVersion));
  expect(await fresh.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
});
