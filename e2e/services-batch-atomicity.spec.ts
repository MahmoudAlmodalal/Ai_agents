import { expect,test } from '@playwright/test';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { getTopicLearningContent } from '../src/lib/learningContent';

const slug='services-selectors', route='/learn/'+slug;
const id='services-batch-atomicity-proof';
const title='مختبر الدفعة: فشل الصف الثاني، هل كمان تراجع الصف الأول؟';
const run=(source:string)=>spawnSync('python3',['-I','-c',source],{
  env:{NODE_ENV:'test',PATH:process.env.PATH!},encoding:'utf8',timeout:5000,
});
function verify(source:string){
  const actual=run(source);
  expect(actual.status,actual.stderr).toBe(0);
  expect(actual.stderr).toBe('');
  expect(actual.stdout.trim().split('\n')).toEqual([
    'faulty: inside failed batch A=2 B=3',
    'faulty: committed prefix A=2 B=3; D absent',
    'atomic: REJECTED_BATCH; only A remains',
    'atomic reviewed valid batch: COMMITTED_BATCH; A B D',
    'partial: B COMMITTED; C REJECTED; D COMMITTED',
    'partial: A B D; not a fully successful original batch',
    'nested with db: inner committed B D; outer failure cannot undo',
    'released savepoint: outer failure rolled back B D',
    'optional rollback to savepoint: B committed, D absent',
    'Sequential SQLite memory only; production import, API and concurrency NOT RUN',
  ]);
  for(const [before,after,diagnostic] of [
    ['db.execute("ROLLBACK")\n        return "REJECTED_BATCH"','db.execute("COMMIT")\n        return "REJECTED_BATCH"',"('atomic rejected'"],
    ['return "COMMITTED_BATCH"','return "REJECTED_BATCH"',"('atomic success'"],
    ['outcomes.append((item, "REJECTED"))','outcomes.append((item, "REJECTED"))\n            break',"('partial outcomes'"],
    ['outcomes.append((item, "REJECTED"))','outcomes.append((item, "COMMITTED"))',"('partial outcomes'"],
    ['qty INTEGER NOT NULL CHECK(qty > 0)','qty INTEGER NOT NULL','Expected constraint failure'],
    ['db.execute("RELEASE SAVEPOINT inner_work")','db.execute("COMMIT")','outer still open'],
    ['db.execute("ROLLBACK TO SAVEPOINT optional_work")','db.execute("SELECT 1")','optional rollback'],
    ['raise OuterFailure("required outer step failed")','pass','expected outer failure'],
  ]){
    const mutation=source.replace(before,after);
    expect(mutation).not.toBe(source);
    const failed=run(mutation);
    expect(failed.status).not.toBe(0);
    expect(failed.stderr).toContain('AssertionError: '+diagnostic);
  }
}

for(const javaScriptEnabled of [true,false]){
  test('actual SQLite batch distinguishes committed prefix atomic rejection and partial outcome scripts '+javaScriptEnabled, async({browser,baseURL})=>{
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
      await expect(lab.locator('details')).toContainText('الالتزام بعد التقاط الخطأ هنا يثبت A وB فقط');
      await expect(lab.locator('details')).toContainText('معنى نتيجة الدفعة الأصلية مختلف');
      await expect(lab.locator('details')).toContainText('ينهي المعاملة عند خروج الكتلة الداخلية');
      await page.evaluate(()=>document.documentElement.style.fontSize='32px');
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
      await page.evaluate(()=>document.documentElement.style.fontSize='');
      await expect(lab).toContainText('لم نفحص PostgreSQL أو قاعدة فعلية أو حفظًا دائمًا أو API');
      if(javaScriptEnabled){
        await context.grantPermissions(['clipboard-read','clipboard-write']);
        await lab.getByRole('button',{name:'نسخ مختبر حدود الدفعة'}).press('Enter');
        await expect.poll(()=>page.evaluate(()=>navigator.clipboard.readText())).toBe(source);
      }
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس الدرس'}).press('Enter');
      await expect(page.locator('#reader-example-index-link-'+id)).toBeFocused();
      const related=lab.getByRole('link',{name:'راجع معنى التعارض وإعادة نفس الصف'});
      await related.press('Enter');
      await expect(page.locator('#services-seed-conflict-proof')).toBeFocused();
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }finally{await context.close();}
  });
}

test('genuine saved services lesson keeps batch atomicity sample and authoritative version offline',async({page,context})=>{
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
  const recovered=(await lab.locator('pre code').textContent())!;
  expect(recovered).toBe(source);
  verify(recovered);
  await lab.locator('summary').press('Enter');
  await expect(lab.locator('details')).toContainText('معنى نتيجة الدفعة الأصلية مختلف');
  await expect(lab.locator('details')).toContainText('ينهي المعاملة عند خروج الكتلة الداخلية');
  await expect(fresh.locator('.learning-activities')).toHaveAttribute('data-offline-content-version',String(getTopicLearningContent(slug)!.contentVersion));
  expect(await fresh.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
});

test('both extracted archives preserve batch atomicity source, example and blank rubric',async({page,browser},testInfo)=>{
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
      await expect(lab).toContainText('معنى نتيجة الدفعة الأصلية مختلف');
      await expect(lab).toContainText('ينهي المعاملة عند خروج الكتلة الداخلية');
      expect(readFileSync(folder+'learning-summary.md','utf8')).toContain('مختبر حدود الدفعة');
      expect(readFileSync(folder+'rubric-evidence-'+slug+'.md','utf8')).toContain('لم يُفحص بعد');
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس هذا الملف'}).press('Enter');
      await expect(entry).toBeFocused();
      await lab.getByRole('link',{name:'راجع معنى التعارض وإعادة نفس الصف'}).press('Enter');
      await expect(reader.locator('#services-seed-conflict-proof')).toBeFocused();
      expect(await reader.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }
    expect(network).toEqual([]);
  }finally{await context.close();}
});
