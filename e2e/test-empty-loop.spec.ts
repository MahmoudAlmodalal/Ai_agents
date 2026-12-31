import {expect,test} from '@playwright/test';
import {spawnSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {getTopicLearningContent} from '../src/lib/learningContent';

const slug='full-stack-journey-testing',route='/learn/'+slug;
const anchor='test-empty-loop-proof',title='مختبر Playwright: الاختبار نجح، بس ما فحص ولا صف';
const name='empty_loop_lab.mjs';
const run=(source:string)=>spawnSync(process.execPath,['--input-type=module'],{
  input:source,env:{NODE_ENV:'test',PATH:process.env.PATH!,...(process.env.AI_CHROMIUM?{CHROMIUM_EXECUTABLE:process.env.AI_CHROMIUM}:{})},
  encoding:'utf8',timeout:30000,
});
function verify(source:string){
  const result=run(source);
  expect(result.status,result.stderr).toBe(0);
  expect(result.stderr).toBe('');
  expect(result.stdout.trim().split('\n')).toEqual([
    'correct: checks=2 weak=pass count=pass exact=pass visible=pass contract=pass',
    'missing: checks=0 weak=pass count=fail exact=fail visible=pass contract=fail',
    'wrong-id: checks=2 weak=pass count=pass exact=fail visible=pass contract=fail',
    'wrong-state: checks=2 weak=fail count=pass exact=fail visible=pass contract=fail',
    'empty-ok: checks=0 weak=pass count=pass exact=pass visible=pass contract=pass',
    'empty-no-message: checks=0 weak=pass count=pass exact=fail visible=pass contract=fail',
    'hidden-row: checks=2 weak=pass count=pass exact=pass visible=fail contract=fail',
    'hidden-empty-message: checks=0 weak=pass count=pass exact=pass visible=fail contract=fail',
    'Static local DOM only; live loading, API and database NOT RUN',
  ]);
}
function mutations(source:string){
  for(const [before,after,diagnostic] of [
    ['assert.deepEqual(values, wantedRows);','assert.equal(values.length, wantedRows.length);','wrong-id'],
    ['assert.equal(await statusNode.textContent(), wantedStatus);','// Dropped message assertion','empty-no-message'],
    ['.locator("tbody tr");','.locator("tbody tr.missing");','correct'],
    ['assert.equal(await row.isVisible(), true);','// Dropped row visibility','hidden-row'],
    ['assert.equal(await statusNode.isVisible(), true);','// Dropped status visibility','hidden-empty-message'],
    ['exact === "pass" && visible === "pass"','exact === "pass"','hidden-row'],
  ]){
    const changed=source.replace(before,after);
    expect(changed).not.toBe(source);
    const result=run(changed);
    expect(result.status).not.toBe(0);
    expect(result.stderr).toContain('AssertionError');
    expect(result.stderr).toContain(diagnostic);
  }
}
for(const javaScriptEnabled of [true,false]){
  test('actual Chromium DOM fixture exposes a passing zero-assertion loop scripts '+javaScriptEnabled,async({browser,baseURL})=>{
    const context=await browser.newContext({baseURL,javaScriptEnabled,viewport:{width:320,height:800}});
    try{
      const page=await context.newPage();await page.goto(route+'#'+anchor);
      const lab=page.getByRole('region',{name:title,exact:true});
      await expect(lab.getByRole('heading')).toBeFocused();
      const source=(await lab.locator('pre.code-content code').textContent())!;
      verify(source);mutations(source);
      const summary=lab.locator('summary');expect((await summary.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await summary.press('Enter');
      await expect(lab.locator('details')).toContainText('الحلقة تمرّ مع صفر تأكيد');
      await expect(lab.locator('details')).toContainText('الرسالة المطلوبة غائبة');
      await expect(lab.locator('details')).toContainText('وجود النص في DOM ليس دليلًا على ظهوره');
      await expect(lab).toContainText('لا API أو قاعدة بيانات أو اختبار تحميل حي أو صلاحيات');
      if(javaScriptEnabled){
        await context.grantPermissions(['clipboard-read','clipboard-write']);
        await lab.getByRole('button',{name:'نسخ مختبر الحلقة الفارغة'}).press('Enter');
        await expect.poll(()=>page.evaluate(()=>navigator.clipboard.readText())).toBe(source);
      }
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس الدرس'}).press('Enter');
      await expect(page.locator('#reader-example-index-link-'+anchor)).toBeFocused();
      await lab.getByRole('link',{name:'راجع قوة تأكيد الاختبار'}).press('Enter');
      await expect(page.locator('#test-assertion-strength-proof')).toBeFocused();
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }finally{await context.close();}
  });
}
test('saved testing lesson finds the exact empty-loop example offline and preserves its version',async({page,context})=>{
  await page.setViewportSize({width:320,height:800});
  await page.goto(route+'#'+anchor);
  const source=(await page.getByRole('region',{name:title,exact:true}).locator('pre.code-content code').textContent())!;
  await expect.poll(()=>page.evaluate(()=>Boolean(navigator.serviceWorker?.controller)),{timeout:20000}).toBe(true);
  await page.getByRole('button',{name:'حفظ للمطالعة بدون إنترنت',exact:true}).press('Enter');
  await expect(page.getByRole('button',{name:'إزالة النسخة المحفوظة بدون إنترنت',exact:true})).toBeVisible({timeout:60000});
  await page.goto('/saved');await expect(page.locator('#saved-lesson-'+slug)).toBeVisible();
  await context.addInitScript(()=>Object.defineProperty(navigator,'onLine',{configurable:true,value:false}));
  const cdp=await context.newCDPSession(page);await cdp.send('Network.enable');await cdp.send('Network.setCacheDisabled',{cacheDisabled:true});
  await context.setOffline(true);
  expect((await page.reload())?.fromServiceWorker()).toBe(true);
  const search=page.getByRole('searchbox',{name:'ابحث في الدروس المحفوظة'});
  await search.fill('code: empty_loop_lab');
  const link=page.locator('a[data-saved-offline-example-slug="'+slug+'"][href="'+route+'#'+anchor+'"]');
  await expect(link).toHaveCount(1);
  await expect(page.locator('#saved-lesson-'+slug).locator('..')).toContainText(name);
  await search.press('Enter');await expect(link).toBeFocused();
  const [response]=await Promise.all([page.waitForResponse(r=>r.request().isNavigationRequest()&&new URL(r.url()).pathname===route),link.press('Enter')]);
  expect(response.fromServiceWorker()).toBe(true);
  const lab=page.getByRole('region',{name:title,exact:true});
  await expect(lab.getByRole('heading')).toBeFocused();
  expect(await lab.locator('pre.code-content code').textContent()).toBe(source);verify(source);
  await expect(page.locator('.learning-activities')).toHaveAttribute('data-offline-content-version',String(getTopicLearningContent(slug)!.contentVersion));
});
test('both extracted archives retain the exact zero-assertion loop lab and blank evidence sheet',async({page,browser},testInfo)=>{
  await page.goto(route+'#'+anchor);
  const source=(await page.getByRole('region',{name:title,exact:true}).locator('pre.code-content code').textContent())!;
  await page.goto('/dashboard');
  await expect(page.getByTestId('archive-readiness')).toContainText('الحزمتان جاهزتان للتجهيز',{timeout:30000});
  const context=await browser.newContext({offline:true,javaScriptEnabled:false,viewport:{width:320,height:800}});
  try{
    const reader=await context.newPage(),network:string[]=[];
    reader.on('request',r=>{if(/^https?:/.test(r.url()))network.push(r.url());});
    for(const [label,kind] of [['تنزيل مواد المسار فقط','materials'],['تنزيل الحزمة مع سجلاتي','personal']] as const){
      const [file]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:label,exact:true}).press('Enter')]);
      const root=testInfo.outputPath(kind);
      const unzip=spawnSync('python3',['-m','zipfile','-e',await file.path(),root],{encoding:'utf8'});
      expect(unzip.status,unzip.stderr).toBe(0);
      const folder=root+'/course/topics/'+slug+'/';
      await reader.goto(pathToFileURL(folder+'lesson.html').href);
      const entry=reader.locator('#archive-example-link-'+anchor);
      await expect(entry.locator('..').locator('[data-example-code-filename]')).toHaveText(name);
      await entry.press('Enter');
      const lab=reader.getByRole('region',{name:title,exact:true});
      await expect(lab.getByRole('heading')).toBeFocused();
      const actual=(await lab.locator('pre.code-content code').textContent())!;
      expect(actual).toBe(source);verify(actual);
      await lab.locator(':scope > details > summary').press('Enter');
      await expect(lab).toContainText('الحلقة تمرّ مع صفر تأكيد');
      expect(readFileSync(folder+'learning-summary.md','utf8')).toContain('يلزم تطابق القيم والظهور معًا');
      expect(readFileSync(folder+'rubric-evidence-'+slug+'.md','utf8')).toContain('لم يُفحص بعد');
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس هذا الملف'}).press('Enter');
      await expect(entry).toBeFocused();
      expect(await reader.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }
    expect(network).toEqual([]);
  }finally{await context.close();}
});
