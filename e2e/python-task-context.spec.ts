import {expect,test} from '@playwright/test';
import {spawnSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {getTopicLearningContent} from '../src/lib/learningContent';

const slug='python-backend-foundation',route='/learn/'+slug;
const id='python-task-context-proof';
const title='مختبر Python: هل سياق المهمة يعزل معرّف التتبع والقيم المتغيرة؟';
const run=(source:string)=>spawnSync('python3',['-I','-c',source],{
  env:{NODE_ENV:'test',PATH:process.env.PATH!},encoding:'utf8',timeout:7000,
});
function verify(source:string){
  const actual=run(source);
  expect(actual.status,actual.stderr).toBe(0);
  expect(actual.stderr).toBe('');
  expect(actual.stdout.trim().split('\n')).toEqual([
    'task creation: A=REQ-A, B=REQ-B; child reset restores each',
    'parent resets: REQ-A then outside',
    'copied context: mutable list still shared',
    'immutable replacement: child changed, parent unchanged',
    'to_thread coroutine made at A, awaited at B: REQ-B',
    'to_thread task scheduled at C, awaited at D: REQ-C',
    'fresh executor: outside; explicit copy: REQ-D; parent: REQ-E',
    'Synthetic task and thread context only; HTTP, authentication and database NOT RUN',
  ]);
  for(const [before,after] of [
    ['trace.reset(token)','pass'],
    ['a = asyncio.create_task(worker(gate))','a = asyncio.create_task(worker(gate), context=__import__("contextvars").Context())'],
    ['notes.get().append("child")','notes.set(notes.get() + ["child"])'],
    ['notes.set(notes.get() + ("child",))','notes.set(notes.get())'],
    ['delayed = asyncio.to_thread(thread_trace)','delayed = asyncio.create_task(asyncio.to_thread(thread_trace))'],
    ['scheduled = asyncio.create_task(asyncio.to_thread(thread_trace))','scheduled = asyncio.to_thread(thread_trace)'],
    ['pool, ctx.run, thread_trace)','pool, thread_trace)'],
    ['await loop.run_in_executor(pool, thread_trace)','await loop.run_in_executor(pool, copy_context().run, thread_trace)'],

  ]){
    const changed=source.replace(before,after);
    expect(changed).not.toBe(source);
    const bad=run(changed);
    expect(bad.status).not.toBe(0);
    expect(bad.stderr).toContain('AssertionError');
    expect(bad.stdout).not.toContain('Synthetic task and thread context only; HTTP, authentication and database NOT RUN');
  }
}

for(const javaScriptEnabled of [true,false]){
  test('Python task context source and exact predictions scripts '+javaScriptEnabled,async({browser,baseURL})=>{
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
      await expect(lab.locator('details')).toContainText('A تقرأ REQ-A');
      await expect(lab.locator('details')).toContainText('نسخ السياق لا ينسخ القائمة');
      await expect(lab.locator('details')).toContainText('استبدال tuple ذات النصوص الثابتة');
      await expect(lab.locator('details')).toContainText('حين ننتظرها في REQ-B تقرأ B');
      await expect(lab.locator('details')).toContainText('فيعطي الخيط REQ-C');
      await expect(lab.locator('details')).toContainText('run_in_executor المباشر يقرأ outside');

      await page.evaluate(()=>document.documentElement.style.fontSize='32px');
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
      await page.evaluate(()=>document.documentElement.style.fontSize='16px');
      if(javaScriptEnabled){
        await context.grantPermissions(['clipboard-read','clipboard-write']);
        await lab.getByRole('button',{name:'نسخ مختبر سياق المهام'}).press('Enter');
        await expect.poll(()=>page.evaluate(()=>navigator.clipboard.readText())).toBe(source);
      }
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس الدرس'}).press('Enter');
      await expect(page.locator('#reader-example-index-link-'+id)).toBeFocused();
    }finally{await context.close();}
  });
}

test('genuine saved Python lesson keeps task context proof and version offline',async({page,context})=>{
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
  verify((await lab.locator('pre code').textContent())!);
  await lab.locator('summary').press('Enter');
  await expect(lab.locator('details')).toContainText('نسخ السياق لا ينسخ القائمة');
  await expect(fresh.locator('.learning-activities')).toHaveAttribute('data-offline-content-version',String(getTopicLearningContent(slug)!.contentVersion));
});

test('both extracted archives preserve task context source and blank rubric',async({page,browser},testInfo)=>{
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
      await expect(lab).toContainText('نسخ السياق لا ينسخ القائمة');
      expect(readFileSync(folder+'learning-summary.md','utf8')).toContain('نسخ السياق لا ينسخ القائمة');
      expect(readFileSync(folder+'learning-summary.md','utf8')).toContain('صنع coroutine لـ to_thread في A وانتظارها في B يقرأ B');
      expect(readFileSync(folder+'rubric-evidence-'+slug+'.md','utf8')).toContain('لم يُفحص بعد');
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس هذا الملف'}).press('Enter');
      await expect(entry).toBeFocused();
      expect(await reader.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }
    expect(network).toEqual([]);
  }finally{await context.close();}
});
