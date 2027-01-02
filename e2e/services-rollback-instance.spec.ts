import {expect,test} from '@playwright/test';
import {spawnSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {getTopicLearningContent} from '../src/lib/learningContent';

const slug='services-selectors',route='/learn/'+slug,id='services-rollback-instance-proof';
const title='مختبر Django: تراجعت المعاملة، لكن الكائن لسه approved!';

function run(source:string){
  return spawnSync('python3',['-s','-c','import django; assert django.VERSION[:2] == (5, 2)\n'+source],{
    env:{NODE_ENV:'test',PATH:process.env.PATH!,PYTHONPATH:process.env.AI_DJANGO_TEST_PATH!},encoding:'utf8',timeout:15000,
  });
}
function verify(source:string){
  const syntax=spawnSync('python3',['-I','-c','import ast,sys; ast.parse(sys.stdin.read())'],{input:source,env:{NODE_ENV:'test',PATH:process.env.PATH!},encoding:'utf8',timeout:5000});
  expect(syntax.status,syntax.stderr).toBe(0);
  expect(source).toContain('"NAME": ":memory:"');
  if(!process.env.AI_DJANGO_TEST_PATH)return;
  const good=run(source);
  expect(good.status,good.stderr).toBe(0);
  expect(good.stdout.trim().split('\n')).toEqual([
    "inside: approved, audit has pk, not committed",
    "rollback: database pending, object approved, provisional pk absent",
    "refresh new object: row does not exist; discard it",
    "refresh existing object: pending; rejected attempt, no new audit",
    "separate success: approved, exact audit present, unrelated request unchanged",
    "upload rollback: row absent, exact orphan bytes remain",
    "immediate delete rollback: row restored, referenced file missing",
    "deferred delete rollback: row and exact bytes both remain",
    "deferred delete commit: row absent, file removed after commit",
    "callback failure: row already committed absent, file remains",
    "SQLite memory and temporary local files; external database, API and concurrency NOT RUN",
  ]);
  for(const mutated of [
    source.replace('raise TrainingAbort("simulated internal failure")','pass'),
    source.replace('item.refresh_from_db()', 'pass'),
    source.replace('provisional.refresh_from_db()', 'pass'),
    source.replace('provisional = Audit.objects.create(request_code=item.code, event="provisional")','provisional = Audit(request_code=item.code, event="provisional")'),
    source.replace('item.save(update_fields=["status"])','pass'),
  ]){
    expect(mutated).not.toBe(source);
    const bad=run(mutated);
    expect(bad.status).not.toBe(0);
    expect(bad.stderr).toContain('AssertionError');
    expect(bad.stdout).not.toContain('separate success');
  }
  for(const [before,after,diagnostic] of [
    ['raise TrainingAbort("file row rollback")','pass','new row rollback'],
    ['immediate.blob.delete(save=False)','pass','missing referenced file'],
    ['transaction.on_commit(lambda: storage.delete(name))','storage.delete(name)','deleted before commit'],
    ['transaction.on_commit(lambda: storage.delete(name))','pass','committed deletion callback'],
    ['transaction.on_commit(failed_delete)','failed_delete()','callback row committed'],
  ]){
    const mutated=source.replace(before,after);
    expect(mutated).not.toBe(source);
    const bad=run(mutated);
    expect(bad.status).not.toBe(0);
    expect(bad.stderr).toContain('AssertionError: '+diagnostic);
    expect(bad.stdout).not.toContain('SQLite memory and temporary local files');
  }
}

for(const javaScriptEnabled of [true,false]){
  test('Django rollback instance separates Python state from database rollback (scripts '+javaScriptEnabled+')',async({browser,baseURL})=>{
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
      await expect(lab.getByRole('listitem')).toHaveCount(7);
      await expect(lab.locator('details')).toContainText('رقم المعرّف في الكائن ليس دليل حفظ');
      await expect(lab.locator('details')).toContainText('إعادة قراءة item الموجود تعيد pending');
      await expect(lab.locator('details')).toContainText('رفع ملف ثم تراجع الصف');
      await expect(lab.locator('details')).toContainText('فشل الاستدعاء بعد الالتزام');
      await expect(lab).toContainText('لم نفحص PostgreSQL');
      if(javaScriptEnabled){
        await context.grantPermissions(['clipboard-read','clipboard-write']);
        await lab.getByRole('button',{name:'نسخ مختبر كائن Django بعد التراجع'}).press('Enter');
        await expect.poll(()=>page.evaluate(()=>navigator.clipboard.readText())).toBe(code);
      }
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس الدرس'}).press('Enter');
      await expect(page.locator('#reader-example-index-link-'+id)).toBeFocused();
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }finally{await context.close();}
  });
}

test('Django rollback instance source executes with the exact installed runtime',async({page})=>{
  test.skip(!process.env.AI_DJANGO_TEST_PATH,'Requires a separate Django 5.2 package directory.');
  await page.goto(route+'#'+id);
  verify((await page.getByRole('region',{name:title,exact:true}).locator('pre code').textContent())!);
});

test('Django rollback instance is preserved by genuine saved lesson navigation',async({page,context})=>{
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
  await expect(lab.locator('details')).toContainText('لا نفترض أن معرّفًا رقميًا غير ملتزم لا يمكن إعادة استخدامه');
  await expect(lab.locator('details')).toContainText('يرجع الصف باسم الملف نفسه لكن الملف مفقود');
  await expect(fresh.locator('.learning-activities')).toHaveAttribute('data-offline-content-version',String(getTopicLearningContent(slug)!.contentVersion));
  expect(await fresh.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
});

test('both extracted archives preserve exact Django rollback instance source and blank rubric',async({page,browser},testInfo)=>{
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
      await expect(lab).toContainText('لا نفترض أن معرّفًا رقميًا غير ملتزم لا يمكن إعادة استخدامه');
      expect(readFileSync(folder+'learning-summary.md','utf8')).toContain('مختبر كائن Django بعد التراجع');
      expect(readFileSync(folder+'learning-summary.md','utf8')).toContain('لا ضمان ذري بين التخزين والقاعدة');
      await expect(lab).toContainText('رفع ملف ثم تراجع الصف');
      expect(readFileSync(folder+'rubric-evidence-'+slug+'.md','utf8')).toContain('لم يُفحص بعد');
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس هذا الملف'}).press('Enter');
      await expect(entry).toBeFocused();
      expect(await reader.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }
    expect(network).toEqual([]);
  }finally{await context.close();}
});
