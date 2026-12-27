import {expect,test} from '@playwright/test';
import {spawnSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {getTopicLearningContent} from '../src/lib/learningContent';

const slug='full-stack-journey-testing',route='/learn/'+slug,id='test-mock-evidence-proof';
const title='مختبر Playwright: ثلاث رسائل نجاح متطابقة. أي طلب وصل وحُفظ؟';

function run(source:string){
  return spawnSync(process.execPath,['--input-type=module'],{
    input:source,
    env:{NODE_ENV:'test',PATH:process.env.PATH!,...(process.env.AI_CHROMIUM?{CHROMIUM_EXECUTABLE:process.env.AI_CHROMIUM}:{})},
    encoding:'utf8',timeout:30000,
  });
}
function syntax(source:string){
  const result=spawnSync(process.execPath,['--check','--input-type=module'],{input:source,encoding:'utf8',timeout:5000});
  expect(result.status,result.stderr).toBe(0);
}
function verify(source:string){
  syntax(source);
  const good=run(source);
  expect(good.status,good.stderr).toBe(0);
  expect(good.stderr).toBe('');
  expect(good.stdout.trim().split('\n')).toEqual([
    "mock: UI Saved N-1, 201; POST=0, mock=1, GET=1, rows=0",
    "no-write: UI Saved N-1, 201; POST=1, mock=0, GET=1, rows=0",
    "store: UI Saved N-1, 201; POST=1, mock=0, GET=1, rows=1",
    "Actual Chromium and loopback HTTP; memory only; production DB/API NOT RUN",
  ]);
  for(const [mutated,marker] of [
    [source.replace('if (mode === "store") rows.push','if (false) rows.push'),'store independent read'],
    [source.replace('if (mode === "mock") {','if (false) {'),'mock POST log'],
    [source.replace('rows.push({ id: "N-1", note: body.note })','rows.push({ id: "N-1", note: "Wrong" })'),'store independent read'],
  ]){
    expect(mutated).not.toBe(source);
    const bad=run(mutated);
    expect(bad.status).not.toBe(0);
    expect(bad.stderr).toContain(marker);
    expect(bad.stdout).not.toContain("production DB/API NOT RUN");
  }
}

for(const javaScriptEnabled of [true,false]){
  test('mock evidence comparison distinguishes browser 201 from actual stored state (scripts '+javaScriptEnabled+')',async({browser,baseURL})=>{
    const context=await browser.newContext({baseURL,javaScriptEnabled,viewport:{width:320,height:800}});
    try{
      const page=await context.newPage();
      await page.goto(route+'#'+id);
      const lab=page.getByRole('region',{name:title,exact:true});
      await expect(lab.getByRole('heading')).toBeFocused();
      const code=(await lab.locator('pre code').textContent())!;
      syntax(code);
      const summary=lab.locator('summary');
      expect((await summary.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await summary.press('Enter');
      await expect(lab.getByRole('listitem')).toHaveCount(3);
      await expect(lab.locator('details')).toContainText('سجل POST على خادم التدريب صفر');
      await expect(lab.locator('details')).toContainText('بلغ الطلب الخادم ولم يحقق عقد التسجيل');
      await expect(lab).toContainText('لا تثبت مصادقة أو ORM');
      if(javaScriptEnabled){
        await context.grantPermissions(['clipboard-read','clipboard-write']);
        await lab.getByRole('button',{name:'نسخ مختبر دليل Mock والطلب الفعلي'}).press('Enter');
        await expect.poll(()=>page.evaluate(()=>navigator.clipboard.readText())).toBe(code);
      }
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس الدرس'}).press('Enter');
      await expect(page.locator('#reader-example-index-link-'+id)).toBeFocused();
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }finally{await context.close();}
  });
}

test('mock evidence source executes with the exact installed runtime',async({page})=>{

  await page.goto(route+'#'+id);
  verify((await page.getByRole('region',{name:title,exact:true}).locator('pre code').textContent())!);
});

test('mock evidence is preserved by genuine saved lesson navigation',async({page,context})=>{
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
  await expect(lab.locator('details')).toContainText('المقارنة تنجح إذا أعدنا إنتاج الاختلافات الثلاثة المتوقعة');
  await expect(fresh.locator('.learning-activities')).toHaveAttribute('data-offline-content-version',String(getTopicLearningContent(slug)!.contentVersion));
  expect(await fresh.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
});

test('both extracted archives preserve exact mock evidence source and blank rubric',async({page,browser},testInfo)=>{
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
      const observed=run(code);
      expect(observed.status,observed.stderr).toBe(0);
      expect(observed.stdout).toContain("store: UI Saved N-1, 201; POST=1, mock=0, GET=1, rows=1");
      await lab.locator(':scope > details > summary').press('Enter');
      await expect(lab).toContainText('المقارنة تنجح إذا أعدنا إنتاج الاختلافات الثلاثة المتوقعة');
      expect(readFileSync(folder+'learning-summary.md','utf8')).toContain('مختبر دليل Mock والطلب الفعلي');
      expect(readFileSync(folder+'rubric-evidence-'+slug+'.md','utf8')).toContain('لم يُفحص بعد');
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس هذا الملف'}).press('Enter');
      await expect(entry).toBeFocused();
      expect(await reader.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }
    expect(network).toEqual([]);
  }finally{await context.close();}
});
