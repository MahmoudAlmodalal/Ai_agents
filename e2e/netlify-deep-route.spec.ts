import {expect,test} from '@playwright/test';
import {spawnSync} from 'node:child_process';
import {existsSync,readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {getTopicLearningContent} from '../src/lib/learningContent';

const slug='netlify-frontend-deployment',route='/learn/'+slug;
const id='netlify-deep-route-proof';
const title='مختبر المسارات: الرابط أعطى 200، بس هل هذه الصفحة المطلوبة؟';
const run=(source:string)=>spawnSync(process.execPath,['--input-type=module'],{
  input:source,env:{NODE_ENV:'test',PATH:process.env.PATH!},encoding:'utf8',timeout:20000,
});
function verify(source:string){
  const result=run(source);
  expect(result.status,result.stderr).toBe(0);
  expect(result.stderr).toBe('');
  expect(result.stdout.trim().split('\n')).toEqual([
    'wide / 200 text/html <h1>BorrowHub home</h1>',
    'wide /equipment/CAM-01?lang=ar 200 text/html <h1>BorrowHub home</h1>',
    'wide /equipment/CAM-99 200 text/html <h1>BorrowHub home</h1>',
    'wide /assets/app.js 200 text/javascript export const revision = "A";',
    'wide /assets/missing.js 200 text/html <h1>BorrowHub home</h1>',
    'wide /api/equipment/CAM-01 200 text/html <h1>BorrowHub home</h1>',
    'wide /api/equipment/CAM-99 200 text/html <h1>BorrowHub home</h1>',
    'wide /unknown 200 text/html <h1>BorrowHub home</h1>',
    'scoped / 200 text/html <h1>BorrowHub home</h1>',
    'scoped /equipment/CAM-01?lang=ar 200 text/html <h1>Equipment CAM-01</h1>',
    'scoped /equipment/CAM-99 404 text/html <h1>Page not found</h1>',
    'scoped /assets/app.js 200 text/javascript export const revision = "A";',
    'scoped /assets/missing.js 404 text/plain asset not found',
    'scoped /api/equipment/CAM-01 200 application/json {"id":"CAM-01"}',
    'scoped /api/equipment/CAM-99 404 application/json {"error":"not found"}',
    'scoped /unknown 404 text/html <h1>Page not found</h1>',
    '302 follow: GET (empty) requests=2',
    '303 follow: GET (empty) requests=2',
    '307 follow: POST {"id":"demo-A"} requests=2',
    '308 follow: POST {"id":"demo-A"} requests=2',
    '307 manual: source POST, target NOT REACHED',
    '307 error: fetch rejected, source POST, target NOT REACHED',
    '16 exact rewrite responses plus 6 redirect cases; provider and SPA rendering NOT RUN',
  ]);
  for(const [before,after,which] of [
    ['if (wide) return respond(res, 200, HTML, home);','if (wide) return respond(res, 404, HTML, home);','wide /equipment/CAM-01'],
    ['new URL(req.url, "http://fixture.invalid").pathname','req.url','scoped /equipment/CAM-01'],
    ['return respond(res, 200, HTML, details)','return respond(res, 200, HTML, home)','scoped /equipment/CAM-01'],
    ['return respond(res, 404, TEXT, "asset not found")','return respond(res, 200, HTML, home)','scoped /assets/missing.js'],
    ['return respond(res, 200, JSON_TYPE, \'{"id":"CAM-01"}\')','return respond(res, 200, JSON_TYPE, \'{"id":"CAM-99"}\')','scoped /api/equipment/CAM-01'],
    ['return respond(res, 404, HTML, absent)','return respond(res, 200, HTML, absent)','scoped /equipment/CAM-99'],
  ]){
    const mutation=source.replace(before,after);
    expect(mutation).not.toBe(source);
    const failure=run(mutation);
    expect(failure.status).not.toBe(0);
    expect(failure.stderr).toContain('AssertionError');
    expect(failure.stderr).toContain(which);
  }
  for(const [before,after] of [
    ['["/training-redirect/307", 307]', '["/training-redirect/307", 303]'],
    ['["/training-redirect/302", 302]', '["/training-redirect/302", 307]'],
    ['received.push([path, req.method, body]);', 'if (req.method === "GET") received.push([path, req.method, body]);'],
    ['redirect: "manual", signal:', 'redirect: "follow", signal:'],
  ]){
    const mutation=source.replace(before,after);
    expect(mutation).not.toBe(source);
    const failure=run(mutation);
    expect(failure.status).not.toBe(0);
    expect(failure.stderr).toContain('AssertionError');
    expect(failure.stdout).not.toContain('16 exact rewrite responses plus 6 redirect cases');
  }
}
for(const javaScriptEnabled of [true,false]){
  test('Netlify deep route model exact HTTP status identity media and body scripts '+javaScriptEnabled,async({browser,baseURL})=>{
    const ctx=await browser.newContext({baseURL,javaScriptEnabled,viewport:{width:320,height:800}});
    try{
      const page=await ctx.newPage();await page.goto(route+'#'+id);
      const lab=page.getByRole('region',{name:title,exact:true});await expect(lab.getByRole('heading')).toBeFocused();
      const code=(await lab.locator('pre code').textContent())!;
      verify(code);
      const summary=lab.locator(':scope > details > summary');
      expect((await summary.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await summary.press('Enter');
      await expect(lab).toContainText('العنوان نفسه بلا redirect');
      await expect(lab).toContainText('قد تكون استجابة shell من HTML متوقعة');
      await expect(lab).toContainText('307 و308 أبقيا POST والجسم');
      await expect(lab).toContainText('المصدر تلقّى POST في الحالتين');
      await expect(lab).toContainText('لا يثبت هذا النموذج عمل Netlify');
      if(javaScriptEnabled){
        await ctx.grantPermissions(['clipboard-read','clipboard-write']);
        await lab.getByRole('button',{name:'نسخ مختبر المسار العميق'}).press('Enter');
        await expect.poll(()=>page.evaluate(()=>navigator.clipboard.readText())).toBe(code);
      }
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس الدرس'}).press('Enter');
      await expect(page.locator('#reader-example-index-link-'+id)).toBeFocused();
      await lab.getByRole('link',{name:'ارجع لفحص هوية النشر'}).press('Enter');
      await expect(page.locator('#netlify-deploy-identity-proof')).toBeFocused();
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }finally{await ctx.close();}
  });
}
test('genuine saved Netlify reader preserves deep route source and revision offline',async({page,context})=>{
  await page.setViewportSize({width:320,height:800});await page.goto(route+'#'+id);
  const source=(await page.getByRole('region',{name:title,exact:true}).locator('pre code').textContent())!;
  await expect.poll(()=>page.evaluate(()=>Boolean(navigator.serviceWorker?.controller)),{timeout:20000}).toBe(true);
  await page.getByRole('button',{name:'حفظ للمطالعة بدون إنترنت',exact:true}).click();
  const saved=page.getByRole('button',{name:'إزالة النسخة المحفوظة بدون إنترنت',exact:true});
  const error=page.locator('[aria-label="أدوات قراءة الموضوع"]').getByRole('alert');
  await expect(saved.or(error)).toBeVisible({timeout:90000});if(await error.isVisible())throw Error(await error.innerText());
  const fresh=await context.newPage();await fresh.setViewportSize({width:320,height:800});
  const cdp=await context.newCDPSession(fresh);await cdp.send('Network.enable');await cdp.send('Network.setCacheDisabled',{cacheDisabled:true});
  await page.close();await context.setOffline(true);
  expect((await fresh.goto(route+'#'+id))?.fromServiceWorker()).toBe(true);
  const lab=fresh.getByRole('region',{name:title,exact:true});
  await expect(lab.getByRole('heading')).toBeFocused();
  expect(await lab.locator('pre code').textContent()).toBe(source);verify(source);
  await expect(fresh.locator('.learning-activities')).toHaveAttribute('data-offline-content-version',String(getTopicLearningContent(slug)!.contentVersion));
});
test('both extracted ZIPs keep exact local depth route source and limitations',async({page,browser},testInfo)=>{
  await page.goto(route+'#'+id);
  const source=(await page.getByRole('region',{name:title,exact:true}).locator('pre code').textContent())!;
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
      const code=(await lab.locator('pre code').textContent())!;expect(code).toBe(source);verify(code);
      await lab.locator(':scope > details > summary').press('Enter');await expect(lab).toContainText('المخرجات الست عشرة');
      expect(existsSync(folder+'labs/deep_route_lab.mjs')).toBe(false);
      expect(readFileSync(folder+'rubric-evidence-'+slug+'.md','utf8')).toContain('لم يُفحص بعد');
      expect(readFileSync(folder+'learning-summary.md','utf8')).toContain('307 و308 يبقيان POST والجسم');
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس هذا الملف'}).press('Enter');
      await expect(entry).toBeFocused();expect(await reader.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }
    expect(requests).toEqual([]);
  }finally{await ctx.close();}
});
