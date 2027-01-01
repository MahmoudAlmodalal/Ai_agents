import {expect,test} from '@playwright/test';
import {spawnSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {getTopicLearningContent} from '../src/lib/learningContent';

const slug='fastapi-backend',route='/learn/'+slug,id='fastapi-background-proof';
const title='مختبر FastAPI: هل 202 يعني أن المهمة الخلفية انتهت؟';

function run(source:string){
  return spawnSync('python3',['-I','-B','-c',source],{
    env:{NODE_ENV:'test',PATH:process.env.PATH!},encoding:'utf8',timeout:15000,
  });
}
function verify(source:string){
  const syntax=spawnSync('python3',['-I','-c','import ast,sys; ast.parse(sys.stdin.read())'],{input:source,env:{NODE_ENV:'test',PATH:process.env.PATH!},encoding:'utf8',timeout:5000});
  expect(syntax.status,syntax.stderr).toBe(0);
  expect(source).toContain('TestClient(observed_app, raise_server_exceptions=False)');
  if(process.env.AI_FASTAPI_TEST!=='1')return;
  const good=run(source);
  expect(good.status,good.stderr).toBe(0);
  if(good.stderr.trim()) expect(good.stderr.trim()).toMatch(/^.+fastapi\/testclient\.py:\d+: StarletteDeprecationWarning: Using `httpx` with `starlette\.testclient` is deprecated; install `httpx2` instead\.\n\s+from starlette\.testclient import TestClient as TestClient  # noqa$/);
  expect(good.stdout.trim().split('\n')).toEqual([
    "J1 {'id': 'J1', 'status': 'accepted'} {'id': 'J1', 'status': 'finished'} [('response', 'J1', 202), ('body-end', 'J1'), ('work', 'J1'), ('notice', 'J1')]",
    "J2 {'id': 'J2', 'status': 'accepted'} {'id': 'J2', 'status': 'failed'} [('response', 'J2', 202), ('body-end', 'J2'), ('work', 'J2')]",
    "developer exception: True [('response', 'J3', 202), ('body-end', 'J3'), ('work', 'J3')] {'id': 'J3', 'status': 'failed'}",
    "notices: ['J1']",
    "in-memory ASGI fixture; durable queue, process loss and delivery NOT RUN",
  ]);
  for(const mutated of [
    source.replace('status_code=202','status_code=200'),
    source.replace('tasks.add_task(generate, job_id, mode)\n    tasks.add_task(add_notice, job_id)','tasks.add_task(add_notice, job_id)\n    tasks.add_task(generate, job_id, mode)'),
    source.replace('raise RuntimeError("synthetic background failure")','return'),
    source.replace('jobs[job_id] = "failed"','jobs[job_id] = "finished"'),
    source.replace('notices.append(job_id)','pass'),
    source.replace('events.append(("body-end", job_id))','pass'),
  ]){
    expect(mutated).not.toBe(source);
    const bad=run(mutated);
    expect(bad.status).not.toBe(0);
    expect(bad.stderr).toContain('AssertionError');
    expect(bad.stdout).not.toContain('in-memory ASGI fixture; durable queue, process loss and delivery NOT RUN');
  }
}

for(const javaScriptEnabled of [true,false]){
  test('FastAPI background job acceptance versus work outcome (scripts '+javaScriptEnabled+')',async({browser,baseURL})=>{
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
      await expect(lab.locator('details')).toContainText('قراءة GET اللاحقة ترجع finished');
      await expect(lab.locator('details')).toContainText('لا تُنفّذ notice التالية');
      await expect(lab.locator('details')).toContainText('GET ترجع failed');
      await expect(lab.locator('details')).toContainText('لا تسجّل نجاح المهمة من رمز 202');
      await expect(lab.locator('details')).toContainText('لا يقيس زمن وصول الرد الفعلي');
      await expect(lab).toContainText('هذا ليس اختبار قاعدة بيانات أو صلاحيات');
      if(javaScriptEnabled){
        await context.grantPermissions(['clipboard-read','clipboard-write']);
        await lab.getByRole('button',{name:'نسخ مختبر المهمة الخلفية في FastAPI'}).press('Enter');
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

test('FastAPI background job source executes with the exact installed runtime',async({page})=>{
  test.skip(process.env.AI_FASTAPI_TEST!=='1','Requires isolated local FastAPI, Pydantic v2 and TestClient.');
  await page.goto(route+'#'+id);
  verify((await page.getByRole('region',{name:title,exact:true}).locator('pre code').textContent())!);
});

test('FastAPI background job is preserved by genuine saved lesson navigation',async({page,context})=>{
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
  const actual=(await lab.locator('pre code').textContent())!;expect(actual).toBe(code);verify(actual);
  await lab.locator('summary').press('Enter');
  await expect(lab.locator('details')).toContainText('لا تُنفّذ notice التالية');
  await expect(lab.locator('details')).toContainText('GET ترجع failed');
  await expect(lab.locator('details')).toContainText('لا تسجّل نجاح المهمة من رمز 202');
  await expect(lab.locator('details')).toContainText('لا يقيس زمن وصول الرد الفعلي');
  await expect(fresh.locator('.learning-activities')).toHaveAttribute('data-offline-content-version',String(getTopicLearningContent(slug)!.contentVersion));
  expect(await fresh.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
});

test('both extracted archives preserve exact FastAPI background job source and blank rubric',async({page,browser},testInfo)=>{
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
      await expect(lab).toContainText('لا تُنفّذ notice التالية');
      await expect(lab).toContainText('GET ترجع failed');
      await expect(lab).toContainText('لا تسجّل نجاح المهمة من رمز 202');
      await expect(lab).toContainText('لا يقيس زمن وصول الرد الفعلي');
      expect(readFileSync(folder+'learning-summary.md','utf8')).toContain('قبول المهمة لا يثبت اكتمالها');
      expect(readFileSync(folder+'learning-summary.md','utf8')).toContain('J1 وJ2 يرجعان 202 وجسم accepted');
      expect(readFileSync(folder+'learning-summary.md','utf8')).toContain('ولا تعمل notice التالية');
      expect(readFileSync(folder+'rubric-evidence-'+slug+'.md','utf8')).toContain('لم يُفحص بعد');
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس هذا الملف'}).press('Enter');
      await expect(entry).toBeFocused();
      expect(await reader.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }
    expect(network).toEqual([]);
  }finally{await context.close();}
});

test('FastAPI background job filename reaches exact authored example in both search directories',async({page})=>{
  await page.setViewportSize({width:320,height:800});
  for(const [url,label,selector] of [
    ['/learn/examples','بحث أمثلة وأقسام الشرح','a[data-example-result]'],
    ['/learn/training-files','بحث أسماء ملفات التدريب','a[data-training-code-result]'],
  ] as const){
    await page.goto(url);
    const search=page.getByRole('search',{name:label});
    const field=search.getByRole('searchbox');
    await field.fill('fastapi_background_lab.py');
    const link=search.locator(selector);
    await expect(link).toHaveCount(1);
    await expect(link).toHaveAttribute('href',route+'#'+id);
    await expect(link).not.toHaveAttribute('download');
    await field.press('Enter');
    await expect(link).toBeFocused();
    await link.press('Enter');
    await expect(page).toHaveURL(route+'#'+id);
    await expect(page.locator('#'+id)).toBeFocused();
  }
});
