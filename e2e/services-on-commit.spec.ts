import { expect, test } from '@playwright/test';
import { spawnSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import { getTopicLearningContent } from '../src/lib/learningContent';
import {readFileSync} from 'node:fs';
const route = '/learn/services-selectors';
const id = 'services-on-commit-proof';
const title = 'مختبر Django: متى نطلق التنبيه بعد الحفظ؟';

for (const javaScriptEnabled of [true, false]) {
  test(`on_commit lesson is usable at 320px (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto(route + '#' + id);
      const example = page.getByRole('region', { name: title, exact: true });
      await expect(example.getByRole('heading')).toBeFocused();
      const source = await example.locator('pre code').textContent();
      expect(source).toContain('"NAME": ":memory:"');
      const parse = spawnSync('python3', ['-I', '-c', 'import ast,sys; ast.parse(sys.stdin.read())'], { input: source!, env: { NODE_ENV: 'test', PATH: process.env.PATH!}, encoding: 'utf8', timeout: 5000 });
      expect(parse.status, parse.stderr).toBe(0);
      const summary = example.locator('summary');
      expect((await summary.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await summary.press('Enter');
      await expect(summary).toBeFocused();
      await expect(example.locator('details')).toContainText('لا تعاود تنفيذ عملية الحفظ');
      await expect(example.locator('details')).toContainText('الدالة التالية المستقلة تعمل');
      await expect(example.locator('details')).toContainText('عدد الدوال وحده لا يثبت هوية السجل');
      await expect(example.locator('details')).toContainText('دليل على الدالة المسجلة وليس على التزام حقيقي');
      await page.evaluate(()=>document.documentElement.style.fontSize='32px');
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
      await page.evaluate(()=>document.documentElement.style.removeProperty('font-size'));
      await expect(example).toContainText('لا بريد أو شبكة أو خدمة فعلية');
      if (javaScriptEnabled) {
        await context.grantPermissions(['clipboard-read','clipboard-write']);
        await example.getByRole('button', { name: 'نسخ مختبر on_commit' }).press('Enter');
        await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe(source);
      }
      await example.getByRole('link', { name: 'ارجع لنفس المثال في فهرس الدرس' }).press('Enter');
      await expect(page.locator('#reader-example-index-link-' + id)).toBeFocused();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally { await context.close(); }
  });
}
function runDjango(source:string) {
  return spawnSync('python3', ['-s', '-c', 'import django; assert django.VERSION[:2] == (5, 2)\n' + source], { env: { NODE_ENV: 'test', PATH: process.env.PATH!, PYTHONPATH: process.env.AI_DJANGO_TEST_PATH!}, encoding: 'utf8', timeout: 10000 });
}
function verify(source:string) {
  const run=runDjango(source);
  expect(run.status,run.stderr).toBe(0);
  expect(run.stderr).toBe('');
  expect(run.stdout.trim().split('\n')).toEqual([
    'commit: row and callback','rollback: neither new row nor callback','savepoint: outer only',
    'callback failure: committed row remains','default: later callback skipped','robust: committed row, error logged, later callback ran',
    'late binding: 2 saved rows, callbacks late-B late-B',
    'bound values: 2 saved rows, callbacks bound-A bound-B',
    'TestCase: no real commit; captured callback ran inside transaction',
    'TransactionTestCase: callback ran after real commit; autocommit restored',
  ]);
}

test('execute rendered on_commit example with an isolated Django 5.2 runtime', async ({ page }) => {
  test.skip(!process.env.AI_DJANGO_TEST_PATH, 'Supply a separate Django 5.2 package directory to run this optional integration check.');
  await page.goto(route + '#' + id);
  const source = (await page.getByRole('region', { name: title, exact: true }).locator('pre code').textContent())!;
  verify(source);
  for(const [from,to,expected] of [
    ['transaction.on_commit(simulated_delivery_failure, robust=True)','transaction.on_commit(simulated_delivery_failure)','RuntimeError: synthetic delivery failure'],
    ['transaction.on_commit(simulated_delivery_failure)\n','transaction.on_commit(simulated_delivery_failure, robust=True)\n','AssertionError: Expected callback failure'],
    ['transaction.on_commit(lambda: events.append("robust-later"))','pass','AssertionError'],
    ['transaction.on_commit(lambda label=label: loop_events.append(label))','transaction.on_commit(lambda: loop_events.append(label))',"AssertionError: ('bound values'"],
    ['transaction.on_commit(lambda: loop_events.append(label))','transaction.on_commit(lambda label=label: loop_events.append(label))',"AssertionError: ('late binding'"],
    ['self.captureOnCommitCallbacks(execute=True)','self.captureOnCommitCallbacks(execute=False)','AssertionError'],
    ['class RealCommitTest(TransactionTestCase):','class RealCommitTest(DjangoTestCase):','AssertionError'],
    ['transaction.on_commit(lambda: record_test_callback("not-executed"))','record_test_callback("not-executed")','AssertionError'],
  ] as const){
    const changed=source.replace(from,to);
    expect(changed).not.toBe(source);
    const broken=runDjango(changed);
    expect(broken.status).not.toBe(0);
    expect(broken.stderr).toContain(expected);
  }
});

test('both extracted archives contain the exact runnable callback order and logging example',async({page,browser},testInfo)=>{
  test.skip(!process.env.AI_DJANGO_TEST_PATH,'Requires isolated Django 5.2.');
  await page.goto(route+'#'+id);
  const source=(await page.getByRole('region',{name:title,exact:true}).locator('pre code').textContent())!;
  await page.goto('/dashboard');
  await expect(page.getByTestId('archive-readiness')).toContainText('الحزمتان جاهزتان للتجهيز',{timeout:30000});
  const ctx=await browser.newContext({offline:true,javaScriptEnabled:false,viewport:{width:320,height:800}});
  try{
    const reader=await ctx.newPage();
    for(const [label,kind] of [['تنزيل مواد المسار فقط','materials'],['تنزيل الحزمة مع سجلاتي','personal']] as const){
      const [download]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:label,exact:true}).press('Enter')]);
      const root=testInfo.outputPath(kind);
      const unpack=spawnSync('python3',['-m','zipfile','-e',await download.path(),root],{encoding:'utf8'});
      expect(unpack.status,unpack.stderr).toBe(0);
      await reader.goto(pathToFileURL(root+'/course/topics/services-selectors/lesson.html').href);
      const entry=reader.locator('#archive-example-link-'+id);
      await entry.press('Enter');
      const example=reader.getByRole('region',{name:title,exact:true});
      await expect(example.getByRole('heading')).toBeFocused();
      const actual=(await example.locator('pre code').textContent())!;
      expect(actual).toBe(source);
      verify(actual);
      await example.locator(':scope > details > summary').press('Enter');
      await expect(example.locator(':scope > details')).toContainText('الدالة التالية المستقلة تعمل');
      await expect(example.locator(':scope > details')).toContainText('عدد الدوال وحده لا يثبت هوية السجل');
      await expect(example.locator(':scope > details')).toContainText('دليل على الدالة المسجلة وليس على التزام حقيقي');
      expect(readFileSync(root+'/course/topics/services-selectors/learning-summary.md','utf8')).toContain('التقاط قيمة الاسم النصية وقت التسجيل');
      expect(readFileSync(root+'/course/topics/services-selectors/learning-summary.md','utf8')).toContain('captureOnCommitCallbacks(execute=True)');
      expect(readFileSync(root+'/course/topics/services-selectors/rubric-evidence-services-selectors.md','utf8')).toContain('لم يُفحص بعد');
      await example.getByRole('link',{name:'ارجع لنفس المثال في فهرس هذا الملف'}).press('Enter');
      await expect(entry).toBeFocused();
    }
  }finally{await ctx.close();}
});

test('a fresh saved callback lesson preserves exact source with the current content revision offline',async({page,context})=>{
  test.skip(!process.env.AI_DJANGO_TEST_PATH,'Requires isolated Django 5.2.');
  await page.goto(route+'#'+id);
  const source=(await page.getByRole('region',{name:title,exact:true}).locator('pre code').textContent())!;
  await expect.poll(()=>page.evaluate(()=>Boolean(navigator.serviceWorker?.controller)),{timeout:20000}).toBe(true);
  await page.getByRole('button',{name:'حفظ للمطالعة بدون إنترنت',exact:true}).press('Enter');
  await expect(page.getByRole('button',{name:'إزالة النسخة المحفوظة بدون إنترنت',exact:true})).toBeVisible({timeout:60000});
  await page.close();await context.setOffline(true);
  const fresh=await context.newPage();
  await fresh.setViewportSize({width:320,height:800});
  const cdp=await context.newCDPSession(fresh);
  await cdp.send('Network.enable');await cdp.send('Network.setCacheDisabled',{cacheDisabled:true});
  expect((await fresh.goto(route+'#'+id))?.fromServiceWorker()).toBe(true);
  const actual=(await fresh.getByRole('region',{name:title,exact:true}).locator('pre code').textContent())!;
  expect(actual).toBe(source);verify(actual);
  const lab=fresh.getByRole('region',{name:title,exact:true});
  await lab.locator('summary').press('Enter');
  await expect(lab).toContainText('عدد الدوال وحده لا يثبت هوية السجل');
  await expect(lab).toContainText('دليل على الدالة المسجلة وليس على التزام حقيقي');
  await expect(fresh.locator('.learning-activities')).toHaveAttribute('data-offline-content-version',String(getTopicLearningContent('services-selectors')!.contentVersion));
});
