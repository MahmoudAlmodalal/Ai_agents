import {expect,test} from '@playwright/test';
import {spawnSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {getTopicLearningContent} from '../src/lib/learningContent';

const slug='fastapi-backend',route='/learn/'+slug,id='fastapi-query-cardinality-proof';
const title='مختبر FastAPI: معامل query تكرر مرتين، هل هذا مسموح؟';

function run(source:string){
  return spawnSync('python3',['-I','-c',source],{env:{NODE_ENV:'test',PATH:process.env.PATH!},encoding:'utf8',timeout:15000});
}
function verify(source:string){
  const syntax=run('import ast,base64; ast.parse(base64.b64decode("'+Buffer.from(source).toString('base64')+'"))');
  expect(syntax.status,syntax.stderr).toBe(0);
  if(process.env.AI_FASTAPI_TEST!=='1')return;
  const good=run(source);
  expect(good.status,good.stderr).toBe(0);
  expect(good.stdout.trim().split('\n')).toEqual([
    "absent: 200",
    "two categories: 200",
    "reverse categories: 200",
    "same category twice: 200",
    "empty category: 422",
    "comma category: 422",
    "unknown category: 422",
    "empty limit: 422",
    "baseline 0 then 3: 200",
    "baseline 3 then 0: 422",
    "contract 0 then 3: 400",
    "contract 3 then 0: 400",
    "contract equal limits: 400",
    "single limit: 200",
    "baseline typo: 200",
    "contract typo: 400",
    "contract known plus unknown: 400",
    "encoded scalar repeated: 400",
    "encoded scalar single: 200",
    "encoded list name: 200",
    "capital name: 400",
    "repeated and unknown: 400",
    "400 documented explicitly for contract, not baseline",
    "ASGI TestClient only; no external server, database or project API",
  ]);
  for(const mutated of [
    source.replace('len(request.query_params.getlist("limit")) > 1','False'),
    source.replace('len(request.query_params.getlist("limit")) > 1','len(set(request.query_params.getlist("limit"))) > 1'),
    source.replace('return {"category": category, "limit": limit}','return {"category": sorted(category) if category else None, "limit": limit}'),
    source.replace('Query(ge=1, le=5)','Query(ge=0, le=5)'),
    source.replace('responses={400: {"description": "Repeated scalar limit or unknown parameter"}}','responses={}'),
    source.replace('set(request.query_params.keys()) - {"category", "limit"}','set()'),
    source.replace('set(request.query_params.keys()) - {"category", "limit"}','{key.lower() for key in request.query_params.keys()} - {"category", "limit"}'),
    source.replace('called.append(True)','pass'),
  ]){
    expect(mutated).not.toBe(source);
    const bad=run(mutated);
    expect(bad.status).not.toBe(0);
    expect(bad.stderr).toContain('AssertionError');
    expect(bad.stdout).not.toContain('ASGI TestClient only');
  }
}

for(const javaScriptEnabled of [true,false]){
  test('FastAPI query cardinality distinguishes list from ambiguous scalar (scripts '+javaScriptEnabled+')',async({browser,baseURL})=>{
    const context=await browser.newContext({baseURL,javaScriptEnabled,viewport:{width:320,height:800}});
    try{
      const page=await context.newPage();
      await page.goto(route+'#'+id);
      const lab=page.getByRole('region',{name:title,exact:true});
      await expect(lab.getByRole('heading')).toBeFocused();
      const code=(await lab.locator('pre code').textContent())!;
      verify(code);
      const summary=lab.locator('summary');
      expect((await summary.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await summary.press('Enter');
      await expect(lab.getByRole('listitem')).toHaveCount(5);
      await expect(lab.locator('details')).toContainText('رغم وجود قيمة صفر غير صالحة');
      await expect(lab.locator('details')).toContainText('كذلك limit=2 مرتين');
      await expect(lab.locator('details')).toContainText('الاسم limt في baseline يُتجاهل');
      await expect(lab.locator('details')).toContainText('%6cimit');
      await expect(lab).toContainText('لم نفحص SQLAlchemy أو PostgreSQL');
      if(javaScriptEnabled){
        await context.grantPermissions(['clipboard-read','clipboard-write']);
        await lab.getByRole('button',{name:'نسخ مختبر معاملات query في FastAPI'}).press('Enter');
        await expect.poll(()=>page.evaluate(()=>navigator.clipboard.readText())).toBe(code);
      }
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس الدرس'}).press('Enter');
      await expect(page.locator('#reader-example-index-link-'+id)).toBeFocused();
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }finally{await context.close();}
  });
}

test('FastAPI query cardinality source executes with the exact installed runtime',async({page})=>{
  test.skip(process.env.AI_FASTAPI_TEST!=='1','Requires a local FastAPI/Pydantic v2/TestClient runtime.');
  await page.goto(route+'#'+id);
  verify((await page.getByRole('region',{name:title,exact:true}).locator('pre code').textContent())!);
});

test('FastAPI query cardinality is preserved by genuine saved lesson navigation',async({page,context})=>{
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
  await lab.locator('summary').press('Enter');
  await expect(lab.locator('details')).toContainText('الفاصلة ليست تلقائيًا فاصل قائمة');
  await expect(lab.locator('details')).toContainText('الاسم limt في baseline يُتجاهل');
  if(process.env.AI_FASTAPI_TEST==='1'){
    const fixture=run((await lab.locator('pre code').textContent())!);
    expect(fixture.status,fixture.stderr).toBe(0);
    expect(fixture.stdout).toContain('encoded scalar repeated: 400');
  }
  await expect(fresh.locator('.learning-activities')).toHaveAttribute('data-offline-content-version',String(getTopicLearningContent(slug)!.contentVersion));
  expect(await fresh.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
});

test('both extracted archives preserve exact FastAPI query cardinality source and blank rubric',async({page,browser},testInfo)=>{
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
      verify(code);
      await lab.locator(':scope > details > summary').press('Enter');
      await expect(lab).toContainText('الفاصلة ليست تلقائيًا فاصل قائمة');
      await expect(lab).toContainText('الاسم limt في baseline يُتجاهل');
      expect(readFileSync(folder+'learning-summary.md','utf8')).toContain('مختبر معاملات query يختبر 22 طلب TestClient');
      expect(readFileSync(folder+'rubric-evidence-'+slug+'.md','utf8')).toContain('لم يُفحص بعد');
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس هذا الملف'}).press('Enter');
      await expect(entry).toBeFocused();
      expect(await reader.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }
    expect(network).toEqual([]);
  }finally{await context.close();}
});
