import { expect, test } from '@playwright/test';
import { spawnSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { getTopicLearningContent } from '../src/lib/learningContent';
import { observeWorkerReadiness } from './support/worker-readiness';

const route = '/learn/project-idea-mvp';
const anchor = 'mvp-journey-local-lab';
const title = 'مختبر اختياري: هل رحلة MVP توصل المستخدم لنتيجة مفيدة؟';

for (const javaScriptEnabled of [true, false]) {
  test(`optional MVP journey lab has its own native index (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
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
      await expect(example).toContainText('على الورق بدون برمجة');
      await expect(example).toContainText('منفصل عن BorrowHub');
      await expect(example).toContainText('العدد الأكبر ليس دليلًا أقوى');
      await expect(example).toContainText('مش محاكاة انتقالات حقيقية');
      await expect(example).toContainText('نفس الدور، شخص مختلف');
      await expect(example).toContainText('السجل الناقص لا يثبت أن العملية فشلت فعلاً');
      const code = example.locator('pre code');
      await expect(code).toBeVisible();
      if (javaScriptEnabled) {
        await context.grantPermissions(['clipboard-read', 'clipboard-write']);
        await example.getByRole('button', { name: 'نسخ مختبر رحلة MVP' }).press('Enter');
        await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe(await code.textContent());
      }
      await example.getByRole('link', { name: 'ارجع لنفس المثال في فهرس الدرس' }).press('Enter');
      await expect(page.locator('#reader-example-index-link-' + anchor)).toBeFocused();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
      await page.evaluate(()=>document.documentElement.style.fontSize='32px');
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
    }
  });
}

test('the actual extracted MVP lab runs twelve cases including exact request, person and order', async ({ page, browser }, testInfo) => {
  await page.goto('/dashboard');
  const [archive] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: 'تنزيل مواد المسار فقط', exact: true }).click(),
  ]);
  const root = testInfo.outputPath('mvp-archive');
  const extracted = spawnSync('python3', ['-m', 'zipfile', '-e', await archive.path(), root], { encoding: 'utf8' });
  expect(extracted.status, extracted.stderr).toBe(0);
  const context = await browser.newContext({ offline: true, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const reader = await context.newPage();
    await reader.goto(pathToFileURL(root + '/course/topics/project-idea-mvp/lesson.html').href + '#' + anchor);
    const section = reader.getByRole('region', { name: title, exact: true });
    const code = await section.locator('pre code').textContent();
    expect(code).toContain('Fictional team assignment journeys');
    const directory = testInfo.outputPath('training');
    mkdirSync(directory, { recursive: true });
    const filename = directory + '/mvp_journey_lab.py';
    const run = (source: string) => {
      writeFileSync(filename, source, 'utf8');
      return spawnSync('python3', [filename], { cwd: directory, encoding: 'utf8', timeout: 5000, env: { NODE_ENV: 'test', PATH: process.env.PATH!, HOME: directory, PYTHONNOUSERSITE: '1' } });
    };
    const result = run(code!);
    expect(result.status, result.stderr).toBe(0);
    expect(result.stdout.trim().split('\n')).toEqual([
      'Submission only 1 incomplete accepted:accept,accepted:view-result,rejected:reject,rejected:view-result product-test=not-run',
      'Many actions, missing results 5 incomplete accepted:view-result,rejected:view-result product-test=not-run',
      'Happy path only 3 incomplete rejected:reject,rejected:view-result product-test=not-run',
      'Wrong actor 5 incomplete accepted:accept product-test=not-run',
      'Core paths 5 listed-paths-present - product-test=not-run',
      'Core plus extras 7 listed-paths-present - product-test=not-run',
      'Accepted trace trace-matches product-test=not-run',
      'Wrong member trace-mismatch product-test=not-run',
      'Other request result trace-incomplete product-test=not-run',
      'Result before review trace-mismatch product-test=not-run',
      'Interleaved request trace-matches product-test=not-run',
      'Rejected trace trace-matches product-test=not-run',
    ]);
    const edited = code!.replace('if (start, role, action, end) not in scope:', 'if not any((start, action, end) == (s, a, e) for s, r, a, e in scope):');
    expect(edited).not.toBe(code);
    const rejected = run(edited);
    expect(rejected.status).not.toBe(0);
    expect(rejected.stderr).toContain('AssertionError');
    for (const [before,after,label] of [
      ['selected == expected', '[(r,a,e) for _,r,a,e in selected] == [(r,a,e) for _,r,a,e in expected]', 'Wrong member'],
      ['if item == request]', 'if True]', 'Other request result'],
      ['selected == expected', 'sorted(selected) == sorted(expected)', 'Result before review'],
    ]) {
      const mutation=code!.replace(before,after);
      expect(mutation).not.toBe(code);
      const bad=run(mutation);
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


test('the genuinely saved MVP lesson retains the trace identity and current edition', async({page,context,baseURL})=>{
  await page.setViewportSize({width:320,height:800});
  const worker=observeWorkerReadiness(page,new URL(baseURL!).origin);
  await page.goto(route+'#'+anchor);
  await worker.wait();
  const original=(await page.getByRole('region',{name:title,exact:true}).locator('pre code').textContent())!;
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
  expect(await lab.locator('pre code').textContent()).toBe(original);
  const result=spawnSync('python3',['-I','-c',original],{encoding:'utf8',timeout:5000,env:{NODE_ENV:'test',PATH:process.env.PATH!}});
  expect(result.status,result.stderr).toBe(0);
  expect(result.stdout.trim().split('\n')).toHaveLength(12);
  expect(result.stdout).toContain('Other request result trace-incomplete product-test=not-run');
  expect(result.stdout).toContain('Wrong member trace-mismatch product-test=not-run');
  await expect(lab).toContainText('السجل الناقص لا يثبت أن العملية فشلت فعلاً');
  await expect(fresh.locator('.learning-activities')).toHaveAttribute('data-offline-content-version',String(getTopicLearningContent('project-idea-mvp')!.contentVersion));
  expect(await fresh.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
});
