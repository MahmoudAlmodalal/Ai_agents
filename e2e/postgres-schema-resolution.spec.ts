import {expect,test} from '@playwright/test';
import {spawnSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {getTopicLearningContent} from '../src/lib/learningContent';

const slug='postgresql-database-setup',route='/learn/'+slug,id='postgres-schema-resolution-proof';
const title='مختبر PostgreSQL: نفس القاعدة والدور، ليش قرأنا جدولًا مختلفًا؟';

function run(source:string){
  return spawnSync(process.execPath,['--input-type=module'],{cwd:process.env.AI_PGLITE_TEST_PATH!,input:source,env:{NODE_ENV:'test',PATH:process.env.PATH!},encoding:'utf8',timeout:20000,maxBuffer:8*1024*1024});
}
function verifySyntax(source:string){
  const syntax=spawnSync(process.execPath,['--check','--input-type=module'],{input:source,encoding:'utf8',timeout:5000});
  expect(syntax.status,syntax.stderr).toBe(0);
  expect(source).toContain('new PGlite("memory://")');
}
function verifyRuntime(source:string){
  verifySyntax(source);
  const good=run(source);
  expect(good.status,good.stderr).toBe(0);
  expect(good.stderr).toBe('');
  expect(good.stdout.trim().split('\n')).toEqual([
    "A first: items=A:101:2; only_b=B:102:4",
    "COMMIT pending: items=B:101:9; explicit A:101:2",
    "COMMIT ended: items=A:101:2",
    "ROLLBACK pending: items=B:101:9; explicit A:101:2",
    "ROLLBACK ended: items=A:101:2",
    "session SET + COMMIT: items=B:101:9; both exact tables intact",
    "session SET + ROLLBACK: pending A, ended B",
    "implicit temp: current_schema=A; items=TEMP:101:99; explicit A:101:2",
    "explicit temp last: items=A:101:2; explicit TEMP:101:99",
    "ON COMMIT DROP: temp gone; A and B unchanged",
    "same database and role; external PostgreSQL and pool NOT RUN",
  ]);
  for(const [mutated,error] of [
    [source.replace('SET LOCAL search_path TO training_b, training_a','SET search_path TO training_b, training_a'), 'AssertionError'],
    [source.replace('await read("training_a.items")','await read("items")'), 'AssertionError'],
    [source.replace('SET search_path TO training_a, training_b','SET search_path TO training_b, training_a'), 'AssertionError'],
  ] as const){
    expect(mutated).not.toBe(source);
    const bad=run(mutated);
    expect(bad.status).not.toBe(0);
    expect(bad.stderr).toContain(error);
    expect(bad.stdout).not.toContain('both exact tables intact');
  }
  for(const changed of [
    source.replace("SET LOCAL search_path TO training_a, training_b, pg_temp", "SET LOCAL search_path TO pg_temp, training_a, training_b"),
    source.replace("ON COMMIT DROP", "ON COMMIT PRESERVE ROWS"),
    source.replace("INSERT INTO pg_temp.items VALUES (101, 99)", "INSERT INTO pg_temp.items VALUES (101, 98)"),
  ]){
    expect(changed).not.toBe(source);
    const bad=run(changed);
    expect(bad.status).not.toBe(0);
    expect(bad.stderr).toContain('AssertionError');
    expect(bad.stdout).not.toContain('same database and role; external PostgreSQL and pool NOT RUN');
  }
}

for(const javaScriptEnabled of [true,false]){
  test('PostgreSQL schema resolution distinguishes actual tables in one connection (scripts '+javaScriptEnabled+')',async({browser,baseURL})=>{
    const context=await browser.newContext({baseURL,javaScriptEnabled,viewport:{width:320,height:800}});
    try{
      const page=await context.newPage();
      await page.goto(route+'#'+id);
      const lab=page.getByRole('region',{name:title,exact:true});
      await expect(lab.getByRole('heading')).toBeFocused();
      const code=(await lab.locator('pre code').textContent())!;
      verifySyntax(code);
      const summary=lab.locator('summary');
      expect((await summary.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await summary.press('Enter');
      await expect(lab.getByRole('listitem')).toHaveCount(7);
      await expect(lab.locator('details')).toContainText('رغم أن current_schema() يرجع A');
      await expect(lab.locator('details')).toContainText('items يرجع 101=9');
      await expect(lab).toContainText('الاسم غير المؤهل يحل إلى جدول TEMP');
      await expect(lab).toContainText('يزيل الجدول المؤقت، لا الجدولين الدائمين');
      await expect(lab).toContainText('لا تفحص connection pool');
      if(javaScriptEnabled){
        await context.grantPermissions(['clipboard-read','clipboard-write']);
        await lab.getByRole('button',{name:'نسخ مختبر اختيار مخطط PostgreSQL'}).press('Enter');
        await expect.poll(()=>page.evaluate(()=>navigator.clipboard.readText())).toBe(code);
      }
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس الدرس'}).press('Enter');
      await expect(page.locator('#reader-example-index-link-'+id)).toBeFocused();
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }finally{await context.close();}
  });
}

test('PostgreSQL schema resolution source executes with the exact installed runtime',async({page})=>{
  test.skip(!process.env.AI_PGLITE_TEST_PATH,'Requires an isolated directory with pinned PGlite 0.6.4 installed.');
  await page.goto(route+'#'+id);
  verifyRuntime((await page.getByRole('region',{name:title,exact:true}).locator('pre code').textContent())!);
});

test('PostgreSQL schema resolution is preserved by genuine saved lesson navigation',async({page,context})=>{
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
  const recovered=(await lab.locator('pre code').textContent())!;
  expect(recovered).toBe(code);
  if(process.env.AI_PGLITE_TEST_PATH)verifyRuntime(recovered);
  await lab.locator('summary').press('Enter');
  await expect(lab.locator('details')).toContainText('items يرجع 101=9');
  await expect(fresh.locator('.learning-activities')).toHaveAttribute('data-offline-content-version',String(getTopicLearningContent(slug)!.contentVersion));
  expect(await fresh.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
});

test('both extracted archives preserve exact PostgreSQL schema resolution source and blank rubric',async({page,browser},testInfo)=>{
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
      if(process.env.AI_PGLITE_TEST_PATH)verifyRuntime(code);
      await lab.locator(':scope > details > summary').press('Enter');
      await expect(lab).toContainText('items يرجع 101=9');
      expect(readFileSync(folder+'learning-summary.md','utf8')).toContain('مختبر اختيار المخطط');
      expect(readFileSync(folder+'learning-summary.md','utf8')).toContain('ON COMMIT DROP يزيل المؤقت فقط');
      expect(readFileSync(folder+'rubric-evidence-'+slug+'.md','utf8')).toContain('لم يُفحص بعد');
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس هذا الملف'}).press('Enter');
      await expect(entry).toBeFocused();
      expect(await reader.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }
    expect(network).toEqual([]);
  }finally{await context.close();}
});
