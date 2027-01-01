import {expect,test} from '@playwright/test';
import {spawnSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {getTopicLearningContent} from '../src/lib/learningContent';

const slug='fastapi-backend',route='/learn/'+slug,id='fastapi-response-boundary-proof';
const title='مختبر FastAPI: هل response_model يحمي أي رد نرجعه للعميل؟';

function run(source:string){
  return spawnSync('python3',['-I','-B','-c',source],{
    env:{NODE_ENV:'test',PATH:process.env.PATH!},encoding:'utf8',timeout:15000,
  });
}
function verifySyntax(source:string){
  const syntax=run('import ast,base64; ast.parse(base64.b64decode("'+Buffer.from(source).toString('base64')+'"))');
  expect(syntax.status,syntax.stderr).toBe(0);
  expect(source).toContain('FastAPI(debug=False)');
}
function verifyRuntime(source:string){
  verifySyntax(source);
  const good=run(source);
  expect(good.status,good.stderr).toBe(0);
  if(good.stderr.trim())expect(good.stderr).toMatch(/StarletteDeprecationWarning: Using `httpx` with `starlette.testclient` is deprecated/);
  expect(good.stdout.trim().split('\n')).toEqual([
    "good 200 200 200",
    "text 500 200 500",
    "missing 500 200 500",
    "negative 500 200 500",
    "invalid path: 422 before handler; invalid output: 500 after handler",
    "same declared schema; raw response still has internal field and invalid values",
    "developer test: ResponseValidationError at response.available",
    "invalid request: 422, writes=0",
    "invalid response: 500, writes=1",
    "read after response failure: SAVE-1 / 0, writes=1",
    "valid response: 201, two exact memory records",
    "projection absent [3, 1, 2, 1]",
    "projection explicit [3, 3, 2, 1]",
    "projection changed [3, 3, 3, 3]",
    "projection materialized [3, 3, 2, 1]",
    "same declared PublicHint schema; four projection policies",
    "ASGI fixtures only: no database, authentication or external server",
  ]);
  for(const [mutated,error] of [
    [source.replace('return fixture(case)','return JSONResponse(content=fixture(case))'), 'AssertionError'],
    [source.replace('return JSONResponse(content=public.model_dump(mode="json"))','return JSONResponse(content=fixture(case))'), 'AssertionError'],
    [source.replace('Field(strict=True, ge=0)','Field(ge=0)'), 'AssertionError'],
    [source.replace('Field(strict=True, ge=0)','Field(strict=True)'), 'AssertionError'],
    [source.replace('ConfigDict(extra="ignore")','ConfigDict(extra="forbid")'), 'AssertionError'],
    [source.replace('saved[body.code] = row.copy()','saved[body.code] = row'), 'AssertionError'],
    [source.replace('saved[body.code] = row.copy()','pass'), 'AssertionError'],
    [source.replace('row["available"] = str(row["available"])','pass'), 'AssertionError'],
    [source.replace('response_model_exclude_unset=True','response_model_exclude_unset=False'), 'AssertionError'],
    [source.replace('response_model_exclude_none=True','response_model_exclude_none=False'), 'AssertionError'],
    [source.replace('response_model_exclude_defaults=True','response_model_exclude_defaults=False'), 'AssertionError'],
    [source.replace('PublicHint.model_validate(row).model_dump()','PublicHint.model_validate(row).model_dump(exclude_unset=True)'), 'AssertionError'],
  ] as const){
    expect(mutated).not.toBe(source);
    const bad=run(mutated);
    expect(bad.status).not.toBe(0);
    expect(bad.stderr).toContain(error);
    expect(bad.stdout).not.toContain('ASGI fixtures only: no database, authentication or external server');
  }
}

for(const javaScriptEnabled of [true,false]){
  test('FastAPI response boundary tests exact status and public fields (scripts '+javaScriptEnabled+')',async({browser,baseURL})=>{
    const context=await browser.newContext({baseURL,javaScriptEnabled,viewport:{width:320,height:800}});
    try{
      const page=await context.newPage();
      await page.goto(route+'#'+id);
      const lab=page.getByRole('region',{name:title,exact:true});
      await expect(lab.getByRole('heading')).toBeFocused();
      const code=(await lab.locator('pre code').textContent())!;
      verifySyntax(code);
      const summary=lab.locator('summary');
      expect((await summary.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await summary.press('Enter');
      await expect(lab.getByRole('listitem')).toHaveCount(6);
      await expect(lab.locator('details')).toContainText('خطأ خادم 500 في هذا الإعداد الافتراضي');
      await expect(lab.locator('details')).toContainText('JSONResponse المباشر لا يلتزم به تلقائيًا');
      await expect(lab.locator('details')).toContainText('الحالة 500 لا تثبت عدم الكتابة');
      await expect(lab.locator('details')).toContainText('فلا يستطيع استبعاد غير المحدّد استعادة الغياب الأصلي');
      await expect(lab).toContainText('لم نفحص قاعدة بيانات أو مصادقة أو تفويضًا');
      if(javaScriptEnabled){
        await context.grantPermissions(['clipboard-read','clipboard-write']);
        await lab.getByRole('button',{name:'نسخ مختبر حدود نموذج استجابة FastAPI'}).press('Enter');
        await expect.poll(()=>page.evaluate(()=>navigator.clipboard.readText())).toBe(code);
      }
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس الدرس'}).press('Enter');
      await expect(page.locator('#reader-example-index-link-'+id)).toBeFocused();
      await lab.getByRole('link',{name:'قارن مع فحص عقد الطلب الصارم'}).press('Enter');
      await expect(page).toHaveURL('/learn/fastapi-backend#fastapi-strict-contract-proof');
      await expect(page.locator('#fastapi-strict-contract-proof')).toBeFocused();
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
      await page.evaluate(()=>{document.documentElement.style.fontSize='32px';});
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }finally{await context.close();}
  });
}

test('FastAPI response boundary source executes with the exact installed runtime',async({page})=>{
  test.skip(process.env.AI_FASTAPI_TEST!=='1','Requires local FastAPI, Pydantic v2 and TestClient.');
  await page.goto(route+'#'+id);
  verifyRuntime((await page.getByRole('region',{name:title,exact:true}).locator('pre code').textContent())!);
});

test('FastAPI response boundary is preserved by genuine saved lesson navigation',async({page,context})=>{
  await page.setViewportSize({width:320,height:800});
  await page.goto(route+'#'+id);
  const code=(await page.getByRole('region',{name:title,exact:true}).locator('pre code').textContent())!;
  await expect.poll(()=>page.evaluate(()=>Boolean(navigator.serviceWorker?.controller)),{timeout:20000}).toBe(true);
  await page.getByRole('button',{name:'حفظ للمطالعة بدون إنترنت',exact:true}).click();
  const saved=page.getByRole('button',{name:'إزالة النسخة المحفوظة بدون إنترنت',exact:true});
  const error=page.locator('[aria-label="أدوات قراءة الموضوع"]').getByRole('alert');
  await expect(saved.or(error)).toBeVisible({timeout:90000});
  if(await error.isVisible())throw Error('Save refused: '+await error.innerText());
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
  expect(await lab.locator('pre code').textContent()).toBe(code);
  if(process.env.AI_FASTAPI_TEST==='1'){
    const observed=run(code);
    expect(observed.status,observed.stderr).toBe(0);
    expect(observed.stdout).toContain('projection materialized [3, 3, 2, 1]');
  }
  await lab.locator('summary').press('Enter');
  await expect(lab.locator('details')).toContainText('JSONResponse المباشر لا يلتزم به تلقائيًا');
  await expect(lab.locator('details')).toContainText('الحالة 500 لا تثبت عدم الكتابة');
  await expect(lab.locator('details')).toContainText('فلا يستطيع استبعاد غير المحدّد استعادة الغياب الأصلي');
  await expect(fresh.locator('.learning-activities')).toHaveAttribute('data-offline-content-version',String(getTopicLearningContent(slug)!.contentVersion));
  expect(await fresh.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
});

test('both extracted archives preserve exact FastAPI response boundary source and blank rubric',async({page,browser},testInfo)=>{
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
      const folder=root+'/course/topics/'+slug+'/';
      await reader.goto(pathToFileURL(folder+'lesson.html').href);
      const entry=reader.locator('#archive-example-link-'+id);
      await entry.press('Enter');
      const lab=reader.getByRole('region',{name:title,exact:true});
      await expect(lab.getByRole('heading')).toBeFocused();
      const code=(await lab.locator('pre code').textContent())!;
      expect(code).toBe(source);
      verifySyntax(code);
      if(process.env.AI_FASTAPI_TEST==='1'){
        const observed=run(code);
        expect(observed.status,observed.stderr).toBe(0);
        expect(observed.stdout).toContain('projection explicit [3, 3, 2, 1]');
      }
      await lab.locator(':scope > details > summary').press('Enter');
      await expect(lab).toContainText('JSONResponse المباشر لا يلتزم به تلقائيًا');
      await expect(lab).toContainText('الحالة 500 لا تثبت عدم الكتابة');
      await expect(lab).toContainText('فلا يستطيع استبعاد غير المحدّد استعادة الغياب الأصلي');
      expect(readFileSync(folder+'learning-summary.md','utf8')).toContain('اختبر الرد الفعلي حتى لو وُثّق نموذج الخرج');
      expect(readFileSync(folder+'rubric-evidence-'+slug+'.md','utf8')).toContain('لم يُفحص بعد');
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس هذا الملف'}).press('Enter');
      await expect(entry).toBeFocused();
      expect(await reader.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }
    expect(network).toEqual([]);
  }finally{await context.close();}
});
