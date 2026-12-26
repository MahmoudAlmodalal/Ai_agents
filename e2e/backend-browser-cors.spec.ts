import {expect,test} from '@playwright/test';
import {spawnSync} from 'node:child_process';
import {existsSync,readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {getTopicLearningContent} from '../src/lib/learningContent';

const slug='backend-database-deployment',route='/learn/'+slug;
const id='backend-browser-cors-proof';
const title='مختبر متصفح حقيقي: CORS منع القراءة، هل منع الطلب من الوصول؟';
const run=(source:string)=>spawnSync(process.execPath,['--input-type=module'],{
  input:source,env:{NODE_ENV:'test',PATH:process.env.PATH!,CHROMIUM_EXECUTABLE:process.env.AI_CHROMIUM??''},encoding:'utf8',timeout:35000,
});
function verify(source:string){
  const result=run(source);
  expect(result.status,result.stderr).toBe(0);
  expect(result.stderr).toBe('');
  expect(result.stdout.trim().split('\n')).toEqual([
    'A simple {"status":200,"body":{"id":"CAM-01"}} [["GET","/item","A",200]]',
    'B simple {"error":"TypeError"} [["GET","/item","B",200]]',
    'A preflight {"status":200,"body":{"id":"CAM-01"}} [["OPTIONS","/item","A",204],["GET","/item","A",200]]',
    'B preflight {"error":"TypeError"} [["OPTIONS","/item","B",403]]',
    'A 401 {"status":401,"body":{"error":"training unauthorized"}} [["GET","/restricted","A",401]]',
    'Actual Chromium; synthetic HTTP only, no auth or deployment',
  ]);
}
for(const javaScriptEnabled of [true,false]){
  test('actual browser CORS lesson tests emitted HTTP requests and client results scripts '+javaScriptEnabled,async({browser,baseURL})=>{
    const context=await browser.newContext({baseURL,javaScriptEnabled,viewport:{width:320,height:800}});
    try{
      const page=await context.newPage();await page.goto(route+'#'+id);
      const lab=page.getByRole('region',{name:title,exact:true});await expect(lab.getByRole('heading')).toBeFocused();
      const code=(await lab.locator('pre code').textContent())!;verify(code);
      const summary=lab.locator(':scope > details > summary');
      expect((await summary.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await summary.press('Enter');
      await expect(lab).toContainText('الخادم استقبل GET ورد 200');
      await expect(lab).toContainText('OPTIONS 403 فقط');
      await expect(lab).toContainText('TypeError لوحده لا يحدد سبب الفشل');
      await expect(lab).toContainText('لا تستخدم CORS كبديل للمصادقة');
      if(javaScriptEnabled){
        await context.grantPermissions(['clipboard-read','clipboard-write']);
        await lab.getByRole('button',{name:'نسخ مختبر CORS في المتصفح'}).press('Enter');
        await expect.poll(()=>page.evaluate(()=>navigator.clipboard.readText())).toBe(code);
      }
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس الدرس'}).press('Enter');
      await expect(page.locator('#reader-example-index-link-'+id)).toBeFocused();
      await lab.getByRole('link',{name:'ارجع لمختبر FastAPI داخل العملية'}).press('Enter');
      await expect(page.locator('#backend-cors-preflight-proof')).toBeFocused();
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }finally{await context.close();}
  });
}
test('actual Chromium detects wrong origin allowlist, missing preflight header and incorrect 401 handling',async({page})=>{
  await page.goto(route+'#'+id);
  const source=(await page.getByRole('region',{name:title,exact:true}).locator('pre code').textContent())!;
  for(const [before,after,diagnosis] of [
    ['const permitted = req.headers.origin === allowed;','const permitted = true;','B simple server'],
    ['headers["Access-Control-Allow-Headers"] = "X-Lab-Mode";','headers["Access-Control-Allow-Headers"] = "X-Wrong";','A preflight browser'],
    ['req.url === "/restricted" ? 401 : 200','req.url === "/restricted" ? 200 : 200','A 401 browser'],
  ]){
    const mutation=source.replace(before,after);
    expect(mutation).not.toBe(source);
    const result=run(mutation);
    expect(result.status).not.toBe(0);
    expect(result.stderr).toContain('AssertionError');
    expect(result.stderr).toContain(diagnosis);
  }
});
test('genuine saved backend lesson preserves browser CORS experiment and revision offline',async({page,context})=>{
  await page.setViewportSize({width:320,height:800});await page.goto(route+'#'+id);
  const code=(await page.getByRole('region',{name:title,exact:true}).locator('pre code').textContent())!;
  await expect.poll(()=>page.evaluate(()=>Boolean(navigator.serviceWorker?.controller)),{timeout:20000}).toBe(true);
  await page.getByRole('button',{name:'حفظ للمطالعة بدون إنترنت',exact:true}).click();
  const saved=page.getByRole('button',{name:'إزالة النسخة المحفوظة بدون إنترنت',exact:true});
  const error=page.locator('[aria-label="أدوات قراءة الموضوع"]').getByRole('alert');
  await expect(saved.or(error)).toBeVisible({timeout:90000});if(await error.isVisible())throw Error(await error.innerText());
  const fresh=await context.newPage();await fresh.setViewportSize({width:320,height:800});
  const cdp=await context.newCDPSession(fresh);await cdp.send('Network.enable');await cdp.send('Network.setCacheDisabled',{cacheDisabled:true});
  await page.close();await context.setOffline(true);
  expect((await fresh.goto(route+'#'+id))?.fromServiceWorker()).toBe(true);
  const lab=fresh.getByRole('region',{name:title,exact:true});await expect(lab.getByRole('heading')).toBeFocused();
  expect(await lab.locator('pre code').textContent()).toBe(code);verify(code);
  await expect(fresh.locator('.learning-activities')).toHaveAttribute('data-offline-content-version',String(getTopicLearningContent(slug)!.contentVersion));
});
test('both extracted ZIPs keep executable browser CORS source and preceding FastAPI lesson',async({page,browser},testInfo)=>{
  await page.goto(route+'#'+id);
  const code=(await page.getByRole('region',{name:title,exact:true}).locator('pre code').textContent())!;
  await page.goto('/dashboard');await expect(page.getByTestId('archive-readiness')).toContainText('الحزمتان جاهزتان للتجهيز',{timeout:30000});
  const ctx=await browser.newContext({offline:true,javaScriptEnabled:false,viewport:{width:320,height:800}});
  try{
    const reader=await ctx.newPage(),requests:string[]=[];reader.on('request',r=>{if(/^https?:/.test(r.url()))requests.push(r.url());});
    for(const [label,kind] of [['تنزيل مواد المسار فقط','materials'],['تنزيل الحزمة مع سجلاتي','personal']] as const){
      const [file]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:label,exact:true}).press('Enter')]);
      const root=testInfo.outputPath(kind);
      const unzip=spawnSync('python3',['-m','zipfile','-e',await file.path(),root],{encoding:'utf8'});expect(unzip.status,unzip.stderr).toBe(0);
      const folder=root+'/course/topics/'+slug+'/';
      await reader.goto(pathToFileURL(folder+'lesson.html').href);
      const entry=reader.locator('#archive-example-link-'+id);await entry.press('Enter');
      const lab=reader.getByRole('region',{name:title,exact:true});await expect(lab.getByRole('heading')).toBeFocused();
      const extracted=(await lab.locator('pre code').textContent())!;expect(extracted).toBe(code);verify(extracted);
      await lab.locator(':scope > details > summary').press('Enter');await expect(lab).toContainText('لم يصل GET الفعلي');
      expect(existsSync(folder+'labs/browser_cors_lab.mjs')).toBe(false);
      expect(readFileSync(folder+'rubric-evidence-'+slug+'.md','utf8')).toContain('لم يُفحص بعد');
      await lab.getByRole('link',{name:'ارجع لمختبر FastAPI داخل العملية'}).press('Enter');await expect(reader.locator('#backend-cors-preflight-proof')).toBeFocused();
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس هذا الملف'}).press('Enter');await expect(entry).toBeFocused();
      expect(await reader.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }
    expect(requests).toEqual([]);
  }finally{await ctx.close();}
});
