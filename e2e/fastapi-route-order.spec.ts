import {expect,test} from '@playwright/test';
import {spawnSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {getTopicLearningContent} from '../src/lib/learningContent';

const slug='fastapi-backend',route='/learn/'+slug,id='fastapi-route-order-proof';
const title='مختبر FastAPI: لماذا مسار current يرجع 422 رغم وجوده في OpenAPI؟';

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
    "dynamic first: both paths documented",
    "dynamic first: current 422",
    "dynamic first: numeric 200",
    "dynamic first: invalid 422",
    "static first: both paths documented",
    "static first: current 200",
    "static first: numeric 200",
    "static first: invalid 422",
    "registered 2: runtime current_choice; documented archived_choice",
    "registered 2: runtime archived_choice; documented current_choice",
    "registered 1: runtime current_choice; documented current_choice",
    "text matcher: same documented path and integer minimum 1",
    "text matcher: current 422",
    "text matcher: 7 200",
    "text matcher: 0 422",
    "text matcher: -1 422",
    "text matcher: not-a-number 422",
    "int matcher: same documented path and integer minimum 1",
    "int matcher: current 200",
    "int matcher: 7 200",
    "int matcher: 0 422",
    "int matcher: -1 404",
    "int matcher: not-a-number 404",
    "Local ASGI route matching only; no database, auth or network server",
  ]);
  for(const mutated of [
    source.replace('if not static_first:', 'if False:'),
    source.replace('if not static_first:', 'if True:'),
    source.replace('return {"handler": "current", "id": 41}', 'return {"handler": "current", "id": 42}'),
    source.replace('for operation in order:', 'for operation in reversed(order):'),
    source.replace('documented == order[-1]', 'documented == order[0]'),
    source.replace('return {"handler": "archived", "id": 42}', 'return {"handler": "archived", "id": 41}'),
    source.replace('path = "/equipment/{item_id:int}" if constrained else DYNAMIC', 'path = DYNAMIC'),
    source.replace('Path(ge=1)', 'Path(ge=0)'),
    source.replace('return {"handler": "positive", "id": item_id}', 'return {"handler": "positive", "id": 0}'),

  ]){
    expect(mutated).not.toBe(source);
    const bad=run(mutated);
    expect(bad.status).not.toBe(0);
    expect(bad.stderr).toContain('AssertionError');
    expect(bad.stdout).not.toContain('Local ASGI route matching only');
  }
}

for(const javaScriptEnabled of [true,false]){
  test('FastAPI route order distinguishes matching from validation (scripts '+javaScriptEnabled+')',async({browser,baseURL})=>{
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
      await expect(lab.locator('details')).toContainText('تعداد التسجيلات اثنان');
      await page.evaluate(()=>document.documentElement.style.fontSize='32px');
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
      await page.evaluate(()=>document.documentElement.style.fontSize='');
      await expect(lab.locator('details')).toContainText('لا ينتقل الموجّه تلقائيًا');
      await expect(lab.locator('details')).toContainText('وجود التوثيق ليس دليل الوصول للمعالج');
      await expect(lab.locator('details')).toContainText('الصفر يطابق حتى matcher الرقمي');
      await expect(lab).toContainText('لا قراءة كتالوج حقيقي');
      if(javaScriptEnabled){
        await context.grantPermissions(['clipboard-read','clipboard-write']);
        await lab.getByRole('button',{name:'نسخ مختبر ترتيب مسارات FastAPI'}).press('Enter');
        await expect.poll(()=>page.evaluate(()=>navigator.clipboard.readText())).toBe(code);
      }
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس الدرس'}).press('Enter');
      await expect(page.locator('#reader-example-index-link-'+id)).toBeFocused();
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }finally{await context.close();}
  });
}

test('FastAPI route order source executes with the exact installed runtime',async({page})=>{
  test.skip(process.env.AI_FASTAPI_TEST!=='1','Requires a local FastAPI/Pydantic v2/TestClient runtime.');
  await page.goto(route+'#'+id);
  verify((await page.getByRole('region',{name:title,exact:true}).locator('pre code').textContent())!);
});

test('FastAPI route order is preserved by genuine saved lesson navigation',async({page,context})=>{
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
  const offlineSource=(await lab.locator('pre code').textContent())!;
  expect(offlineSource).toBe(code);
  verify(offlineSource);
  await lab.locator('summary').press('Enter');
  await expect(lab.locator('details')).toContainText('وجود التوثيق ليس دليل الوصول للمعالج');
  await expect(lab.locator('details')).toContainText('الصفر يطابق حتى matcher الرقمي');
  await expect(fresh.locator('.learning-activities')).toHaveAttribute('data-offline-content-version',String(getTopicLearningContent(slug)!.contentVersion));
  expect(await fresh.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
});

test('both extracted archives preserve exact FastAPI route order source and blank rubric',async({page,browser},testInfo)=>{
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
      await expect(lab).toContainText('وجود التوثيق ليس دليل الوصول للمعالج');
      await expect(lab).toContainText('الصفر يطابق حتى matcher الرقمي');
      expect(readFileSync(folder+'learning-summary.md','utf8')).toContain('مختبر ترتيب مسارات FastAPI');
      expect(readFileSync(folder+'rubric-evidence-'+slug+'.md','utf8')).toContain('لم يُفحص بعد');
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس هذا الملف'}).press('Enter');
      await expect(entry).toBeFocused();
      expect(await reader.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }
    expect(network).toEqual([]);
  }finally{await context.close();}
});
