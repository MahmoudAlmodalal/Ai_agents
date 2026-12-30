import { expect, test } from '@playwright/test';
import { spawnSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import { readFileSync } from 'node:fs';
import { getTopicLearningContent } from '../src/lib/learningContent';

const route = '/learn/full-stack-journey-testing';
const id = 'test-fixture-isolation-proof';
const title = 'مختبر: الاختبار بنجح مع المجموعة، وبيفشل لوحده';

function execute(source:string){
  return spawnSync('python3',['-I','-c',source],{
    env:{NODE_ENV:'test',PATH:process.env.PATH!},encoding:'utf8',timeout:10000,
  });
}
function verify(source:string){
  const result=execute(source);
  expect(result.status,result.stderr).toBe(0);
  expect(result.stderr).toBe('');
  expect(result.stdout.trim().split('\n')).toEqual([
    'shared forward ran: 2 failed: []',
    "shared reverse ran: 2 failed: ['test_duplicate', 'test_create']",
    "shared alone ran: 1 failed: ['test_duplicate']",
    'isolated forward ran: 2 failed: []',
    'isolated reverse ran: 2 failed: []',
    'isolated alone ran: 1 failed: []',
    'setup error / tearDown only ran=1 body=0 errors=1 failures=0 events=open-A left=A,KEEP',
    'setup error / registered cleanup ran=1 body=0 errors=1 failures=0 events=open-A,cleanup-A left=KEEP',
    'body failure / registered cleanup ran=1 body=1 errors=0 failures=1 events=open-A,open-B,body,tearDown,cleanup-B,cleanup-A left=KEEP',
    'fixture comparison: OK',
  ]);
}


for (const javaScriptEnabled of [true, false]) {
  test('test fixtures with forward, reverse and standalone execution at 320px, scripts ' + javaScriptEnabled, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto(route + '#' + id);
      const example = page.getByRole('region', { name: title, exact: true });
      await expect(example.getByRole('heading')).toBeFocused();
      const source = await example.locator('pre code').textContent();
      verify(source!);
      const summary = example.locator('summary');
      await expect(example.getByRole('list')).toHaveCount(0);
      expect((await summary.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await summary.press('Enter');
      await expect(example.getByRole('listitem')).toHaveCount(9);
      await expect(example.locator('details')).toContainText('لا أن كل اختبار في النسخة الأولى نجح');
      await expect(example.locator('details')).toContainText('body=0');
      await expect(example.locator('details')).toContainText('يبقى KEEP');
      await expect(example).toContainText('لا تثبت عزل قاعدة بيانات أو اختبارات متوازية أو Full-Stack حقيقي');
      if (javaScriptEnabled) {
        await context.grantPermissions(['clipboard-read', 'clipboard-write']);
        await example.getByRole('button', { name: 'نسخ مختبر استقلال الاختبارات' }).press('Enter');
        await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe(source);
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
      await example.getByRole('link', { name: 'ارجع لنفس المثال في فهرس الدرس' }).press('Enter');
      await expect(page.locator('#reader-example-index-link-' + id)).toBeFocused();
    } finally {
      await context.close();
    }
  });
}

test('actual cached isolation example verifies setup failures, targeted cleanup and LIFO order despite body failure',async({page,context})=>{
  await page.setViewportSize({width:320,height:800});
  await page.goto(route+'#'+id);
  const source=(await page.getByRole('region',{name:title,exact:true}).locator('pre code').textContent())!;
  for(const [from,to] of [
    ['self.addCleanup(self.release, "A")','if not setup_failure: self.addCleanup(self.release, "A")'],
    ['resources.remove(token)','resources.clear()'],
    ['self.fail("intentional body failure")','pass'],
    ['self.addCleanup(self.release, "B")','self.addCleanup(self.release, "A")'],
  ]){
    const variant=source.replace(from,to);expect(variant).not.toBe(source);
    const bad=execute(variant);
    expect(bad.status).not.toBe(0);
    expect(bad.stderr).toContain('AssertionError');
    expect(bad.stdout).not.toContain('fixture comparison: OK');
  }
  await expect.poll(()=>page.evaluate(()=>Boolean(navigator.serviceWorker?.controller)),{timeout:20000}).toBe(true);
  await page.getByRole('button',{name:'حفظ للمطالعة بدون إنترنت',exact:true}).press('Enter');
  const saved=page.getByRole('button',{name:'إزالة النسخة المحفوظة بدون إنترنت',exact:true});
  const error=page.locator('[aria-label="أدوات قراءة الموضوع"]').getByRole('alert');
  await expect(saved.or(error)).toBeVisible({timeout:90000});
  if(await error.isVisible())throw Error('Save refused: '+await error.innerText());
  const fresh=await context.newPage();await fresh.setViewportSize({width:320,height:800});
  const cdp=await context.newCDPSession(fresh);await cdp.send('Network.enable');await cdp.send('Network.setCacheDisabled',{cacheDisabled:true});
  await page.close();await context.setOffline(true);
  expect((await fresh.goto(route+'#'+id))?.fromServiceWorker()).toBe(true);
  const lab=fresh.getByRole('region',{name:title,exact:true});
  await expect(lab.getByRole('heading')).toBeFocused();
  const offline=(await lab.locator('pre code').textContent())!;
  expect(offline).toBe(source);verify(offline);
  await lab.locator('summary').press('Enter');
  await expect(lab).toContainText('تنظيف الموارد ليس نجاح اختبار العقد');
  await expect(fresh.locator('.learning-activities')).toHaveAttribute('data-offline-content-version',String(getTopicLearningContent('full-stack-journey-testing')!.contentVersion));
  expect(await fresh.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
});

test('both extracted archives preserve the new fixture lifecycle evidence and exact source',async({page,browser},testInfo)=>{
  await page.goto(route+'#'+id);
  const source=(await page.getByRole('region',{name:title,exact:true}).locator('pre code').textContent())!;
  await page.goto('/dashboard');
  await expect(page.getByTestId('archive-readiness')).toContainText('الحزمتان جاهزتان للتجهيز',{timeout:30000});
  const context=await browser.newContext({offline:true,javaScriptEnabled:false,viewport:{width:320,height:800}});
  try{
    const reader=await context.newPage(),network:string[]=[];
    reader.on('request',req=>{if(/^https?:/.test(req.url()))network.push(req.url());});
    for(const [label,kind] of [['تنزيل مواد المسار فقط','materials'],['تنزيل الحزمة مع سجلاتي','personal']] as const){
      const [file]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:label,exact:true}).press('Enter')]);
      const root=testInfo.outputPath(kind);
      const unzip=spawnSync('python3',['-m','zipfile','-e',await file.path(),root],{encoding:'utf8'});
      expect(unzip.status,unzip.stderr).toBe(0);
      const folder=root+'/course/topics/full-stack-journey-testing/';
      await reader.goto(pathToFileURL(folder+'lesson.html').href);
      const entry=reader.locator('#archive-example-link-'+id);
      await entry.press('Enter');
      const lab=reader.getByRole('region',{name:title,exact:true});
      await expect(lab.getByRole('heading')).toBeFocused();
      const recovered=(await lab.locator('pre code').textContent())!;
      expect(recovered).toBe(source);verify(recovered);
      await lab.locator(':scope > details > summary').press('Enter');
      await expect(lab).toContainText('تنظيف الموارد ليس نجاح اختبار العقد');
      expect(readFileSync(folder+'learning-summary.md','utf8')).toContain('ran=1/error=1 لكن body=0');
      expect(readFileSync(folder+'rubric-evidence-full-stack-journey-testing.md','utf8')).toContain('لم يُفحص بعد');
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس هذا الملف'}).press('Enter');
      await expect(entry).toBeFocused();
      expect(await reader.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }
    expect(network).toEqual([]);
  }finally{await context.close();}
});
