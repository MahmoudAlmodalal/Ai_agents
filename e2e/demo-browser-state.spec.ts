import {expect,test} from '@playwright/test';
import {spawnSync} from 'node:child_process';
import {existsSync,readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {getTopicLearningContent} from '../src/lib/learningContent';

const slug='project-demo-day',route='/learn/'+slug;
const id='demo-browser-state-proof';
const title='مختبر العرض: فتحت متصفحًا جديدًا، هل بيانات الخادم رجعت للبداية؟';
const run=(source:string)=>spawnSync(process.execPath,['--input-type=module'],{
  input:source,env:{NODE_ENV:'test',PATH:process.env.PATH!,CHROMIUM_EXECUTABLE:process.env.AI_CHROMIUM??''},encoding:'utf8',timeout:35000,
});
function verify(source:string){
  const result=run(source);
  expect(result.status,result.stderr).toBe(0);
  expect(result.stderr).toBe('');
  expect(result.stdout.trim().split('\n')).toEqual([
    'A initial [null,[],null]',
    'A after ["ready",["DEMO-001"],"keep"]',
    'A reload ["ready",["DEMO-001"],"keep"]',
    'A new tab ["ready",["DEMO-001"],"keep"]',
    'B fresh context [null,["DEMO-001"],null]',
    'A reset flag [null,["DEMO-001"],"keep"]',
    'Server readback: DEMO-001; writes=1',
    'Actual Chromium and in-memory HTTP fixture only; no real login or DB',
  ]);
}
for(const javaScriptEnabled of [true,false]){
  test('actual demo browser contexts separate local marker and shared training server storage scripts '+javaScriptEnabled,async({browser,baseURL})=>{
    const context=await browser.newContext({baseURL,javaScriptEnabled,viewport:{width:320,height:800}});
    try{
      const page=await context.newPage();await page.goto(route+'#'+id);
      const lab=page.getByRole('region',{name:title,exact:true});await expect(lab.getByRole('heading')).toBeFocused();
      const code=(await lab.locator('pre code').textContent())!;verify(code);
      const summary=lab.locator(':scope > details > summary');
      expect((await summary.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await summary.press('Enter');
      await expect(lab).toContainText('غياب العلامة المحلية ليس دليلًا على مسح بيانات الخادم');
      await expect(lab).toContainText('other تبقى keep');
      await expect(lab).toContainText('علامة ready ليست جلسة مصادقة');
      if(javaScriptEnabled){
        await context.grantPermissions(['clipboard-read','clipboard-write']);
        await lab.getByRole('button',{name:'نسخ مختبر حالة المتصفح والخادم'}).press('Enter');
        await expect.poll(()=>page.evaluate(()=>navigator.clipboard.readText())).toBe(code);
      }
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس الدرس'}).press('Enter');
      await expect(page.locator('#reader-example-index-link-'+id)).toBeFocused();
      await lab.getByRole('link',{name:'ارجع لتجهيز محاولة العرض المحلية'}).press('Enter');
      await expect(page.locator('#demo-repeatable-fixture-proof')).toBeFocused();
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }finally{await context.close();}
  });
}
test('actual demo state fixture detects reused browser context, premature server reset and broad storage clearing',async({page})=>{
  await page.goto(route+'#'+id);
  const source=(await page.getByRole('region',{name:title,exact:true}).locator('pre code').textContent())!;
  for(const [before,after,diagnosis] of [
    ['const b = await browser.newContext({ serviceWorkers: "block" });','const b = a;','B fresh context'],
    ['const b = await browser.newContext({ serviceWorkers: "block" });','records.length = 0; const b = await browser.newContext({ serviceWorkers: "block" });','B fresh context'],
    ['localStorage.removeItem("demo-lab:ready")','localStorage.clear()','A reset flag'],
  ]){
    const mutation=source.replace(before,after);expect(mutation).not.toBe(source);
    const result=run(mutation);
    expect(result.status).not.toBe(0);
    expect(result.stderr).toContain('AssertionError');
    expect(result.stderr).toContain(diagnosis);
    expect(result.stdout).not.toContain('Server readback: DEMO-001; writes=1');
  }
});
test('genuine saved demo lesson keeps exact browser-state experiment and revision offline',async({page,context})=>{
  await page.setViewportSize({width:320,height:800});await page.goto(route+'#'+id);
  const code=(await page.getByRole('region',{name:title,exact:true}).locator('pre code').textContent())!;
  await expect.poll(()=>page.evaluate(()=>Boolean(navigator.serviceWorker?.controller)),{timeout:20000}).toBe(true);
  await page.getByRole('button',{name:'حفظ للمطالعة بدون إنترنت',exact:true}).click();
  const saved=page.getByRole('button',{name:'إزالة النسخة المحفوظة بدون إنترنت',exact:true});
  const error=page.locator('[aria-label="أدوات قراءة الموضوع"]').getByRole('alert');
  await expect(saved.or(error)).toBeVisible({timeout:90000});if(await error.isVisible())throw Error(await error.innerText());
  const fresh=await context.newPage();await fresh.setViewportSize({width:320,height:800});
  const cdp=await context.newCDPSession(fresh);await cdp.send('Network.enable');await cdp.send('Network.setCacheDisabled',{cacheDisabled:true});
  await page.close();await context.setOffline(true);expect((await fresh.goto(route+'#'+id))?.fromServiceWorker()).toBe(true);
  const lab=fresh.getByRole('region',{name:title,exact:true});await expect(lab.getByRole('heading')).toBeFocused();
  expect(await lab.locator('pre code').textContent()).toBe(code);verify(code);
  await expect(fresh.locator('.learning-activities')).toHaveAttribute('data-offline-content-version',String(getTopicLearningContent(slug)!.contentVersion));
});
test('both extracted ZIPs retain browser-state demo and unchanged original native training file',async({page,browser},testInfo)=>{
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
      await lab.locator(':scope > details > summary').press('Enter');await expect(lab).toContainText('عدّاد معالجة POST يساوي 1');
      expect(existsSync(folder+'labs/demo_browser_state_lab.mjs')).toBe(false);
      expect(existsSync(folder+'labs/demo_rehearsal_lab.html')).toBe(true);
      expect(readFileSync(folder+'rubric-evidence-'+slug+'.md','utf8')).toContain('لم يُفحص بعد');
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس هذا الملف'}).press('Enter');await expect(entry).toBeFocused();
      expect(await reader.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }
    expect(requests).toEqual([]);
  }finally{await ctx.close();}
});
