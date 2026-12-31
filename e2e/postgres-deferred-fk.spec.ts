import {expect,test} from '@playwright/test';
import {spawnSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {getTopicLearningContent} from '../src/lib/learningContent';

const slug='services-selectors',route='/learn/'+slug,id='postgres-deferred-fk-proof';
const title='مختبر PostgreSQL: نجحت الكتابة داخل المعاملة، هل ينجح COMMIT؟';

function run(source:string){
  return spawnSync(process.execPath,['--input-type=module'],{cwd:process.env.AI_PGLITE_TEST_PATH!,input:source,env:{NODE_ENV:'test',PATH:process.env.PATH!},encoding:'utf8',timeout:20000,maxBuffer:8*1024*1024});
}
function verifySyntax(source:string){
  const syntax=spawnSync(process.execPath,['--check','--input-type=module'],{input:source,encoding:'utf8',timeout:5000});
  expect(syntax.status,syntax.stderr).toBe(0);
  expect(source).toContain('new PGlite("memory://")');
}
function verifyObserved(source:string){
  verifySyntax(source);
  const good=run(source);
  expect(good.status,good.stderr).toBe(0);
  expect(good.stderr).toBe('');
  expect(good.stdout.trim().split('\n')).toEqual([
    "immediate: child insert rejected 23503; unchanged",
    "deferred: parent created before commit; both stored",
    "inside transaction: orphan and other parent both visible",
    "commit rejected 23503; BOTH new rows rolled back",
    "early check: pending violation rejected 23503",
    "next transaction immediate; exactly 2 items and 2 loans",
    "caught 23503; read still rejected 25P02",
    "savepoint recovered; exact items 1,2,6 and loans 10,20,61",
    "rollback to savepoint: orphan undone; immediate mode restored 23503",
    "release succeeded; deferred orphan 80 and parent 81 still visible",
    "outer commit rejected 23503; 80 and 81 absent; original final rows unchanged",
  ]);
}
function verifyRuntime(source:string){
  verifyObserved(source);
  for(const [mutated,error] of [
    [source.replace('DEFERRABLE INITIALLY IMMEDIATE','DEFERRABLE INITIALLY DEFERRED'),'AssertionError'],
    [source.replace('SET CONSTRAINTS loan_item_fk DEFERRED','SET CONSTRAINTS loan_item_fk IMMEDIATE'),'23503'],
    [source.replace('await db.exec("COMMIT");','await db.exec("ROLLBACK");'),'AssertionError'],
    [source.replace('INSERT INTO training_loans VALUES (30, 99)','INSERT INTO training_loans VALUES (30, 3)'),'AssertionError'],
    [source.replace('await db.exec("ROLLBACK TO SAVEPOINT optional_loan");',''),'25P02'],
    [source.replace('ROLLBACK TO SAVEPOINT optional_loan','ROLLBACK'),'25P01'],
    [source.replace('INSERT INTO training_loans VALUES (60, 99)','INSERT INTO training_loans VALUES (60, 6)'),'AssertionError'],
    [source.replace('await db.exec("ROLLBACK TO SAVEPOINT timing");','await db.exec("RELEASE SAVEPOINT timing");'),'AssertionError'],
    [source.replace('await db.exec("RELEASE SAVEPOINT timing_release");','await db.exec("ROLLBACK TO SAVEPOINT timing_release");'),'AssertionError'],
    [source.replace('INSERT INTO training_items VALUES (81)','INSERT INTO training_items VALUES (80)'),'AssertionError'],
  ] as const){
    expect(mutated).not.toBe(source);
    const bad=run(mutated);
    expect(bad.status).not.toBe(0);
    expect(bad.stderr).toContain(error);
    expect(bad.stdout).not.toContain('outer commit rejected 23503; 80 and 81 absent; original final rows unchanged');
  }
}

for(const javaScriptEnabled of [true,false]){
  test('PostgreSQL deferred foreign key distinguishes successful statements from successful commit (scripts '+javaScriptEnabled+')',async({browser,baseURL})=>{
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
      await expect(lab.locator('details')).toContainText('ظهرا داخل المعاملة، لكن COMMIT يفشل');
      await expect(lab.locator('details')).toContainText('اختفى السجلان الجديدان');
      await expect(lab.locator('details')).toContainText('25P02');
      await expect(lab.locator('details')).toContainText('المعدات 1، 2، 6 والاستعارات 10، 20، 61');
      await expect(lab).toContainText('لا تنطبق على CHECK أو NOT NULL');
      await expect(lab).toContainText('نجاح تحرير نقطة الحفظ ليس نجاح الحفظ النهائي');
      if(javaScriptEnabled){
        await context.grantPermissions(['clipboard-read','clipboard-write']);
        await lab.getByRole('button',{name:'نسخ مختبر المفتاح الأجنبي المؤجل'}).press('Enter');
        await expect.poll(()=>page.evaluate(()=>navigator.clipboard.readText())).toBe(code);
      }
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس الدرس'}).press('Enter');
      await expect(page.locator('#reader-example-index-link-'+id)).toBeFocused();
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }finally{await context.close();}
  });
}

test('PostgreSQL deferred foreign key source executes with the exact installed runtime',async({page})=>{
  test.skip(!process.env.AI_PGLITE_TEST_PATH,'Requires an isolated directory with pinned PGlite 0.6.4 installed.');
  await page.goto(route+'#'+id);
  verifyRuntime((await page.getByRole('region',{name:title,exact:true}).locator('pre code').textContent())!);
});

test('PostgreSQL deferred foreign key is preserved by genuine saved lesson navigation',async({page,context})=>{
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
  await expect(lab.locator('details')).toContainText('اختفى السجلان الجديدان');
  await expect(lab.locator('details')).toContainText('25P02');
  if(process.env.AI_PGLITE_TEST_PATH) verifyObserved((await lab.locator('pre code').textContent())!);
  await expect(fresh.locator('.learning-activities')).toHaveAttribute('data-offline-content-version',String(getTopicLearningContent(slug)!.contentVersion));
  expect(await fresh.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
});

test('both extracted archives preserve exact PostgreSQL deferred foreign key source and blank rubric',async({page,browser},testInfo)=>{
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
      if(process.env.AI_PGLITE_TEST_PATH) verifyObserved(code);
      await lab.locator(':scope > details > summary').press('Enter');
      await expect(lab).toContainText('اختفى السجلان الجديدان');
      await expect(lab).toContainText('25P02');
      expect(readFileSync(folder+'learning-summary.md','utf8')).toContain('نجاح الكتابة أثناء المعاملة من نجاح COMMIT');
      expect(readFileSync(folder+'learning-summary.md','utf8')).toContain('25P02');
      expect(readFileSync(folder+'rubric-evidence-'+slug+'.md','utf8')).toContain('لم يُفحص بعد');
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس هذا الملف'}).press('Enter');
      await expect(entry).toBeFocused();
      expect(await reader.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }
    expect(network).toEqual([]);
  }finally{await context.close();}
});
