import {expect,test} from '@playwright/test';
import {spawnSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {getTopicLearningContent} from '../src/lib/learningContent';

const slug='fastapi-backend',route='/learn/'+slug,id='fastapi-alias-contract-proof';
const title='مختبر FastAPI: هل اسم الحقل في schema يطابق الطلب والرد الفعلي؟';
const run=(source:string)=>spawnSync('python3',['-I','-B','-c',source],{
  env:{NODE_ENV:'test',PATH:process.env.PATH!},encoding:'utf8',timeout:15000,
});
function verify(source:string,mutants=false){
  const syntax=run('import ast,base64; ast.parse(base64.b64decode("'+Buffer.from(source).toString('base64')+'"))');
  expect(syntax.status,syntax.stderr).toBe(0);
  if(process.env.AI_FASTAPI_TEST!=='1')return;
  const actual=run(source);
  expect(actual.status,actual.stderr).toBe(0);
  if(actual.stderr.trim())expect(actual.stderr.trim()).toMatch(/^.+fastapi\/testclient\.py:\d+: StarletteDeprecationWarning: Using `httpx` with `starlette\.testclient` is deprecated; install `httpx2` instead\.\n\s+from starlette\.testclient import TestClient as TestClient\s+# noqa$/);
  expect(actual.stdout.trim().split('\n')).toEqual([
    'canonical and legacy: same public reply and internal fields',
    '4 rejected requests: handler not entered',
    'same advertised fields; debug-training actually returns code',
    'legacyCode accepted but absent from generated request properties',
    '4 raw duplicates: baseline 200; explicit guard 400, no entry',
    'unique legacy accepted; distinct aliases still 422; 8 handler entries',
    'ASGI preview only; no database, authentication or external HTTP',
  ]);
  if(!mutants)return;
  for(const [before,after] of [
    ['AliasChoices("equipmentCode", "legacyCode")','AliasChoices("equipmentCode", "otherCode")'],
    ['extra="forbid", strict=True','extra="ignore", strict=True'],
    ['extra="forbid", strict=True','extra="forbid", strict=False'],
    ['serialization_alias="equipmentCode"','serialization_alias="itemCode"'],
    ['response_model_by_alias=False','response_model_by_alias=True'],
    ['if key in result:', 'if key in result and result[key] != value:'],
    ['object_pairs_hook=unique_pairs', 'object_pairs_hook=dict'],
    ['status_code=400, detail="duplicate JSON name"', 'status_code=422, detail="duplicate JSON name"'],
    ['dependencies=[Depends(reject_duplicate_names)]', 'dependencies=[]'],
  ]){
    const changed=source.replace(before,after);
    expect(changed).not.toBe(source);
    const bad=run(changed);
    expect(bad.status).not.toBe(0);
    expect(bad.stderr).toContain('AssertionError');
    expect(bad.stdout).not.toContain('ASGI preview only; no database, authentication or external HTTP');
  }
}

for(const javaScriptEnabled of [true,false]){
  test('FastAPI alias contract source and prediction scripts '+javaScriptEnabled,async({browser,baseURL})=>{
    const context=await browser.newContext({baseURL,javaScriptEnabled,viewport:{width:320,height:800}});
    try{
      const page=await context.newPage();
      await page.goto(route+'#'+id);
      const lab=page.getByRole('region',{name:title,exact:true});
      await expect(lab.getByRole('heading')).toBeFocused();
      const source=(await lab.locator('pre code').textContent())!;
      verify(source,javaScriptEnabled);
      const summary=lab.locator('summary');
      expect((await summary.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await summary.press('Enter');
      await expect(lab.locator('details')).toContainText('سجل دخول المعالج لم يزد');
      await expect(lab.locator('details')).toContainText('نفس المواصفة لا تثبت تطابق الرد الفعلي');
      await expect(lab.locator('details')).toContainText('extra=forbid لا يستعيد اسمًا فقده المحلل');
      await expect(lab.locator('details')).toContainText('الاسمان المختلفان ما زالا يرفضان 422');
      await expect(lab.locator('details')).toContainText('رغم قبوله بالفعل كاسم بديل');
      await page.evaluate(()=>document.documentElement.style.fontSize='32px');
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
      await page.evaluate(()=>document.documentElement.style.fontSize='16px');
      if(javaScriptEnabled){
        await context.grantPermissions(['clipboard-read','clipboard-write']);
        await lab.getByRole('button',{name:'نسخ مختبر أسماء الحقول في FastAPI'}).press('Enter');
        await expect.poll(()=>page.evaluate(()=>navigator.clipboard.readText())).toBe(source);
      }
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس الدرس'}).press('Enter');
      await expect(page.locator('#reader-example-index-link-'+id)).toBeFocused();
    }finally{await context.close();}
  });
}

test('genuine saved FastAPI lesson keeps alias proof and version offline',async({page,context})=>{
  await page.setViewportSize({width:320,height:800});
  await page.goto(route+'#'+id);
  const source=(await page.getByRole('region',{name:title,exact:true}).locator('pre code').textContent())!;
  await expect.poll(()=>page.evaluate(()=>Boolean(navigator.serviceWorker?.controller)),{timeout:20000}).toBe(true);
  await page.getByRole('button',{name:'حفظ للمطالعة بدون إنترنت',exact:true}).click();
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
  expect((await fresh.goto(route+'#'+id))?.fromServiceWorker()).toBe(true);
  const lab=fresh.getByRole('region',{name:title,exact:true});
  await expect(lab.getByRole('heading')).toBeFocused();
  const recovered=(await lab.locator('pre code').textContent())!;
  expect(recovered).toBe(source);
  verify(recovered);
  await lab.locator('summary').press('Enter');
  await expect(lab.locator('details')).toContainText('نفس المواصفة لا تثبت تطابق الرد الفعلي');
  await expect(lab.locator('details')).toContainText('extra=forbid لا يستعيد اسمًا فقده المحلل');
  await expect(lab.locator('details')).toContainText('الاسمان المختلفان ما زالا يرفضان 422');
  await expect(fresh.locator('.learning-activities')).toHaveAttribute('data-offline-content-version',String(getTopicLearningContent(slug)!.contentVersion));
});

test('both extracted archives preserve FastAPI alias source and blank rubric',async({page,browser},testInfo)=>{
  await page.goto(route+'#'+id);
  const source=(await page.getByRole('region',{name:title,exact:true}).locator('pre code').textContent())!;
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
      const entry=reader.locator('#archive-example-link-'+id);
      await entry.press('Enter');
      const lab=reader.getByRole('region',{name:title,exact:true});
      await expect(lab.getByRole('heading')).toBeFocused();
      const code=(await lab.locator('pre code').textContent())!;
      expect(code).toBe(source);
      verify(code);
      await lab.locator(':scope > details > summary').press('Enter');
      await expect(lab).toContainText('نفس المواصفة لا تثبت تطابق الرد الفعلي');
      await expect(lab).toContainText('extra=forbid لا يستعيد اسمًا فقده المحلل');
      expect(readFileSync(folder+'learning-summary.md','utf8')).toContain('legacyCode المقبول ليس خاصية');
      expect(readFileSync(folder+'learning-summary.md','utf8')).toContain('17 طلب معاينة وقراءة مواصفة وثمانية إدخالات');
      expect(readFileSync(folder+'rubric-evidence-'+slug+'.md','utf8')).toContain('لم يُفحص بعد');
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس هذا الملف'}).press('Enter');
      await expect(entry).toBeFocused();
      expect(await reader.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }
    expect(network).toEqual([]);
  }finally{await context.close();}
});
