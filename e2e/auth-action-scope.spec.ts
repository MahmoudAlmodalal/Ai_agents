import {expect,test} from '@playwright/test';
import {spawnSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {getTopicLearningContent} from '../src/lib/learningContent';

const slug='auth-permissions',route='/learn/'+slug,id='auth-action-scope-proof';
const title='مختبر: يقدر يقرأ سجله، هل يعني أنه يقدر يعدّله؟';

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
    "anonymous read: 401, writes=0",
    "anonymous edit: 401, writes=0",
    "A read own: 200, writes=0",
    "A edit own: 403, writes=0",
    "A read other: 404, writes=0",
    "A edit other: 404, writes=0",
    "B edit other: 404, writes=0",
    "B edit missing: 404, writes=0",
    "B read own: 200, writes=0",
    "B extra owner: 422, extra_forbidden, writes=0",
    "B missing note: 422, missing, writes=0",
    "B null note: 422, string_type, writes=0",
    "B read after invalid bodies: 200, writes=0",
    "B edit own: 200, writes=1",
    "B readback: 200, writes=1",
    "B read after revoke: 200, writes=1",
    "B edit after revoke: 403, writes=1",
    "B read after denial: 200, writes=1",
    "override removed: 401, writes=1",
    "Exact two memory records and one authorized edit; real auth and database NOT RUN",
    "transfer fixture B edits: 200, writes=1",
    "former owner reads: 404, writes=1",
    "former owner edits: 404, writes=1",
    "new owner reads: 200, writes=1",
    "new owner lacks edit: 403, writes=1",
    "new owner now edits: 200, writes=2",
    "new owner reads final: 200, writes=2",
    "Ownership changed in fixture; transfer endpoint and concurrency NOT RUN",
  ]);
  for(const mutated of [
    source.replace('authorized(actor, note_id, "edit")','authorized(actor, note_id, "read")'),
    source.replace('row is None or row["owner"] != actor','row is None'),
    source.replace('permissions["B"].remove("edit")','pass'),
    source.replace('    row = authorized(actor, note_id, "edit")','    records[note_id]["note"] = body.note\n    row = authorized(actor, note_id, "edit")'),
    source.replace('app.dependency_overrides.clear()', 'pass'),
    source.replace('ConfigDict(extra="forbid")','ConfigDict(extra="ignore")'),
    source.replace('    note: str','    note: str = "default"'),
    source.replace('    note: str','    note: str | None'),
    source.replace('        records["N-B"]["owner"] = "A"','        pass'),
    source.replace('        permissions["A"].add("edit")','        pass'),
    source.replace('        records["N-B"]["owner"] = "A"','        records["N-B"]["owner"] = "A"\n        permissions["B"].clear()'),
  ]){
    expect(mutated).not.toBe(source);
    const bad=run(mutated);
    expect(bad.status).not.toBe(0);
    expect(bad.stderr).toContain('AssertionError');
    expect(bad.stdout).not.toContain('Ownership changed in fixture; transfer endpoint and concurrency NOT RUN');
  }
}

for(const javaScriptEnabled of [true,false]){
  test('auth action scope distinguishes read and edit permissions (scripts '+javaScriptEnabled+')',async({browser,baseURL})=>{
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
      await expect(lab.getByRole('listitem')).toHaveCount(5);
      await expect(lab.locator('details')).toContainText('ملكيته لا تمنح إذن edit');
      await expect(lab.locator('details')).toContainText('كل واحد يرجع 422');
      await expect(lab).toContainText('422 وحده لا يثبت رفضًا بسبب الهوية');
      await expect(lab.locator('details')).toContainText('مجرد رمز رفض لا يثبت أن التعديل لم يحصل قبله');
      await expect(lab.locator('details')).toContainText('المالك السابق يرجع 404 في القراءة والتعديل');
      await expect(lab).toContainText('ليس دليلًا على مصادقة حقيقية');
      if(javaScriptEnabled){
        await context.grantPermissions(['clipboard-read','clipboard-write']);
        await lab.getByRole('button',{name:'نسخ مختبر إذن القراءة والتعديل'}).press('Enter');
        await expect.poll(()=>page.evaluate(()=>navigator.clipboard.readText())).toBe(code);
      }
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس الدرس'}).press('Enter');
      await expect(page.locator('#reader-example-index-link-'+id)).toBeFocused();
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
      await page.evaluate(()=>{document.documentElement.style.fontSize='32px';});
      expect(await page.evaluate(()=>getComputedStyle(document.documentElement).fontSize)).toBe('32px');
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
      expect(await lab.evaluate(el=>el.scrollWidth<=el.clientWidth+1)).toBe(true);
    }finally{await context.close();}
  });
}

test('auth action scope source executes with the exact installed runtime',async({page})=>{
  test.skip(process.env.AI_FASTAPI_TEST!=='1','Requires a local FastAPI/Pydantic v2/TestClient runtime.');
  await page.goto(route+'#'+id);
  verify((await page.getByRole('region',{name:title,exact:true}).locator('pre code').textContent())!);
});

test('auth action scope is preserved by genuine saved lesson navigation',async({page,context})=>{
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
  await expect(lab.locator('details')).toContainText('تؤكد إعادة القراءة أن revised لم تتغير');
  await expect(fresh.locator('.learning-activities')).toHaveAttribute('data-offline-content-version',String(getTopicLearningContent(slug)!.contentVersion));
  expect(await fresh.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
});

test('both extracted archives preserve exact auth action scope source and blank rubric',async({page,browser},testInfo)=>{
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
      await expect(lab).toContainText('تؤكد إعادة القراءة أن revised لم تتغير');
      await expect(lab).toContainText('المالك السابق يرجع 404 في القراءة والتعديل');
      expect(readFileSync(folder+'learning-summary.md','utf8')).toContain('مختبر إذن القراءة والتعديل');
      expect(readFileSync(folder+'rubric-evidence-'+slug+'.md','utf8')).toContain('لم يُفحص بعد');
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس هذا الملف'}).press('Enter');
      await expect(entry).toBeFocused();
      expect(await reader.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }
    expect(network).toEqual([]);
  }finally{await context.close();}
});
