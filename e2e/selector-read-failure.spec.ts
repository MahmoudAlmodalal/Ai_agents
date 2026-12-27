import { expect,test } from '@playwright/test';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { getTopicLearningContent } from '../src/lib/learningContent';

const slug='services-selectors', route='/learn/'+slug;
const id='services-read-failure-proof';
const title='مختبر Selector: القائمة فارغة فعلًا أم القراءة فشلت؟';
const run=(source:string)=>spawnSync('python3',['-I','-B','-c',source],{
  env:{NODE_ENV:'test',PATH:process.env.PATH!},encoding:'utf8',timeout:5000,
});
function verify(source:string){
  const actual=run(source);
  expect(actual.status,actual.stderr).toBe(0);
  expect(actual.stderr).toBe('');
  expect(actual.stdout.trim().split('\n')).toEqual([
    "populated: unsafe=('OK', [(1, 'Camera'), (2, 'Mic')], None); honest=('OK', [(1, 'Camera'), (2, 'Mic')], None)",
    "empty: unsafe=('OK', [], None); honest=('OK', [], None)",
    "missing table: unsafe=('OK', [], None); honest=('READ_ERROR', None, 'OperationalError')",
    "closed connection: unsafe=('OK', [], None); honest=('READ_ERROR', None, 'ProgrammingError')",
    "mapper fault: unsafe=('OK', [], None); honest=('MAPPING_ERROR', None, 'ValueError')",
    'Original rows unchanged; HTTP, authorization and project DB NOT RUN',
  ]);
  for(const [before,after,diagnostic] of [
    ['raise SelectorReadError("Loan list read failed") from cause','return []',"('honest', 'missing table'"],
    ['raise SelectorReadError("Loan list read failed") from cause','raise SelectorReadError("Loan list read failed") from None',"('honest', 'missing table'"],
    ['except sqlite3.Error as cause:', 'except sqlite3.OperationalError as cause:', 'ProgrammingError'],
    ['    # Mapping is outside the database-error boundary.\n    return transform(rows)','    try:\n        return transform(rows)\n    except ValueError:\n        return []',"('honest', 'mapper fault'"],
  ]){
    const mutation=source.replace(before,after);
    expect(mutation).not.toBe(source);
    const failed=run(mutation);
    expect(failed.status).not.toBe(0);
    expect(failed.stderr).toContain(diagnostic);
  }
}

for(const javaScriptEnabled of [true,false]){
  test('actual selector separates empty results and read/mapping failures scripts '+javaScriptEnabled, async({browser,baseURL})=>{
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
      await expect(lab.locator('details')).toContainText('لا نملك قائمة مؤكدة');
      await expect(lab.locator('details')).toContainText('بدل اختفاء السجلات');
      await expect(lab).toContainText('بلا HTTP أو صلاحيات أو قاعدة مشروع فعلية');
      if(javaScriptEnabled){
        await context.grantPermissions(['clipboard-read','clipboard-write']);
        await lab.getByRole('button',{name:'نسخ مختبر فشل قراءة Selector'}).press('Enter');
        await expect.poll(()=>page.evaluate(()=>navigator.clipboard.readText())).toBe(source);
      }
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس الدرس'}).press('Enter');
      await expect(page.locator('#reader-example-index-link-'+id)).toBeFocused();
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
      await lab.getByRole('link',{name:'راجع الفرق بين الفراغ وفشل الواجهة'}).press('Enter');
      await expect(page).toHaveURL('/learn/frontend-incremental-implementation#frontend-empty-vs-failure');
      await expect(page.locator('#frontend-empty-vs-failure')).toBeFocused();
    }finally{await context.close();}
  });
}

test('genuine saved Python lesson keeps selector failure sample and authoritative version offline',async({page,context})=>{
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
  expect(await lab.locator('pre code').textContent()).toBe(source);
  await lab.locator('summary').press('Enter');
  await expect(lab.locator('details')).toContainText('بدل اختفاء السجلات');
  await expect(fresh.locator('.learning-activities')).toHaveAttribute('data-offline-content-version',String(getTopicLearningContent(slug)!.contentVersion));
  expect(await fresh.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
});

test('both extracted archives preserve selector failure source, example and blank rubric',async({page,browser},testInfo)=>{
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
      await expect(lab).toContainText('بدل اختفاء السجلات');
      expect(readFileSync(folder+'learning-summary.md','utf8')).toContain('صفر صف بعد قراءة ناجحة يختلف عن فشل القراءة');
      expect(readFileSync(folder+'rubric-evidence-'+slug+'.md','utf8')).toContain('لم يُفحص بعد');
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس هذا الملف'}).press('Enter');
      await expect(entry).toBeFocused();
      expect(await reader.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
      await lab.getByRole('link',{name:'راجع الفرق بين الفراغ وفشل الواجهة'}).press('Enter');
      await expect(reader).toHaveURL(pathToFileURL(root+'/course/topics/frontend-incremental-implementation/lesson.html').href+'#frontend-empty-vs-failure');
      await expect(reader.locator('#frontend-empty-vs-failure')).toBeFocused();
    }
    expect(network).toEqual([]);
  }finally{await context.close();}
});
