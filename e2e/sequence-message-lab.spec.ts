import { expect, test } from '@playwright/test';
import { spawnSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { getTopicLearningContent } from '../src/lib/learningContent';

const route = '/learn/sequence-diagram-modeling';
const anchor = 'sequence-message-local-lab';
const title = 'مختبر محلي: افحص ترتيب الرسائل قبل عرض النتيجة';

for (const javaScriptEnabled of [true, false]) {
  test(`Sequence message order lab is readable from the exact index (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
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
      await expect(example).toContainText('نفس الكلمات وعدد الرسائل لا يكفيان');
      await expect(example).toContainText('لا يقرأ الكود ملفًا أو يشغّل خدمة أو يتصل بشبكة');
      const code = example.locator('pre code');
      await expect(code).toBeVisible();
      await expect(code).toContainText('messages == expected');
      await expect(example).toContainText('في سجل ناقص لا نحكم أن الاستجابة لم تحصل');
      await expect(example).toContainText('ترتيب صحيح، لكن رابط لملف سابق');
      await expect(example).toContainText('تطابق المرجع ليس ضمانًا أن الملف موجود');
      await page.evaluate(()=>{document.documentElement.style.fontSize='32px';});
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
      await page.evaluate(()=>document.documentElement.style.removeProperty('font-size'));
      if (javaScriptEnabled) {
        await context.grantPermissions(['clipboard-read', 'clipboard-write']);
        await example.getByRole('button', { name: 'نسخ مختبر ترتيب الرسائل' }).press('Enter');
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

test('the actual extracted Sequence lab distinguishes ordered directed messages from a premature result', async ({ page, browser }, testInfo) => {
  await page.goto('/dashboard');
  const [archive] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: 'تنزيل مواد المسار فقط', exact: true }).click(),
  ]);
  const root = testInfo.outputPath('sequence-archive');
  const extracted = spawnSync('python3', ['-m', 'zipfile', '-e', await archive.path(), root], { encoding: 'utf8' });
  expect(extracted.status, extracted.stderr).toBe(0);
  const context = await browser.newContext({ offline: true, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const reader = await context.newPage();
    await reader.goto(pathToFileURL(root + '/course/topics/sequence-diagram-modeling/lesson.html').href + '#' + anchor);
    const section = reader.getByRole('region', { name: title, exact: true });
    const code = await section.locator('pre code').textContent();
    expect(code).toContain('messages == expected');
    const directory = testInfo.outputPath('training');
    mkdirSync(directory, { recursive: true });
    const filename = directory + '/sequence_message_lab.py';
    const run = (source: string) => {
      writeFileSync(filename, source, 'utf8');
      return spawnSync('python3', [filename], { cwd: directory, encoding: 'utf8', timeout: 5000, env: { NODE_ENV: 'test', PATH: process.env.PATH!, HOME: directory, PYTHONNOUSERSITE: '1' } });
    };
    const result = run(code!);
    expect(result.status, result.stderr).toBe(0);
    expect(result.stdout.trim().split('\n')).toEqual([
      'submitted awaiting-acceptance product-test=not-run',
      'accepted-only accepted-not-ready product-test=not-run',
      'checking awaiting-result product-test=not-run',
      'result-not-shown ready-not-shown product-test=not-run',
      'failure-not-shown failure-not-shown product-test=not-run',
      'ready ready-shown product-test=not-run',
      'failed failure-shown product-test=not-run',
      'early-link unexpected-sequence product-test=not-run',
      'wrong-direction unexpected-sequence product-test=not-run',
      'wrong-branch unexpected-sequence product-test=not-run',
      'other-request wrong-request product-test=not-run',
      'missing-response unexpected-sequence product-test=not-run',
      'partial-read incomplete-evidence product-test=not-run',
      'unknown-coverage completeness-unconfirmed product-test=not-run',
      'text-coverage invalid-evidence product-test=not-run',
      'numeric-coverage invalid-evidence product-test=not-run',
      'absent-record invalid-evidence product-test=not-run',
      'mapping-record invalid-evidence product-test=not-run',
      'empty-event invalid-evidence product-test=not-run',
      'short-event invalid-evidence product-test=not-run',
      'extra-field invalid-evidence product-test=not-run',
      'blank-sender invalid-evidence product-test=not-run',
      'blank-request invalid-evidence product-test=not-run',
      'bad-action invalid-evidence product-test=not-run',
      'malformed-partial invalid-evidence product-test=not-run',
      'empty-complete unexpected-sequence product-test=not-run',
      'same-reference reference-matched product-test=not-run',
      'old-reference reference-mismatch product-test=not-run',
      'missing-result-ref result-reference-unconfirmed product-test=not-run',
      'missing-display-ref display-reference-unconfirmed product-test=not-run',
      'blank-result-ref result-reference-unconfirmed product-test=not-run',
      'not-shown ready-not-shown product-test=not-run',
      'failure-no-link failure-no-reference product-test=not-run',
      'failure-old-link failure-with-reference product-test=not-run',
      'partial-with-matching-refs incomplete-evidence product-test=not-run',
      'early-with-matching-refs unexpected-sequence product-test=not-run',
    ]);
    for (const [from, to, failure] of [
      ['messages == expected', 'set(messages) == set(expected)', "AssertionError: ('early-link'"],
      ['if any(request != REQUEST for request, *_ in events):', 'if False:', "AssertionError: ('other-request'"],
      ['messages == expected', '[m[2] for m in messages] == [m[2] for m in expected]', "AssertionError: ('wrong-direction'"],
      ['([SUBMIT, ACK], "accepted-not-ready")', '([SUBMIT, ACK], "ready-shown")', "AssertionError: ('accepted-only'"],
      ['if not complete:', 'if False:', "AssertionError: ('partial-read'"],
      ['if type(complete) is not bool:', 'if False:', "AssertionError: ('text-coverage'"],
      ['if complete is None:', 'if False:', "AssertionError: ('unknown-coverage'"],
      ['not field.strip()', 'False', "AssertionError: ('blank-sender'"],
      ['returned == displayed', 'True', "AssertionError: ('old-reference'"],
      ['if not isinstance(returned, str) or not returned.strip():', 'if False:', "AssertionError: ('missing-result-ref'"],
      ['if refs[ERROR] is not None else', 'if False else', "AssertionError: ('failure-old-link'"],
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

test('genuine saved Sequence lesson preserves exact artifact reference proof',async({page,context})=>{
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
  await expect(lab).toContainText('تطابق المرجع ليس ضمانًا أن الملف موجود');
  const run=spawnSync('python3',['-I','-c',source],{env:{NODE_ENV:'test',PATH:process.env.PATH!},encoding:'utf8',timeout:15000});
  expect(run.status,run.stderr).toBe(0);
  expect(run.stdout).toContain('old-reference reference-mismatch product-test=not-run');
  expect(run.stdout).toContain('failure-old-link failure-with-reference product-test=not-run');
  await expect(fresh.locator('.learning-activities')).toHaveAttribute('data-offline-content-version',String(getTopicLearningContent('sequence-diagram-modeling')!.contentVersion));
  expect(await fresh.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
});
