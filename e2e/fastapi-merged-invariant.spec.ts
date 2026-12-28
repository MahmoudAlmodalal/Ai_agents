import { expect, test } from '@playwright/test';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import {getTopicLearningContent} from '../src/lib/learningContent';

const slug='fastapi-backend';
const route='/learn/'+slug;
const id='fastapi-merged-invariant-proof';
const title='مختبر FastAPI: حقل التعديل صحيح، لكن السجل بعد الدمج غلط؟';
function run(source:string){
  return spawnSync('python3',['-I','-B','-c',source],{
    env:{NODE_ENV:'test',PATH:process.env.PATH!},encoding:'utf8',timeout:5000,
  });
}
function verify(source:string){
  const syntax=run('import ast,base64; ast.parse(base64.b64decode("'+Buffer.from(source).toString('base64')+'"))');
  expect(syntax.status,syntax.stderr).toBe(0);
  if(process.env.AI_FASTAPI_TEST!=='1')return;
  const base=run(source);
  expect(base.status,base.stderr).toBe(0);
  // The current installed Starlette warns about its httpx transport. Preserve
  // this known warning rather than suppressing or claiming a clean stderr.
  if(base.stderr.trim())expect(base.stderr).toMatch(/StarletteDeprecationWarning: Using `httpx` with `starlette.testclient` is deprecated/);
  expect(base.stdout.trim().split('\n')).toEqual([
    'unchecked copy: start=300 end=240; invalid',
    'omitted 200 GET: 120 240',
    'only-start-invalid 422 GET: 120 240',
    'only-end-invalid 422 GET: 120 240',
    'equal 422 GET: 120 240',
    'both-valid 200 GET: 300 420',
    'explicit-default 200 GET: 0 240',
    'null 422 GET: 120 240',
    'wrong-type 422 GET: 120 240',
    'out-of-range 422 GET: 120 240',
    'extra-field 422 GET: 120 240',
    '10 PATCH + 10 GET; in-memory ASGI only; database NOT RUN',
  ]);
  for(const [before,after,diagnostic] of [
    ['candidate = Window.model_validate(merged)','candidate = state["window"].model_copy(update=changes)','only-start-invalid status'],
    ['if self.start >= self.end:','if False:','only-start-invalid status'],
    ['changes = body.model_dump(exclude_unset=True)','changes = body.model_dump()','omitted body'],
    ['if self.start >= self.end:','if self.start > self.end:','equal status'],
    ['except ValidationError:\n        raise HTTPException(422, detail="WINDOW_CONFLICT")','except ValidationError:\n        state["window"] = state["window"].model_copy(update=changes)\n        raise HTTPException(422, detail="WINDOW_CONFLICT")','only-start-invalid'],
  ]){
    const changed=source.replace(before,after);
    expect(changed).not.toBe(source);
    const bad=run(changed);
    expect(bad.status).not.toBe(0);
    expect(bad.stderr).toContain(diagnostic);
  }
}
for(const javaScriptEnabled of [true,false]){
  test('actual FastAPI PATCH distinguishes field validity from merged invariant scripts '+javaScriptEnabled,async({browser,baseURL})=>{
    const context=await browser.newContext({baseURL,javaScriptEnabled,viewport:{width:320,height:800}});
    try{
      const page=await context.newPage();
      await page.goto(route+'#'+id);
      const lab=page.getByRole('region',{name:title,exact:true});
      await expect(lab.getByRole('heading')).toBeFocused();
      const source=(await lab.locator('pre code').textContent())!;
      verify(source);
      const summary=lab.locator('summary');
      expect((await summary.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await summary.press('Enter');
      await expect(lab.locator('details')).toContainText('يرجع 422 بسبب قاعدة السجل بعد الدمج');
      await expect(lab.locator('details')).toContainText('إرسال البداية 0 صراحةً يقبلها');
      await expect(lab).toContainText('لم يُنفّذ PostgreSQL أو صلاحيات أو اختبار تزامن');
      if(javaScriptEnabled){
        await context.grantPermissions(['clipboard-read','clipboard-write']);
        await lab.getByRole('button',{name:'نسخ مختبر التحقق بعد دمج التعديل'}).press('Enter');
        await expect.poll(()=>page.evaluate(()=>navigator.clipboard.readText())).toBe(source);
      }
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس الدرس'}).press('Enter');
      await expect(page.locator('#reader-example-index-link-'+id)).toBeFocused();
      await lab.getByRole('link',{name:'راجع الحقول المرسلة فعلًا في PATCH'}).press('Enter');
      await expect(page.locator('#fastapi-partial-patch-proof')).toBeFocused();
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }finally{await context.close();}
  });
}
test('both actual extracted ZIPs preserve exact FastAPI merged invariant fixture and limitations',async({page,browser},testInfo)=>{
  await page.goto(route+'#'+id);
  const source=(await page.getByRole('region',{name:title,exact:true}).locator('pre code').textContent())!;
  await page.goto('/dashboard');
  await expect(page.getByTestId('archive-readiness')).toContainText('الحزمتان جاهزتان للتجهيز',{timeout:30000});
  const context=await browser.newContext({offline:true,javaScriptEnabled:false,viewport:{width:320,height:800}});
  try{
    const reader=await context.newPage(), network:string[]=[];
    reader.on('request',r=>{if(/^https?:/.test(r.url()))network.push(r.url());});
    for(const [label,kind] of [['تنزيل مواد المسار فقط','materials'],['تنزيل الحزمة مع سجلاتي','personal']] as const){
      const [file]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:label,exact:true}).press('Enter')]);
      const root=testInfo.outputPath(kind);
      const unpack=spawnSync('python3',['-m','zipfile','-e',await file.path(),root],{encoding:'utf8'});
      expect(unpack.status,unpack.stderr).toBe(0);
      const folder=root+'/course/topics/'+slug+'/';
      await reader.goto(pathToFileURL(folder+'lesson.html').href);
      const entry=reader.locator('#archive-example-link-'+id);
      await entry.press('Enter');
      const lab=reader.getByRole('region',{name:title,exact:true});
      await expect(lab.getByRole('heading')).toBeFocused();
      const actual=(await lab.locator('pre code').textContent())!;
      expect(actual).toBe(source);
      verify(actual);
      await lab.locator(':scope > details > summary').press('Enter');
      await expect(lab).toContainText('إرسال البداية 0 صراحةً يقبلها');
      expect(readFileSync(folder+'learning-summary.md','utf8')).toContain('تحقق من السجل الكامل بعد دمج التعديل');
      expect(readFileSync(folder+'rubric-evidence-'+slug+'.md','utf8')).toContain('لم يُفحص بعد');
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس هذا الملف'}).press('Enter');
      await expect(entry).toBeFocused();
      expect(await reader.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
      expect(network).toEqual([]);
    }
  }finally{await context.close();}
});

test('genuine saved FastAPI lesson keeps merged invariant source and authoritative version offline',async({page,context})=>{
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
  expect(await lab.locator('pre code').textContent()).toBe(source);
  await lab.locator('summary').press('Enter');
  await expect(lab.locator('details')).toContainText('إرسال البداية 0 صراحةً يقبلها');
  await expect(fresh.locator('.learning-activities')).toHaveAttribute('data-offline-content-version',String(getTopicLearningContent(slug)!.contentVersion));
  expect(await fresh.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
});

test('the exact FastAPI practice filename reaches its source from both searches and is not a download',async({page})=>{
  await page.setViewportSize({width:320,height:800});
  for(const [url,label,selector] of [
    ['/learn/examples','بحث أمثلة وأقسام الشرح','a[data-example-result]'],
    ['/learn/training-files','بحث أسماء ملفات التدريب','a[data-training-code-result]'],
  ] as const){
    await page.goto(url);
    const search=page.getByRole('search',{name:label});
    const field=search.getByRole('searchbox');
    await field.fill("fastapi_merged_invariant_lab.py");
    const link=search.locator(selector);
    await expect(link).toHaveCount(1);
    await expect(link).toHaveAttribute('href',route+'#'+id);
    await expect(link).not.toHaveAttribute('download');
    await field.press('Enter');
    await expect(link).toBeFocused();
    await link.press('Enter');
    await expect(page).toHaveURL(route+'#'+id);
    await expect(page.locator('#'+id)).toBeFocused();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
  }
});
