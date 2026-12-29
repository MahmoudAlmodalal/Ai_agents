import { expect,test } from '@playwright/test';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import {getTopicLearningContent} from '../src/lib/learningContent';

const slug='backend-database-deployment';
const anchor='backend-replica-readback-proof';
const title='مختبر: كل الطلبات رجعت 200، هل كل نسخ الخدمة تحدّثت؟';
const output=[
  'sticky: A/200/r2, A/200/r2, A/200/r2',
  '200 responses=3 | matching=A | old= | conflict= | unknown=B,C | failed=',
  'routed: A/200/r2, B/200/r1, C/503/unknown',
  '200 responses=2 | matching=A | old=B | conflict= | unknown=C | failed=C',
  'conflicting identity: A/200/r2, A/200/r1, B/200/r2',
  '200 responses=3 | matching=B | old= | conflict=A | unknown=C | failed=',
  'read then failure: A/200/r2, A/503/unknown, B/200/r2',
  '200 responses=2 | matching=A,B | old= | conflict= | unknown=C | failed=A',
  'after fixture update: A/200/r2, B/200/r2, C/200/r2',
  '200 responses=3 | matching=A,B,C | old= | conflict= | unknown= | failed=',
].join('\n');
function run(source:string){
  const actual=spawnSync(process.execPath,['--input-type=module'],{
    input:source,env:{NODE_ENV:'test',PATH:process.env.PATH!},encoding:'utf8',timeout:20000,
  });
  expect(actual.status,actual.stderr).toBe(0);
  expect(actual.stderr).toBe('');
  expect(actual.stdout.trim()).toBe(output);
  for(const wrong of [
    source.replace('sticky = false;','sticky = true;'),
    source.replace('if (seen.size > 1) conflicted.push(id);','if (seen.size > 1) matches.push(id);'),
    source.replace('r[1] !== 200','r[1] === 200'),
    source.replace('if (seen.size > 1) conflicted.push(id);','if (seen.size > 1) { matches.push(id); old.push(id); }'),
  ]){
    expect(wrong).not.toBe(source);
    const incorrect=spawnSync(process.execPath,['--input-type=module'],{
      input:wrong,env:{NODE_ENV:'test',PATH:process.env.PATH!},encoding:'utf8',timeout:20000,
    });
    expect(incorrect.status).not.toBe(0);
    expect(incorrect.stderr).toContain('AssertionError');
  }
}

for(const javaScriptEnabled of [true,false]){
  test('local HTTP readback distinguishes repeated 200 from known replica coverage (scripts '+javaScriptEnabled+')',async({browser,baseURL})=>{
    const context=await browser.newContext({baseURL,javaScriptEnabled,viewport:{width:320,height:800}});
    try{
      const page=await context.newPage();
      await page.goto('/learn/'+slug+'#reader-example-index');
      const index=page.locator('#reader-example-index');
      if(await index.locator('..').getAttribute('open')===null)await index.press('Enter');
      await page.getByRole('link',{name:title,exact:true}).press('Enter');
      const lab=page.getByRole('region',{name:title,exact:true});
      await expect(lab.getByRole('heading')).toBeFocused();
      const source=(await lab.locator('pre code').textContent())!;
      expect(source).toContain('server.listen(0, "127.0.0.1")');
      run(source);
      const reveal=lab.locator('summary');
      expect((await reveal.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await reveal.press('Enter');
      const result=lab.getByLabel('مخرجات هوية نسخ الخدمة المتوقعة');
      expect(await result.textContent()).toBe(output);
      expect(await result.evaluate(el=>[getComputedStyle(el).direction,el.scrollWidth<=el.clientWidth])).toEqual(['ltr',true]);
      await expect(lab).toContainText('B وC غير مفحوستين');
      await expect(lab).toContainText('لم ننشر ثلاث عمليات حقيقية');
      await expect(lab).toContainText('ليست matching وحدها دليل جاهزية حالية');
      await expect(lab).toContainText('A في conflict فقط');
      await page.evaluate(()=>document.documentElement.style.fontSize='32px');
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
      await page.evaluate(()=>document.documentElement.style.removeProperty('font-size'));
      await expect(lab).toContainText('إذا لم تتوفر قائمة النسخ من مصدر موثوق');
      if(javaScriptEnabled){
        await context.grantPermissions(['clipboard-read','clipboard-write']);
        await lab.getByRole('button',{name:'نسخ مختبر هوية نسخ الخدمة'}).press('Enter');
        await expect.poll(()=>page.evaluate(()=>navigator.clipboard.readText())).toBe(source);
      }
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس الدرس'}).press('Enter');
      await expect(page.locator('#reader-example-index-link-'+anchor)).toBeFocused();
      await lab.getByRole('link',{name:'راجع توافق المخطط خلال وجود نسختين من التطبيق'}).press('Enter');
      await expect(page).toHaveURL('/learn/'+slug+'#compatible-column-rename');
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }finally{await context.close();}
  });
}

test('both extracted offline ZIPs preserve exact loopback-only replica evidence and caveats',async({page,browser},testInfo)=>{
  await page.goto('/dashboard');
  await expect(page.getByTestId('archive-readiness')).toContainText('الحزمتان جاهزتان للتجهيز',{timeout:30000});
  const context=await browser.newContext({offline:true,javaScriptEnabled:false,viewport:{width:320,height:800}});
  try{
    const reader=await context.newPage();
    const requests:string[]=[];
    reader.on('request',r=>{if(/^https?:/.test(r.url()))requests.push(r.url())});
    for(const [label,kind] of [['تنزيل مواد المسار فقط','materials'],['تنزيل الحزمة مع سجلاتي','personal']] as const){
      const [file]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:label,exact:true}).press('Enter')]);
      const root=testInfo.outputPath(kind);
      const extract=spawnSync('python3',['-m','zipfile','-e',await file.path(),root],{encoding:'utf8'});
      expect(extract.status,extract.stderr).toBe(0);
      const folder=root+'/course/topics/'+slug+'/';
      await reader.goto(pathToFileURL(folder+'lesson.html').href);
      const entry=reader.locator('#archive-example-link-'+anchor);
      await entry.press('Enter');
      const lab=reader.getByRole('region',{name:title,exact:true});
      await expect(lab.getByRole('heading')).toBeFocused();
      run((await lab.locator('pre code').textContent())!);
      await lab.locator(':scope > details > summary').press('Enter');
      expect(await lab.getByLabel('مخرجات هوية نسخ الخدمة المتوقعة').textContent()).toBe(output);
      expect(readFileSync(folder+'learning-summary.md','utf8')).toContain('نسخ الخدمة وهوية الإصدار');
      expect(readFileSync(folder+'rubric-evidence-'+slug+'.md','utf8')).toContain('لم يُفحص بعد');
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس هذا الملف'}).press('Enter');
      await expect(entry).toBeFocused();
      expect(requests).toEqual([]);
      expect(await reader.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }
  }finally{await context.close();}
});

test('genuine offline saved deployment lesson retains conflict and failed-request classifications',async({page,context})=>{
  await page.setViewportSize({width:320,height:800});await page.goto('/learn/'+slug+'#'+anchor);
  const source=(await page.getByRole('region',{name:title,exact:true}).locator('pre code').textContent())!;
  await expect.poll(()=>page.evaluate(()=>Boolean(navigator.serviceWorker?.controller)),{timeout:20000}).toBe(true);
  const save=page.getByRole('button',{name:'حفظ للمطالعة بدون إنترنت',exact:true});await expect(save).toBeEnabled();await save.press('Enter');
  await expect(page.getByRole('button',{name:'إزالة النسخة المحفوظة بدون إنترنت',exact:true})).toBeVisible({timeout:90000});
  const fresh=await context.newPage();await fresh.setViewportSize({width:320,height:800});
  const cdp=await context.newCDPSession(fresh);await cdp.send('Network.enable');await cdp.send('Network.setCacheDisabled',{cacheDisabled:true});
  await page.close();await context.setOffline(true);
  expect((await fresh.goto('/learn/'+slug+'#'+anchor))?.fromServiceWorker()).toBe(true);
  const lab=fresh.getByRole('region',{name:title,exact:true});
  await expect(lab.getByRole('heading')).toBeFocused();
  const recovered=(await lab.locator('pre code').textContent())!;expect(recovered).toBe(source);run(recovered);
  await lab.locator('summary').press('Enter');
  expect(await lab.getByLabel('مخرجات هوية نسخ الخدمة المتوقعة').textContent()).toBe(output);
  await expect(fresh.locator('[data-offline-content-version]')).toHaveAttribute('data-offline-content-version',String(getTopicLearningContent(slug)!.contentVersion));
});
