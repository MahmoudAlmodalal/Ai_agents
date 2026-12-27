import {expect,test} from '@playwright/test';
import {spawnSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {getTopicLearningContent} from '../src/lib/learningContent';

const slug='backend-architecture-api-contracts',route='/learn/'+slug;
const anchor='api-json-id-precision-proof',title='مختبر: معرّفان مختلفان صاروا نفس الرقم في الواجهة';
const filename='json_id_precision_lab.mjs';
const run=(source:string)=>spawnSync(process.execPath,['--input-type=module','--eval',source],{
  env:{NODE_ENV:'test',PATH:process.env.PATH!},encoding:'utf8',timeout:5000,
});
function verify(source:string){
  const result=run(source);
  expect(result.status,result.stderr).toBe(0);
  expect(result.stderr).toBe('');
  expect(result.stdout.trim().split('\n')).toEqual([
    "Numbers: 2 1 [ 'B' ]",
    "Strings: 2 [ '9007199254740992', '9007199254740993' ]",
    'Unsafe numeric input rejected; IDs preserved',
    'Real API, database and browser UI NOT RUN',
  ]);
  const mutation=source.replace('map.set(row.id, row.label)','map.set(String(Number(row.id)), row.label)');
  expect(mutation).not.toBe(source);
  const failed=run(mutation);
  expect(failed.status).not.toBe(0);
  expect(failed.stderr).toContain('AssertionError');
  const withoutGuard=source.replace('typeof row.id !== "string" || !/^[0-9]+$/.test(row.id)','false');
  expect(withoutGuard).not.toBe(source);
  expect(run(withoutGuard).status).not.toBe(0);
}
for(const javaScriptEnabled of [true,false]){
  test('JSON integer identity loss and string contract use actual rendered code scripts '+javaScriptEnabled,async({browser,baseURL})=>{
    const context=await browser.newContext({baseURL,javaScriptEnabled,viewport:{width:320,height:800}});
    try{
      const page=await context.newPage();await page.goto(route+'#'+anchor);
      const lab=page.getByRole('region',{name:title,exact:true});
      await expect(lab.getByRole('heading')).toBeFocused();
      const source=(await lab.locator('pre.code-content code').textContent())!;
      verify(source);
      const summary=lab.locator('summary');
      expect((await summary.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await summary.press('Enter');
      await expect(lab.locator('details')).toContainText('الخريطة لها مفتاح واحد وقيمته B');
      await expect(lab.locator('details')).toContainText('لا يستعيد البايتات الأصلية');
      await expect(lab).toContainText('لا اختبار API أو قاعدة بيانات أو واجهة متصفح فعلية');
      if(javaScriptEnabled){
        await context.grantPermissions(['clipboard-read','clipboard-write']);
        await lab.getByRole('button',{name:'نسخ مختبر دقة معرّفات JSON'}).press('Enter');
        await expect.poll(()=>page.evaluate(()=>navigator.clipboard.readText())).toBe(source);
      }
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس الدرس'}).press('Enter');
      await expect(page.locator('#reader-example-index-link-'+anchor)).toBeFocused();
      await lab.getByRole('link',{name:'ارجع لمثال تكرار المعرّف قبل التحويل'}).press('Enter');
      await expect(page.locator('#api-list-duplicate-proof')).toBeFocused();
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }finally{await context.close();}
  });
}
test('saved lesson code search retains exact JSON ID example and version in a disconnected browser',async({page,context})=>{
  await page.setViewportSize({width:320,height:800});
  await page.goto(route+'#'+anchor);
  const source=(await page.getByRole('region',{name:title,exact:true}).locator('pre.code-content code').textContent())!;
  await expect.poll(()=>page.evaluate(()=>Boolean(navigator.serviceWorker?.controller)),{timeout:20000}).toBe(true);
  await page.getByRole('button',{name:'حفظ للمطالعة بدون إنترنت',exact:true}).press('Enter');
  await expect(page.getByRole('button',{name:'إزالة النسخة المحفوظة بدون إنترنت',exact:true})).toBeVisible({timeout:60000});
  await page.goto('/saved');
  await expect(page.locator('#saved-lesson-'+slug)).toBeVisible();
  await context.addInitScript(()=>Object.defineProperty(navigator,'onLine',{configurable:true,value:false}));
  const cdp=await context.newCDPSession(page);await cdp.send('Network.enable');await cdp.send('Network.setCacheDisabled',{cacheDisabled:true});
  await context.setOffline(true);
  expect((await page.reload())?.fromServiceWorker()).toBe(true);
  const search=page.getByRole('searchbox',{name:'ابحث في الدروس المحفوظة'});
  await search.fill('code: json_id_precision_lab');
  const link=page.locator('a[data-saved-offline-example-slug="'+slug+'"][href="'+route+'#'+anchor+'"]');
  await expect(link).toHaveCount(1);
  await expect(page.locator('#saved-lesson-'+slug).locator('..')).toContainText(filename);
  await search.press('Enter');await expect(link).toBeFocused();
  const [response]=await Promise.all([page.waitForResponse(r=>r.request().isNavigationRequest()&&new URL(r.url()).pathname===route),link.press('Enter')]);
  expect(response.fromServiceWorker()).toBe(true);
  const lab=page.getByRole('region',{name:title,exact:true});
  await expect(lab.getByRole('heading')).toBeFocused();
  expect(await lab.locator('pre.code-content code').textContent()).toBe(source);
  verify(source);
  await expect(page.locator('.learning-activities')).toHaveAttribute('data-offline-content-version',String(getTopicLearningContent(slug)!.contentVersion));
});
test('both actual extracted course ZIPs preserve the JSON ID example and blank evidence sheet',async({page,browser},testInfo)=>{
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
      await expect(entry.locator('..').locator('[data-example-code-filename]')).toHaveText(filename);
      await entry.press('Enter');
      const lab=reader.getByRole('region',{name:title,exact:true});
      await expect(lab.getByRole('heading')).toBeFocused();
      const actual=(await lab.locator('pre.code-content code').textContent())!;
      expect(actual).toBe(source);verify(actual);
      await lab.locator(':scope > details > summary').press('Enter');
      await expect(lab).toContainText('لا يستعيد البايتات الأصلية');
      expect(readFileSync(folder+'learning-summary.md','utf8')).toContain('نوع المعرّف يحفظ هوية السجل');
      expect(readFileSync(folder+'rubric-evidence-'+slug+'.md','utf8')).toContain('لم يُفحص بعد');
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس هذا الملف'}).press('Enter');
      await expect(entry).toBeFocused();
      expect(await reader.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }
    expect(network).toEqual([]);
  }finally{await context.close();}
});
