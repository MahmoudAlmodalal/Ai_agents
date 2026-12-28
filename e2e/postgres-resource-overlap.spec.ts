import {expect,test} from '@playwright/test';
import {spawnSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {getTopicLearningContent} from '../src/lib/learningContent';

const slug='relational-erd-design',route='/learn/'+slug,id='erd-postgres-overlap-proof';
const title='مختبر PostgreSQL: كيف تمنع حجز المشرف أو المحطة مرتين؟';

function run(source:string){
  return spawnSync(process.execPath,['--input-type=module'],{cwd:process.env.AI_PGLITE_TEST_PATH!,input:source,env:{NODE_ENV:'test',PATH:process.env.PATH!},encoding:'utf8',timeout:20000,maxBuffer:8*1024*1024});
}
function verifySyntax(source:string){
  const syntax=spawnSync(process.execPath,['--check','--input-type=module'],{input:source,encoding:'utf8',timeout:5000});
  expect(syntax.status,syntax.stderr).toBe(0);
  expect(source).toContain('new PGlite("memory://", { extensions: { btree_gist } })');
}
function verifyRuntime(source:string){
  verifySyntax(source);
  const good=run(source);
  expect(good.status,good.stderr).toBe(0);
  expect(good.stderr).toBe('');
  expect(good.stdout.trim().split('\n')).toEqual([
    'C1 pair=ACCEPTED independent=23P01',
    'C2 pair=ACCEPTED independent=23P01',
    'C3 pair=23P01 independent=23P01',
    'C4 pair=ACCEPTED independent=ACCEPTED',
    'C5 pair=ACCEPTED independent=ACCEPTED',
    'C6 pair=ACCEPTED independent=ACCEPTED',
    'C7 pair=23514 independent=23514',
    'reschedule rejected; N unchanged',
    'reactivation rejected; N remains cancelled',
    'PGlite fixture only; concurrency, API and external PostgreSQL NOT RUN',
  ]);
  for(const [mutated,error] of [
    [source.replace('CONSTRAINT reviewer_overlap EXCLUDE USING gist (reviewer WITH =, ', 'CONSTRAINT reviewer_overlap EXCLUDE USING gist (reviewer WITH =, bench WITH =, '),'AssertionError'],
    [source.replace('CONSTRAINT bench_overlap EXCLUDE USING gist (bench WITH =, ', 'CONSTRAINT bench_overlap EXCLUDE USING gist (bench WITH =, reviewer WITH =, '),'AssertionError'],
    [source.replace("int4range(start_min,end_min,'[)')", "int4range(start_min,end_min,'[]')"),'AssertionError'],
    [source.replaceAll(" WHERE (status='confirmed')", ''),'AssertionError'],
    [source.replace("UPDATE independent SET status='confirmed' WHERE id='N'","UPDATE independent SET status='cancelled' WHERE id='N'"),'AssertionError'],
  ] as const){
    expect(mutated).not.toBe(source);
    const bad=run(mutated);
    expect(bad.status).not.toBe(0);
    expect(bad.stderr).toContain(error);
    expect(bad.stdout).not.toContain('PGlite fixture only; concurrency');
  }
}

for(const javaScriptEnabled of [true,false]){
  test('PostgreSQL independent exclusion constraints reject overlap on either resource (scripts '+javaScriptEnabled+')',async({browser,baseURL})=>{
    const context=await browser.newContext({baseURL,javaScriptEnabled,viewport:{width:320,height:800}});
    try{
      const page=await context.newPage();
      await page.goto(route+'#'+id);
      const lab=page.getByRole('region',{name:title,exact:true});
      await expect(lab.getByRole('heading')).toBeFocused();
      const code=(await lab.locator('pre code').textContent())!;
      verifySyntax(code);
      await expect(lab.getByRole('link',{name:'تدريب SRS لتعارض الموردين'})).toHaveAttribute('href','/learn/srs#srs-shared-resource-overlap');
      const summary=lab.locator('summary');
      expect((await summary.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await summary.press('Enter');
      await expect(lab.getByRole('listitem')).toHaveCount(4);
      await expect(lab.locator('details')).toContainText('القيد المركب وحده يقبل الطلبين خطأً');
      await expect(lab.locator('details')).toContainText('إعادة تفعيله مؤكّدًا تُرفض');
      await expect(lab).toContainText('لا اختبار تزامن أو ترحيل أو صلاحية أو API');
      if(javaScriptEnabled){
        await context.grantPermissions(['clipboard-read','clipboard-write']);
        await lab.getByRole('button',{name:'نسخ مختبر قيدي تعارض الموردين'}).press('Enter');
        await expect.poll(()=>page.evaluate(()=>navigator.clipboard.readText())).toBe(code);
      }
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس الدرس'}).press('Enter');
      await expect(page.locator('#reader-example-index-link-'+id)).toBeFocused();
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }finally{await context.close();}
  });
}

test('PostgreSQL independent overlap source executes with the exact installed runtime',async({page})=>{
  test.skip(!process.env.AI_PGLITE_TEST_PATH,'Requires an isolated directory with pinned PGlite 0.6.4 installed.');
  await page.goto(route+'#'+id);
  verifyRuntime((await page.getByRole('region',{name:title,exact:true}).locator('pre code').textContent())!);
});

test('PostgreSQL independent overlap is preserved by genuine saved lesson navigation',async({page,context})=>{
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
  await expect(lab.locator('details')).toContainText('إعادة تفعيله مؤكّدًا تُرفض');
  await expect(lab.getByRole('link',{name:/تابع حدود دليل القيد والواجهة.*تحتاج اتصالًا/})).toHaveAttribute('href','/learn/production/15#qa-proof-shared-resource-scope');
  await expect(fresh.locator('.learning-activities')).toHaveAttribute('data-offline-content-version',String(getTopicLearningContent(slug)!.contentVersion));
  expect(await fresh.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
});

test('both extracted archives preserve exact PostgreSQL independent overlap source and blank rubric',async({page,browser},testInfo)=>{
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
      verifySyntax(code);
      await lab.locator(':scope > details > summary').press('Enter');
      await expect(lab).toContainText('إعادة تفعيله مؤكّدًا تُرفض');
      const onlineReference=lab.locator('.archive-online-reference').filter({hasText:'تابع حدود دليل القيد والواجهة'});
      await expect(onlineReference).toContainText('تحتاج اتصالًا');
      await expect(onlineReference).toContainText('/learn/production/15#qa-proof-shared-resource-scope');
      await expect(onlineReference.locator('a')).toHaveCount(0);
      expect(readFileSync(folder+'learning-summary.md','utf8')).toContain('قيد استبعاد واحد يجمع المشرف والمحطة');
      expect(readFileSync(folder+'rubric-evidence-'+slug+'.md','utf8')).toContain('لم يُفحص بعد');
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس هذا الملف'}).press('Enter');
      await expect(entry).toBeFocused();
      expect(await reader.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }
    expect(network).toEqual([]);
  }finally{await context.close();}
});
