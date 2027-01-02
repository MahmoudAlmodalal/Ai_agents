import {expect,test} from '@playwright/test';
import {spawnSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {getTopicLearningContent} from '../src/lib/learningContent';

const slug='fastapi-backend',route='/learn/'+slug,id='fastapi-dependency-cleanup-proof';
const title='مختبر FastAPI: هل ينغلق مورد الطلب عند الفشل أيضًا؟';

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
    "ok 200 open->handler->close closed",
    "reject 409 open->handler->close closed",
    "invalid 422 open->close closed",
    "unexpected 500 open->handler->close closed",
    "setup-failed 503 open->setup-failed->close closed",
    "ok-again 200 open->handler->close closed",
    "6 distinct memory resources closed",
    "/shared 200 {'ids': [7, 7], 'same': True, 'first': 'fixture', 'second': ''}",
    "events: [('open', 7), ('read-left', 7), ('read-right', 7), ('close', 7)]",
    "/separate 200 {'ids': [8, 9], 'same': False, 'first': 'fixture', 'second': 'fixture'}",
    "events: [('open', 8), ('open', 9), ('read-left', 8), ('read-right', 9), ('close', 9), ('close', 8)]",
    "/separate?reject=true 409 {'detail': 'pair rejected'}",
    "events: [('open', 10), ('open', 11), ('read-left', 10), ('read-right', 11), ('close', 11), ('close', 10)]",
    "/shared 200 {'ids': [12, 12], 'same': True, 'first': 'fixture', 'second': ''}",
    "events: [('open', 12), ('read-left', 12), ('read-right', 12), ('close', 12)]",
    "/uncached-first 200 {'ids': [13, 13], 'same': True, 'first': 'fixture', 'second': ''}",
    "events: [('open', 13), ('read-left', 13), ('read-right', 13), ('close', 13)]",
    "/uncached-middle 200 {'ids': [14, 15, 14], 'values': ['fixture', 'fixture', ''], 'firstIsLast': True, 'firstIsMiddle': False}",
    "events: [('open', 14), ('open', 15), ('read-first', 14), ('read-middle', 15), ('read-last', 14), ('close', 15), ('close', 14)]",
    "15 distinct memory resources closed; no reuse across requests",
    "/nested?fail_child=true 503 {'detail': 'child setup'}",
    "events: [('open', 16), ('open-child', 17), ('setup-failed-child', 17), ('close-child', 17), ('parent-still-open', 16), ('close', 16)]",
    "/nested 200 {'ids': [19, 20], 'same': False, 'first': 'fixture', 'second': 'fixture'}",
    "events: [('open', 18), ('open-child', 19), ('open', 20), ('read-left', 19), ('read-right', 20), ('close', 20), ('close-child', 19), ('parent-still-open', 18), ('close', 18)]",
    "20 distinct memory resources closed; failed child did not open tail",
    "/stream-request 200 b'fixture'",
    "events: [('open', 21), ('handler', 21), ('stream-read-open', 21), ('close', 21)]",
    "/stream-function 200 b'fixture-closed'",
    "events: [('open', 22), ('handler', 22), ('close', 22), ('stream-read-closed', 22)]",
    "/stream-copied 200 b'fixture'",
    "events: [('open', 23), ('handler', 23), ('materialized', 23), ('close', 23), ('stream-copied', 23)]",
    "23 distinct memory resources closed; response bytes and lifecycle checked",

  ]);
  for(const mutated of [
    source.replace('handle.close()','pass  # falsely log closure'),
    source.replace('    finally:\n        handle.close()', '    except Exception:\n        raise\n    else:\n        handle.close()'),
    source.replace('    try:\n        if fail_setup:\n            events.append(("setup-failed", number))\n            raise HTTPException(status_code=503, detail="demo setup")\n        yield (number, handle)', '    if fail_setup:\n        events.append(("setup-failed", number))\n        raise HTTPException(status_code=503, detail="demo setup")\n    try:\n        yield (number, handle)'),
    source.replace('handle = BytesIO(b"fixture")','handle = resources[0] if resources else BytesIO(b"fixture")'),
  ]){
    expect(mutated).not.toBe(source);
    const bad=run(mutated);
    expect(bad.status).not.toBe(0);
    expect(bad.stderr).toContain('AssertionError');
    expect(bad.stdout).not.toContain('6 distinct memory resources closed');
  }
  for (const [before,after,diagnostic] of [
    ['Depends(open_resource, use_cache=False)','Depends(open_resource)','/separate'],
    ['right: Annotated[tuple[int, BytesIO], Depends(open_resource)],','right: Annotated[tuple[int, BytesIO], Depends(open_resource, use_cache=False)],','/shared'],
    ['second_value = second.read().decode()','second.seek(0)\n    second_value = second.read().decode()','/shared'],
    ['if reject:\n        raise HTTPException(status_code=409, detail="pair rejected")','if False:\n        raise HTTPException(status_code=409, detail="pair rejected")','/separate?reject=true'],
    ['next_cached: Annotated[tuple[int, BytesIO], Depends(open_resource)],','next_cached: Annotated[tuple[int, BytesIO], Depends(open_resource, use_cache=False)],','/uncached-first'],
    ['middle: Annotated[tuple[int, BytesIO], Depends(open_resource, use_cache=False)],','middle: Annotated[tuple[int, BytesIO], Depends(open_resource)],','/uncached-middle'],
  ]){
    const changed=source.replace(before,after);
    expect(changed).not.toBe(source);
    const bad=run(changed);
    expect(bad.status).not.toBe(0);
    expect(bad.stderr).toContain('AssertionError: '+diagnostic);
    expect(bad.stdout).not.toContain('15 distinct memory resources closed');
  }
  for(const [before,after,diagnostic] of [
    ['if fail_child:', 'if False:', '/nested?fail_child=true'],
    ['child_handle.close()', 'pass  # log without closing', '/nested?fail_child=true'],
    ['tail: Annotated[tuple[int, BytesIO], Depends(open_resource, use_cache=False)],','tail: Annotated[tuple[int, BytesIO], Depends(open_resource)],','/nested'],
  ]){
    const changed=source.replace(before,after);
    expect(changed).not.toBe(source);
    const bad=run(changed);
    expect(bad.status).not.toBe(0);
    expect(bad.stderr).toContain('AssertionError: '+diagnostic);
    expect(bad.stdout).not.toContain('20 distinct memory resources closed');
  }
  for(const [before,after,diagnostic] of [
    ['Depends(open_resource, scope="request")','Depends(open_resource, scope="function")','/stream-request'],
    ['async def stream_function(\n    resource: Annotated[tuple[int, BytesIO], Depends(open_resource, scope="function")],','async def stream_function(\n    resource: Annotated[tuple[int, BytesIO], Depends(open_resource, scope="request")],','/stream-function'],
    ['contents = handle.read()  # small fixture only, not general buffering advice','contents = b"fixture"','/stream-copied'],
    ['yield b"fixture-closed"','yield b"fixture"','/stream-function'],
  ]){
    expect(source.split(before)).toHaveLength(2);
    const bad=run(source.replace(before,after));
    expect(bad.status).not.toBe(0);
    expect(bad.stderr).toContain('AssertionError: '+diagnostic);
    expect(bad.stdout).not.toContain('23 distinct memory resources closed');
  }
}

for(const javaScriptEnabled of [true,false]){
  test('FastAPI dependency cleanup closes each distinct memory resource (scripts '+javaScriptEnabled+')',async({browser,baseURL})=>{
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
      await expect(lab.getByRole('listitem')).toHaveCount(4);
      await expect(lab.locator('details')).toContainText('فُتح المورد وأُغلق دون دخول دالّة الطلب');
      await expect(lab.locator('details')).toContainText('فشل تجهيز 503 قبل yield');
      await expect(lab.getByRole('heading',{name:'هل كل مستهلك يملك موردًا مستقلًا؟'})).toBeVisible();
      await expect(lab.locator('details')).toContainText('النص الفارغ لا يثبت غياب البيانات من المصدر');
      await expect(lab.locator('details')).toContainText('الإغلاق بالترتيب 9 ثم 8');
      await expect(lab.locator('details')).toContainText('يغلق 11 ثم 10 أيضًا');
      await expect(lab.locator('details')).toContainText('موردًا جديدًا 12 مرة واحدة للطلب');
      await expect(lab.locator('details')).toContainText('الثالث الافتراضي يرجع إلى المورد 14 لا 15');
      await expect(lab.locator('details')).toContainText('جميع الموارد الخمسة عشر');
      await expect(lab.locator('details')).toContainText('التبعية التالية tail لم تُفتح أصلًا');
      await expect(lab.locator('details')).toContainText('يغلق 20 فالطفل 19 بينما الأب 18 لا يزال مفتوحًا');
      await expect(lab.locator('details')).toContainText('عشرين كائن ذاكرة مميزًا');
      await expect(lab.locator('details')).toContainText('هل القراءة المؤجلة تتم قبل إغلاق المورد؟');
      await expect(lab.locator('details')).toContainText('الإغلاق الفعلي للموارد الـ23 والبايتات وترتيب الأحداث');
      await expect(lab.locator('details')).toContainText('لا ترجع 200 لفشل تصدير فعلي');
      await expect(lab).toContainText('لم نستعمل SQLAlchemy أو PostgreSQL');
      if(javaScriptEnabled){
        await context.grantPermissions(['clipboard-read','clipboard-write']);
        await lab.getByRole('button',{name:'نسخ مختبر إغلاق تبعيات FastAPI'}).press('Enter');
        await expect.poll(()=>page.evaluate(()=>navigator.clipboard.readText())).toBe(code);
      }
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس الدرس'}).press('Enter');
      await expect(page.locator('#reader-example-index-link-'+id)).toBeFocused();
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
      await page.evaluate(()=>document.documentElement.style.fontSize='32px');
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }finally{await context.close();}
  });
}

test('FastAPI dependency cleanup source executes with the exact installed runtime',async({page})=>{
  test.skip(process.env.AI_FASTAPI_TEST!=='1','Requires a local FastAPI/Pydantic v2/TestClient runtime.');
  await page.goto(route+'#'+id);
  verify((await page.getByRole('region',{name:title,exact:true}).locator('pre code').textContent())!);
});

test('FastAPI dependency cleanup is preserved by genuine saved lesson navigation',async({page,context})=>{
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
  const cached=(await lab.locator('pre code').textContent())!;
  expect(cached).toBe(code);
  verify(cached);
  await lab.locator('summary').press('Enter');
  await expect(lab.locator('details')).toContainText('كل الموارد الستة المغلقة فُحصت فعليًا');
  await expect(lab.locator('details')).toContainText('هل القراءة المؤجلة تتم قبل إغلاق المورد؟');
  await expect(fresh.locator('.learning-activities')).toHaveAttribute('data-offline-content-version',String(getTopicLearningContent(slug)!.contentVersion));
  expect(await fresh.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
});

test('both extracted archives preserve exact FastAPI dependency cleanup source and blank rubric',async({page,browser},testInfo)=>{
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
      await expect(lab).toContainText('كل الموارد الستة المغلقة فُحصت فعليًا');
      expect(readFileSync(folder+'learning-summary.md','utf8')).toContain('فتح وإغلاق ستة موارد ذاكرة منفصلة');
      expect(readFileSync(folder+'learning-summary.md','utf8')).toContain('القراءة الثانية فارغة بعد تقدّم المؤشر');
      expect(readFileSync(folder+'learning-summary.md','utf8')).toContain('فشل إعداد الطفل 17 يغلقه بينما الأب 16 مفتوح');
      expect(readFileSync(folder+'learning-summary.md','utf8')).toContain('scope=function يغلق 22 قبل القراءة المؤجلة');
      expect(readFileSync(folder+'rubric-evidence-'+slug+'.md','utf8')).toContain('لم يُفحص بعد');
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس هذا الملف'}).press('Enter');
      await expect(entry).toBeFocused();
      expect(await reader.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }
    expect(network).toEqual([]);
  }finally{await context.close();}
});
