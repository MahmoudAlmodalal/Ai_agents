import { expect,test } from '@playwright/test';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { getTopicLearningContent } from '../src/lib/learningContent';

const slug='redis-optional-infrastructure';
const anchor='cache-shared-miss-proof';
const title='مختبر: ثلاث قراءات لمفتاح غائب، كم مرة وصلنا للمصدر؟';
const output=[
  'separate: 3 results, 3 source reads',
  'next hit: no additional source read',
  'shared: 3 results, 1 source reads',
  'next hit: no additional source read',
  'shared/failure: 3 errors, 1 source read, no cache',
  'after recovery: source reads 2 cached Camera',
  'next hit: no additional source read',
  'direct: A and B canceled; C Camera; 2 source reads',
  'next hit: no additional source read',
  'shielded: A canceled; B and C Camera; 1 source read',
  'next hit: no additional source read',
  'all canceled/success: task filled cache; next hit; 1 read',
  'all canceled/failure: observed error; no cached value; 1 read',
  'explicit new call after failure: Camera; 2 reads total',
  'mic finished first: 2 Mic, camera pending, 1 read per key',
  'camera failed: 2 errors, mic cache intact',
  'explicit camera retry: Camera; Mic hit; reads 2/1',
  'waiter deadline: A TimeoutError; B/C Camera; next hit; 1 read',
  'source deadline: A/B TimeoutError; no cache; 1 read',
  'explicit retry after source deadline: Camera; 2 reads',
].join('\n');
function run(source:string){
  const execute=(code:string)=>spawnSync('python3',['-I','-c',code],{
    env:{NODE_ENV:'test',PATH:process.env.PATH!},encoding:'utf8',timeout:10000,
  });
  const proof=execute(source);
  expect(proof.status,proof.stderr).toBe(0);
  expect(proof.stderr).toBe('');
  expect(proof.stdout.trim()).toBe(output);
  // Disabling reuse must be caught by the real read-count assertions.
  const wrong=source.replace('task = pending.get(key) if shared else None','task = None');
  expect(wrong).not.toBe(source);
  const failed=execute(wrong);
  expect(failed.status).not.toBe(0);
  expect(failed.stderr).toContain('AssertionError');
  for(const [before,after,diagnostic] of [
    ['return await asyncio.shield(task)','return await task','shared work alive'],
    ['return await asyncio.shield(task)','try:\n                return await asyncio.shield(task)\n            finally:\n                pending.pop(key,None)','shared reference retained'],
    ['if pending.get(key) is asyncio.current_task():','if False:','AssertionError'],
    ['return await asyncio.shield(work)','return await work','AssertionError'],
    ['error = None if task.cancelled() else task.exception()','error = None','AssertionError'],
    ['async def get_key(key, name):\n        if key in cache:\n            return cache[key]\n        work = pending.get(key)','async def get_key(key, name):\n        if key in cache:\n            return cache[key]\n        work = next(iter(pending.values()), None)','different keys have separate tasks'],
    ['cache[key] = values[key]','cache[key] = values["camera"]','AssertionError'],
    ['if key == "camera" and fail_camera:','if fail_camera:','camera read failed'],
    ['joined.put_nowait(name)\n            return await asyncio.shield(work)','joined.put_nowait(name)\n            return await work','waiter timeout left source alive'],
    ['waiter_limit.reschedule(past)','source_limit.reschedule(past)','waiter timeout left source alive'],
    ['                source_limits.put_nowait(limit)\n                await release.wait()\n                cache[key] = "Camera"\n                return cache[key]\n        finally:','                source_limits.put_nowait(limit)\n                await release.wait()\n                cache[key] = "Camera"\n                return cache[key]\n        except TimeoutError:\n            cache[key] = "Camera"\n            return cache[key]\n        finally:','AssertionError'],


  ]){
    const changed=source.replace(before,after);
    expect(changed).not.toBe(source);
    const mutant=execute(changed);
    expect(mutant.status).not.toBe(0);
    expect(mutant.stderr).toContain(diagnostic);
  }

}

for(const javaScriptEnabled of [true,false]){
  test('asynchronous misses share a source read but not a failed cached result (scripts '+javaScriptEnabled+')',async({browser,baseURL})=>{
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
      expect(source).toContain('await joined.wait()');
      expect(source).toContain('release_source.set()');
      run(source);
      const reveal=lab.locator('summary');
      expect((await reveal.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await reveal.press('Enter');
      const result=lab.getByLabel('مخرجات دمج قراءة المخبأ المتوقعة');
      expect(await result.textContent()).toBe(output);
      expect(await result.evaluate(el=>[getComputedStyle(el).direction,el.scrollWidth<=el.clientWidth])).toEqual(['ltr',true]);
      await expect(lab).toContainText('لم نكرر الطلبات السابقة آليًا');
      await expect(lab).toContainText('لا تثبت تنسيقًا بين عمليات أو أجهزة');
      await expect(lab).toContainText('لم نختبر سياسة إلغاء المهمة عند خروج آخر منتظر');
      await expect(lab).toContainText('سجّل مراقب اكتمال المهمة الاستثناء');
      await expect(lab).toContainText('C ينضم لنفس المهمة');
      await expect(lab).toContainText('مشاركة المهمة محصورة بالمفتاح نفسه');
      await expect(lab).toContainText('مهلة الطالب غير مهلة المصدر');
      await expect(lab).toContainText('نفس اسم الخطأ لا يحدد وحده موضع المهلة');
      if(javaScriptEnabled){
        await context.grantPermissions(['clipboard-read','clipboard-write']);
        await lab.getByRole('button',{name:'نسخ مختبر دمج قراءة المخبأ'}).press('Enter');
        await expect.poll(()=>page.evaluate(()=>navigator.clipboard.readText())).toBe(source);
      }
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس الدرس'}).press('Enter');
      await expect(page.locator('#reader-example-index-link-'+anchor)).toBeFocused();
      await lab.getByRole('link',{name:'راجع مشكلة إعادة ملء قيمة قديمة بعد الإبطال'}).press('Enter');
      await expect(page.locator('#cache-late-refill-proof')).toBeFocused();
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
      await page.evaluate(()=>{document.documentElement.style.fontSize='32px';});
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }finally{await context.close();}
  });
}

test('both extracted offline ZIPs preserve exact source and limitations of the shared miss example',async({page,browser},testInfo)=>{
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
      expect(await lab.getByLabel('مخرجات دمج قراءة المخبأ المتوقعة').textContent()).toBe(output);
      expect(readFileSync(folder+'learning-summary.md','utf8')).toContain('قراءات متزامنة لمفتاح غائب');
      expect(readFileSync(folder+'rubric-evidence-'+slug+'.md','utf8')).toContain('لم يُفحص بعد');
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس هذا الملف'}).press('Enter');
      await expect(entry).toBeFocused();
      expect(requests).toEqual([]);
      expect(await reader.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }
  }finally{await context.close();}
});

test('saved lesson exposes shared waiter cancellation proof in genuine offline reader',async({page,context})=>{
  await page.setViewportSize({width:320,height:800});
  await page.goto('/learn/'+slug+'#'+anchor);
  const lab=page.getByRole('region',{name:title,exact:true});
  const source=(await lab.locator('pre code').textContent())!;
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
  expect((await fresh.goto('/learn/'+slug+'#'+anchor))?.fromServiceWorker()).toBe(true);
  const offline=fresh.getByRole('region',{name:title,exact:true});
  await expect(offline.getByRole('heading')).toBeFocused();
  expect(await offline.locator('pre code').textContent()).toBe(source);
  run(source);
  await offline.locator('summary').press('Enter');
  expect(await offline.getByLabel('مخرجات دمج قراءة المخبأ المتوقعة').textContent()).toBe(output);
  await expect(offline).toContainText('لم نختبر سياسة إلغاء المهمة عند خروج آخر منتظر');
  await expect(offline).toContainText('سجّل مراقب اكتمال المهمة الاستثناء');
  await expect(offline).toContainText('مهلة الطالب غير مهلة المصدر');
  await expect(fresh.locator('.learning-activities')).toHaveAttribute('data-offline-content-version',String(getTopicLearningContent(slug)!.contentVersion));
  await fresh.evaluate(()=>{document.documentElement.style.fontSize='32px';});
  expect(await fresh.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
});
