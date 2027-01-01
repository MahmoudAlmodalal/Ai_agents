import { expect, test } from '@playwright/test';
import { spawnSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { getTopicLearningContent } from '../src/lib/learningContent';

const route = '/learn/activity-diagram';
const anchor = 'activity-join-local-lab';
const title = 'مختبر محلي: متى تستمر بعد دمج أو مزامنة؟';

for (const javaScriptEnabled of [true, false]) {
  test(`Activity merge and join lab is readable from the exact index (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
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
      await expect(example).toContainText('لو وصلك حدث الفحص مرتين');
      await expect(example).toContainText('لا يشغّل الكود خيوطًا متوازية');
      const code = example.locator('pre code');
      await expect(code).toBeVisible();
      await expect(code).toContainText('required.issubset(reached)');
      await expect(example).toContainText('لا ينتظر الفرع البديل غير المنفّذ');
      await expect(example).toContainText('ليست دليل اكتمال');
      await expect(example).toContainText('invalid-evidence');
      await expect(example).toContainText('انتهاء الفرعين لا يعني نجاحهما');
      await expect(example).toContainText('لا تحدد العينة هل نلغي الفرع الآخر');
      await page.evaluate(()=>{document.documentElement.style.fontSize='32px';});
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
      await page.evaluate(()=>document.documentElement.style.removeProperty('font-size'));
      if (javaScriptEnabled) {
        await context.grantPermissions(['clipboard-read', 'clipboard-write']);
        await example.getByRole('button', { name: 'نسخ مختبر الدمج والمزامنة' }).press('Enter');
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

test('the actual extracted Activity lab distinguishes merging alternatives from synchronizing required branches', async ({ page, browser }, testInfo) => {
  await page.goto('/dashboard');
  const [archive] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: 'تنزيل مواد المسار فقط', exact: true }).click(),
  ]);
  const root = testInfo.outputPath('activity-archive');
  const extracted = spawnSync('python3', ['-m', 'zipfile', '-e', await archive.path(), root], { encoding: 'utf8' });
  expect(extracted.status, extracted.stderr).toBe(0);
  const context = await browser.newContext({ offline: true, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const reader = await context.newPage();
    await reader.goto(pathToFileURL(root + '/course/topics/activity-diagram/lesson.html').href + '#' + anchor);
    const section = reader.getByRole('region', { name: title, exact: true });
    const code = await section.locator('pre code').textContent();
    expect(code).toContain('required.issubset(reached)');
    const directory = testInfo.outputPath('training');
    mkdirSync(directory, { recursive: true });
    const filename = directory + '/activity_join_lab.py';
    const run = (source: string) => {
      writeFileSync(filename, source, 'utf8');
      return spawnSync('python3', [filename], { cwd: directory, encoding: 'utf8', timeout: 5000, env: { NODE_ENV: 'test', PATH: process.env.PATH!, HOME: directory, PYTHONNOUSERSITE: '1' } });
    };
    const result = run(code!);
    expect(result.status, result.stderr).toBe(0);
    expect(result.stdout.trim().split('\n')).toEqual([
      'scan-selected ready product-test=not-run',
      'manual-selected ready product-test=not-run',
      'selected-not-done waiting product-test=not-run',
      'wrong-alternative unexpected-branch product-test=not-run',
      'both-alternatives unexpected-branch product-test=not-run',
      'no-decision decision-unresolved product-test=not-run',
      'inspect-only waiting product-test=not-run',
      'duplicate-inspection waiting product-test=not-run',
      'both-in-reverse-order ready product-test=not-run',
      'different-runs mixed-runs product-test=not-run',
      'partial-snapshot incomplete-evidence product-test=not-run',
      'both-but-partial incomplete-evidence product-test=not-run',
      'text-completeness invalid-evidence product-test=not-run',
      'numeric-completeness invalid-evidence product-test=not-run',
      'missing-completeness invalid-evidence product-test=not-run',
      'missing-events invalid-evidence product-test=not-run',
      'short-event invalid-evidence product-test=not-run',
      'blank-branch invalid-evidence product-test=not-run',
      'missing-run invalid-evidence product-test=not-run',
      'list-selection decision-unresolved product-test=not-run',
      'selection-at-join invalid-decision product-test=not-run',
      'unknown-branch unexpected-branch product-test=not-run',
      'both-success success-ready product-test=not-run',
      'one-success waiting product-test=not-run',
      'both-finished-one-failed failed-branch product-test=not-run',
      'failed-before-card failed-branch product-test=not-run',
      'both-finished-unknown unknown-outcome product-test=not-run',
      'same-success-repeated success-ready product-test=not-run',
      'conflicting-inspection conflicting-outcome product-test=not-run',
      'other-run-outcome mixed-runs product-test=not-run',
      'success-but-partial incomplete-evidence product-test=not-run',
      'invalid-outcome invalid-outcome product-test=not-run',
    ]);
    for (const [from, to, failure] of [
      ['if type(snapshot_complete) is not bool:', 'if False:', "AssertionError: ('text-completeness'"],
      ['if not snapshot_complete:', 'if not snapshot_complete and len(reached) < 2:', "AssertionError: ('both-but-partial'"],
      ['or any(not isinstance(value, str) or not value.strip()', 'or any(not isinstance(value, str)', "AssertionError: ('blank-branch'"],
      ['if selected is not None:', 'if False:', "AssertionError: ('selection-at-join'"],
      ['if "failure" in by_branch.values():', 'if False:', "AssertionError: ('both-finished-one-failed'"],
      ['if None in by_branch.values():', 'if False:', "AssertionError: ('both-finished-unknown'"],
      ['if branch in by_branch and by_branch[branch] != outcome:', 'if False:', "AssertionError: ('conflicting-inspection'"],
      ['required.issubset(reached)', 'bool(reached)', "AssertionError: ('inspect-only'"],
      ['required.issubset(reached)', 'len(events) >= len(required)', "AssertionError: ('duplicate-inspection'"],
      ['if any(run != RUN for run, _ in events):', 'if False:', "AssertionError: ('different-runs'"],
      ['return "ready" if selected in reached else "waiting"', 'return "ready" if {"scan", "manual"}.issubset(reached) else "waiting"', "AssertionError: ('scan-selected'"],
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

test('genuine saved Activity lesson preserves terminal branch outcomes',async({page,context})=>{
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
  await expect(lab).toContainText('انتهاء الفرعين لا يعني نجاحهما');
  const run=spawnSync('python3',['-I','-c',source],{env:{NODE_ENV:'test',PATH:process.env.PATH!},encoding:'utf8',timeout:15000});
  expect(run.status,run.stderr).toBe(0);
  expect(run.stdout).toContain('both-finished-one-failed failed-branch product-test=not-run');
  expect(run.stdout).toContain('conflicting-inspection conflicting-outcome product-test=not-run');
  await expect(fresh.locator('.learning-activities')).toHaveAttribute('data-offline-content-version',String(getTopicLearningContent('activity-diagram')!.contentVersion));
  expect(await fresh.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
});
