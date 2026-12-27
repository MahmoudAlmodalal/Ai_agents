import { expect,test } from '@playwright/test';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { getTopicLearningContent } from '../src/lib/learningContent';

const slug='python-backend-foundation', route='/learn/'+slug;
const id='python-assert-optimization-proof';
const title='مختبر Python: هل بقي فحص الكمية فعالًا مع خيار -O؟';
const run=(source:string,optimized=false)=>spawnSync('python3',['-I','-B',...(optimized?['-O']:[]),'-c',source],{
  env:{NODE_ENV:'test',PATH:process.env.PATH!},encoding:'utf8',timeout:15000,
});
function verify(source:string){
  const accepted=[['accepted',1],['accepted',3]];
  const explicit=[...accepted,...Array.from({length:3},()=>['rejected','ValueError'])];
  const normal={debug:true,assert:[...accepted,...Array.from({length:3},()=>['rejected','AssertionError'])],explicit};
  const optimized={debug:false,assert:[...accepted,['accepted',0],['accepted',4],['accepted',true]],explicit};
  for(const outerOptimized of [false,true]){
    const actual=run(source,outerOptimized);
    expect(actual.status,actual.stderr).toBe(0);
    expect(actual.stderr).toBe('');
    const lines=actual.stdout.trim().split('\n');
    expect(lines).toHaveLength(3);
    expect(lines[0]).toBe('normal: '+JSON.stringify(normal));
    expect(lines[1]).toBe('optimized: '+JSON.stringify(optimized));
    expect(lines[2]).toBe('Training cases verified; HTTP, authorization and database NOT RUN');
    for(const [before,after] of [
      ['if type(value) is not int or not 1 <= value <= 3:', 'if not 1 <= value <= 3:'],
      ['if type(value) is not int or not 1 <= value <= 3:', 'if type(value) is not int or not 1 <= value <= 4:'],
      ['"-I", "-B", *flags, "-c", CHILD','"-I", "-B", "-c", CHILD'],
    ]){
      const mutation=source.replace(before,after);
      expect(mutation).not.toBe(source);
      const failed=run(mutation,outerOptimized);
      expect(failed.status,failed.stdout).not.toBe(0);
      expect(failed.stderr).toContain('unexpected outcomes');
    }
  }
}

for(const javaScriptEnabled of [true,false]){
  test('actual Python optimization contrasts assert and runtime validation scripts '+javaScriptEnabled, async({browser,baseURL})=>{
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
      await expect(lab.locator('details')).toContainText('دالة assert تقبل 0 و4 وTrue أيضًا');
      await expect(lab.locator('details')).toContainText('الفحص الصريح ما زال يرفض القيم الثلاث');
      await expect(lab).toContainText('لا تثبت HTTP أو صلاحيات أو قاعدة بيانات');
      if(javaScriptEnabled){
        await context.grantPermissions(['clipboard-read','clipboard-write']);
        await lab.getByRole('button',{name:'نسخ مختبر assert ووضع التشغيل'}).press('Enter');
        await expect.poll(()=>page.evaluate(()=>navigator.clipboard.readText())).toBe(source);
      }
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس الدرس'}).press('Enter');
      await expect(page.locator('#reader-example-index-link-'+id)).toBeFocused();
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }finally{await context.close();}
  });
}

test('genuine saved Python lesson keeps optimization sample and authoritative version offline',async({page,context})=>{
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
  await expect(lab.locator('details')).toContainText('الفحص الصريح ما زال يرفض القيم الثلاث');
  await expect(fresh.locator('.learning-activities')).toHaveAttribute('data-offline-content-version',String(getTopicLearningContent(slug)!.contentVersion));
  expect(await fresh.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
});

test('both extracted archives preserve optimization source, example and blank rubric',async({page,browser},testInfo)=>{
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
      await expect(lab).toContainText('الفحص الصريح ما زال يرفض القيم الثلاث');
      expect(readFileSync(folder+'learning-summary.md','utf8')).toContain('التحقق المطلوب لا يعتمد على assert');
      expect(readFileSync(folder+'rubric-evidence-'+slug+'.md','utf8')).toContain('لم يُفحص بعد');
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس هذا الملف'}).press('Enter');
      await expect(entry).toBeFocused();
      expect(await reader.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }
    expect(network).toEqual([]);
  }finally{await context.close();}
});
