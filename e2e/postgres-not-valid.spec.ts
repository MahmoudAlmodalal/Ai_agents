import {expect,test} from '@playwright/test';
import {spawnSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {getTopicLearningContent} from '../src/lib/learningContent';

const slug='postgresql-database-setup',route='/learn/'+slug,id='postgres-not-valid-proof';
const title='مختبر PostgreSQL: القيد موجود، هل تحقّق من الصفوف القديمة؟';

function run(source:string){
  return spawnSync(process.execPath,['--input-type=module'],{cwd:process.env.AI_PGLITE_TEST_PATH!,input:source,env:{NODE_ENV:'test',PATH:process.env.PATH!},encoding:'utf8',timeout:20000,maxBuffer:8*1024*1024});
}
function verifySyntax(source:string){
  const syntax=spawnSync(process.execPath,['--check','--input-type=module'],{input:source,encoding:'utf8',timeout:5000});
  expect(syntax.status,syntax.stderr).toBe(0);
  expect(source).toContain('new PGlite("memory://")');
}
function verifyRuntime(source:string,mutations=true){
  verifySyntax(source);
  const good=run(source);
  expect(good.status,good.stderr).toBe(0);
  expect(good.stderr).toBe('');
  expect(good.stdout.trim().split('\n')).toEqual([
    "constraint added: validated=false; old violation 102 remains",
    "old invalid row: note-only update rejected; valid row 101 updated",
    "new invalid insert/update rejected; valid zero accepted",
    "validate before repair: 23514; validated=false",
    "validated=true; corrected 102=4; 103 remains NULL",
    "exact four rows; no invalid negative write",
    "SET NOT NULL before resolving 103: 23502; column still nullable",
    "nonnegative validated=true; required_count validated=false",
    "required check rejects new NULL and note-only update of old NULL",
    "required count validation remains deferred; exact 103=NULL, 104=0",
  ]);
  if(!mutations)return;
  for(const [mutated,error] of [
    [source.replace('CHECK (available_count >= 0) NOT VALID','CHECK (available_count >= 0)'), '23514'],
    [source.replace('CHECK (available_count >= 0) NOT VALID','CHECK (available_count >= 0 OR available_count IS NOT NULL) NOT VALID'), 'AssertionError'],
    [source.replace('await db.exec("ALTER TABLE training_items VALIDATE CONSTRAINT nonnegative");','// no validation'), 'AssertionError'],
    [source.replace('WHERE id=102 AND available_count=-2','WHERE id=101 AND available_count=-2'), 'AssertionError'],
    [source.replace("SET note='reviewed' WHERE id=102","SET note='reviewed' WHERE id=101"), 'AssertionError'],
    [source.replace('CHECK (available_count IS NOT NULL) NOT VALID','CHECK (available_count IS NOT NULL)'), '23514'],
    [source.replace('CHECK (available_count IS NOT NULL) NOT VALID','CHECK (available_count IS NOT NULL OR available_count IS NULL) NOT VALID'), 'AssertionError'],
    [source.replace('() => db.exec("ALTER TABLE training_items ALTER COLUMN available_count SET NOT NULL"),','() => db.exec("SELECT 1"),'), 'AssertionError'],
  ] as const){
    expect(mutated).not.toBe(source);
    const bad=run(mutated);
    expect(bad.status).not.toBe(0);
    expect(bad.stderr).toContain(error);
    expect(bad.stdout).not.toContain('required count validation remains deferred');
  }
}

for(const javaScriptEnabled of [true,false]){
  test('PostgreSQL staged constraint distinguishes staged validation and actual old rows (scripts '+javaScriptEnabled+')',async({browser,baseURL})=>{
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
      await expect(lab.getByRole('listitem')).toHaveCount(4);
      await expect(lab.locator('details')).toContainText('الصف 102 السالب ما زال موجودًا');
      await expect(lab.locator('details')).toContainText('الصف 103 ما زال NULL');
      await expect(lab.locator('details')).toContainText('تعديل الملاحظة وحدها للصف 102 يُرفض');
      await expect(lab.locator('details')).toContainText('SET NOT NULL يفشل برمز 23502');
      await expect(lab.locator('details')).toContainText('الكمية 103 تبقى مجهولة و104 تبقى صفرًا معلومًا');
      await expect(lab).toContainText('لم نختبر القفل أو التزامن');
      if(javaScriptEnabled){
        await context.grantPermissions(['clipboard-read','clipboard-write']);
        await lab.getByRole('button',{name:'نسخ مختبر PostgreSQL للقيد غير المتحقق'}).press('Enter');
        await expect.poll(()=>page.evaluate(()=>navigator.clipboard.readText())).toBe(code);
      }
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس الدرس'}).press('Enter');
      await expect(page.locator('#reader-example-index-link-'+id)).toBeFocused();
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }finally{await context.close();}
  });
}

test('PostgreSQL staged constraint source executes with the exact installed runtime',async({page})=>{
  test.skip(!process.env.AI_PGLITE_TEST_PATH,'Requires an isolated directory with pinned PGlite 0.6.4 installed.');
  await page.goto(route+'#'+id);
  verifyRuntime((await page.getByRole('region',{name:title,exact:true}).locator('pre code').textContent())!);
});

test('PostgreSQL staged constraint is preserved by genuine saved lesson navigation',async({page,context})=>{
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
  if(process.env.AI_PGLITE_TEST_PATH)verifyRuntime(code,false);
  await lab.locator('summary').press('Enter');
  await expect(lab.locator('details')).toContainText('الصف 103 ما زال NULL');
  await expect(fresh.locator('.learning-activities')).toHaveAttribute('data-offline-content-version',String(getTopicLearningContent(slug)!.contentVersion));
  expect(await fresh.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
});

test('both extracted archives preserve exact PostgreSQL staged constraint source and blank rubric',async({page,browser},testInfo)=>{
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
      if(process.env.AI_PGLITE_TEST_PATH)verifyRuntime(code,false);else verifySyntax(code);
      await lab.locator(':scope > details > summary').press('Enter');
      await expect(lab).toContainText('الصف 103 ما زال NULL');
      expect(readFileSync(folder+'learning-summary.md','utf8')).toContain('CHECK NOT VALID');
      expect(readFileSync(folder+'learning-summary.md','utf8')).toContain('قيد الإلزام المرحلي مستقل');
      expect(readFileSync(folder+'rubric-evidence-'+slug+'.md','utf8')).toContain('لم يُفحص بعد');
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس هذا الملف'}).press('Enter');
      await expect(entry).toBeFocused();
      expect(await reader.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }
    expect(network).toEqual([]);
  }finally{await context.close();}
});
