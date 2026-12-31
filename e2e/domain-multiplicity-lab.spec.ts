import { expect, test } from '@playwright/test';
import { spawnSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { getTopicLearningContent } from '../src/lib/learningContent';

const route = '/learn/conceptual-domain-model';
const anchor = 'domain-multiplicity-local-lab';
const title = 'مختبر محلي: هل العينة تثبت تعددية العلاقة؟';

const localRun = (source: string) => spawnSync('python3',['-I','-c',source],{
  env:{NODE_ENV:'test',PATH:process.env.PATH!},encoding:'utf8',timeout:5000,
});
function verify(code: string, run: typeof localRun = localRun) {
    const result = run(code);
    expect(result.status, result.stderr).toBe(0);
    expect(result.stdout.trim().split('\n')).toEqual([
      'one-each, open rule-open (1, 1) product-test=not-run',
      'two-on-A, open rule-open (2, 1) product-test=not-run',
      'one-each, max-one sample-consistent (1, 1) product-test=not-run',
      'two-on-A, max-one sample-conflict (2, 1) product-test=not-run',
      'missing links incomplete-sample (1, 0) product-test=not-run',
      'partial conflict sample-conflict (2, 0) product-test=not-run',
      'repeated pair sample-consistent (1, 1) product-test=not-run',
      'unexpected request invalid-sample None product-test=not-run',
      'missing equipment invalid-sample None product-test=not-run',
      'unexpected equipment invalid-sample None product-test=not-run',
      'malformed pair invalid-sample None product-test=not-run',
      'text completeness invalid-review None product-test=not-run',
      'Boolean maximum invalid-review None product-test=not-run',
      'negative maximum invalid-review None product-test=not-run',
      'complete empty, max-one sample-consistent (0, 0) product-test=not-run',
      'complete empty, max-zero sample-consistent (0, 0) product-test=not-run',
      'observed link, max-zero sample-conflict (1, 0) product-test=not-run',
      'exact-one each sample-consistent (1, 1) product-test=not-run',
      'missing B, complete lower-conflict (1, 0) product-test=not-run',
      'missing B, partial incomplete-sample (1, 0) product-test=not-run',
      'too many A, partial upper-conflict (2, 0) product-test=not-run',
      'optional empty sample-consistent (0, 0) product-test=not-run',
      'min open rule-open (0, 0) product-test=not-run',
      'max open, missing B lower-conflict (1, 0) product-test=not-run',
      'max open, each one rule-open (1, 1) product-test=not-run',
      'inverted bounds invalid-review None product-test=not-run',
      'Boolean minimum invalid-review None product-test=not-run',
      'negative minimum invalid-review None product-test=not-run',
      'required empty lower-conflict (0, 0) product-test=not-run',
    ]);
    for (const [from, to, failure] of [
      ['return ("rule-open", observed)', 'return ("sample-consistent", observed)', "AssertionError: ('one-each, open'"],
      ['count > approved_max', 'count >= approved_max', "AssertionError: ('one-each, max-one'"],
      ['return ("incomplete-sample", observed)', 'return ("sample-consistent", observed)', "AssertionError: ('missing links'"],
      ['related = {request: set()', 'related = {request: list()', null],
      ['request not in REQUESTS or equipment not in EQUIPMENT','request not in REQUESTS',"AssertionError: ('missing equipment'"],
      ['type(complete) is not bool or (','False or (',"AssertionError: ('text completeness'"],
      ['type(approved_max) is not int or approved_max < 0','not isinstance(approved_max, int) or approved_max < 0',"AssertionError: ('Boolean maximum'"],
      ['type(approved_max) is not int or approved_max < 0','type(approved_max) is not int',"AssertionError: ('negative maximum'"],
      ['if approved_max is None:', 'if not approved_max:', "AssertionError: ('complete empty, max-zero'"],
      ['if not complete:\n        return ("incomplete-sample", observed)\n    if approved_min', 'if False:\n        return ("incomplete-sample", observed)\n    if approved_min', "AssertionError: ('missing B, partial'"],
      ['if approved_min is None or approved_max is None:', 'if False:', "AssertionError: ('min open'"],
      ['if approved_min > approved_max:', 'if False:', "AssertionError: ('inverted bounds'"],
      ['type(approved_min) is not int or approved_min < 0','not isinstance(approved_min, int) or approved_min < 0',"AssertionError: ('Boolean minimum'"],
    ] as const) {
      let edited = code.replace(from, to);
      if (failure === null) edited = edited.replace('related[request].add(equipment)', 'related[request].append(equipment)');
      expect(edited).not.toBe(code);
      const rejected = run(edited);
      expect(rejected.status).not.toBe(0);
      expect(rejected.stderr).toContain(failure ?? "AssertionError: ('repeated pair'");
    }
}

for (const javaScriptEnabled of [true, false]) {
  test(`Domain multiplicity lab is readable from the exact index (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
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
      await expect(example).toContainText('لا نستخرج قاعدة من العينة');
      await expect(example).toContainText('ليست فحصًا لقاعدة بيانات أو سياسة فعلية');
      const code = example.locator('pre code');
      await expect(code).toBeVisible();
      await expect(code).toContainText('approved_max is None');
      await expect(example).toContainText('صفر مرصود للطلب B لا يعني أنه لا يرتبط بأي معدة');
      await expect(example).toContainText('توافق العينة مع الحد الأقصى لا يثبت أن الطلب الفارغ مسموح');
      await expect(example).toContainText('الحد الأدنى المفتوح ليس صفرًا');
      await expect(example).toContainText('إذا الرصد ناقص لا نحكم على B من الصفر المرصود');
      await page.evaluate(()=>{document.documentElement.style.fontSize='32px';});
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
      await page.evaluate(()=>document.documentElement.style.removeProperty('font-size'));
      verify((await code.textContent())!);
      if (javaScriptEnabled) {
        await context.grantPermissions(['clipboard-read', 'clipboard-write']);
        await example.getByRole('button', { name: 'نسخ مختبر تعددية Domain Model' }).press('Enter');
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

test('the actual extracted Domain Model lab preserves open rules and identifies sample conflicts', async ({ page, browser }, testInfo) => {
  await page.goto('/dashboard');
  const [archive] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: 'تنزيل مواد المسار فقط', exact: true }).click(),
  ]);
  const root = testInfo.outputPath('domain-archive');
  const extracted = spawnSync('python3', ['-m', 'zipfile', '-e', await archive.path(), root], { encoding: 'utf8' });
  expect(extracted.status, extracted.stderr).toBe(0);
  const context = await browser.newContext({ offline: true, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const reader = await context.newPage();
    await reader.goto(pathToFileURL(root + '/course/topics/conceptual-domain-model/lesson.html').href + '#' + anchor);
    const section = reader.getByRole('region', { name: title, exact: true });
    const code = await section.locator('pre code').textContent();
    expect(code).toContain('approved_max is None');
    const directory = testInfo.outputPath('training');
    mkdirSync(directory, { recursive: true });
    const filename = directory + '/domain_multiplicity_lab.py';
    const run = (source: string) => {
      writeFileSync(filename, source, 'utf8');
      return spawnSync('python3', [filename], { cwd: directory, encoding: 'utf8', timeout: 5000, env: { NODE_ENV: 'test', PATH: process.env.PATH!, HOME: directory, PYTHONNOUSERSITE: '1' } });
    };
    verify(code!, run);
    await section.getByRole('link', { name: 'ارجع لنفس المثال في فهرس هذا الملف' }).press('Enter');
    await expect(reader.locator('#archive-example-link-' + anchor)).toBeFocused();
    expect(await reader.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

test('the saved Domain Model preserves exact valid and invalid review cases offline', async ({page,context}) => {
  await page.setViewportSize({width:320,height:800});
  await page.goto(route+'#'+anchor);
  const source=(await page.getByRole('region',{name:title,exact:true}).locator('pre code').textContent())!;
  await expect.poll(()=>page.evaluate(()=>Boolean(navigator.serviceWorker?.controller)),{timeout:20000}).toBe(true);
  await page.getByRole('button',{name:'حفظ للمطالعة بدون إنترنت',exact:true}).click();
  const saved=page.getByRole('button',{name:'إزالة النسخة المحفوظة بدون إنترنت',exact:true});
  const error=page.getByRole('group',{name:'أدوات قراءة الموضوع'}).getByRole('alert');
  await expect(saved.or(error)).toBeVisible({timeout:90000});
  if(await error.isVisible())throw Error(await error.innerText());
  const fresh=await context.newPage();await fresh.setViewportSize({width:320,height:800});
  const cdp=await context.newCDPSession(fresh);await cdp.send('Network.enable');await cdp.send('Network.setCacheDisabled',{cacheDisabled:true});
  await page.close();await context.setOffline(true);
  expect((await fresh.goto(route+'#'+anchor))?.fromServiceWorker()).toBe(true);
  const lab=fresh.getByRole('region',{name:title,exact:true});
  const cached=(await lab.locator('pre code').textContent())!;
  expect(cached).toBe(source);verify(cached);
  await expect(fresh.locator('[data-offline-content-version]')).toHaveAttribute('data-offline-content-version',String(getTopicLearningContent('conceptual-domain-model')!.contentVersion));
});
