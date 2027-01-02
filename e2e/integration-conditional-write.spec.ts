import { expect,test } from '@playwright/test';
import { spawnSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import { getTopicLearningContent } from '../src/lib/learningContent';
import { observeWorkerReadiness } from './support/worker-readiness';

const route='/learn/frontend-backend-integration';
const id='integration-conditional-write-proof';
const title='مختبر HTTP: نسختي قديمة، كيف أحمي تعديل زميلي؟';
function run(source:string){
  const result=spawnSync(process.execPath,['--input-type=module'],{
    input:source,
    env:{NODE_ENV:'test',PATH:process.env.PATH!},encoding:'utf8',timeout:30000,
  });
  expect(result.status,result.stderr).toBe(0);
  expect(result.stderr).toBe('');
  expect(result.stdout.trim().split('\n')).toEqual([
    "A: 200 r2; B: 412; read: title kept, due Monday",
    "Missing If-Match: 428; read still r2",
    "C: 200 r3; B reviewed r2: 412; newer title kept, due Monday",
    "New explicit reapply: 200 r4; newer title and due Tuesday kept",
    "GET=7; PATCH=6; applied writes=3; no automatic retry",
  ]);
}

for(const javaScriptEnabled of [true,false]){
  test('HTTP conditional write and stale version at 320px scripts '+javaScriptEnabled,async({browser,baseURL})=>{
    const context=await browser.newContext({baseURL,javaScriptEnabled,viewport:{width:320,height:800}});
    try{
      const page=await context.newPage();
      await page.goto(route+'#'+id);
      const lab=page.getByRole('region',{name:title,exact:true});
      await expect(lab.getByRole('heading')).toBeFocused();
      const source=(await lab.locator('pre code').textContent())!;
      run(source);
      const mutation=source.replace('if (expected !== tag())','if (false)');
      expect(mutation).not.toBe(source);
      const failed=spawnSync(process.execPath,['--input-type=module'],{
        input:mutation,env:{NODE_ENV:'test',PATH:process.env.PATH!},encoding:'utf8',timeout:30000,
      });
      expect(failed.status).not.toBe(0);
      expect(failed.stderr).toContain('AssertionError');
      expect(failed.stderr).toContain('412');
      for(const [before,after,diagnostic] of [
        ['if (expected !== tag())','if (expected !== tag() && revision !== 3)','412'],
        ['const reReviewed = await read();','const reReviewed = reviewed;','r3'],
        ['patch(draftB, reReviewed.tag)','patch(draftB, reviewed.tag)','412'],
      ]){
        const changed=source.replace(before,after);
        expect(changed).not.toBe(source);
        const rejected=spawnSync(process.execPath,['--input-type=module'],{
          input:changed,env:{NODE_ENV:'test',PATH:process.env.PATH!},encoding:'utf8',timeout:30000,
        });
        expect(rejected.status).not.toBe(0);
        expect(rejected.stderr).toContain('AssertionError');
        expect(rejected.stderr).toContain(diagnostic);
      }

      const summary=lab.locator('summary');
      expect((await summary.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await summary.press('Enter');
      await expect(lab.getByRole('listitem')).toHaveCount(5);
      await expect(lab.locator('details')).toContainText('مسودة B ما زالت Tuesday');
      await expect(lab.locator('details')).toContainText('محاولات PATCH الست نتج عنها ثلاثة تعديلات فقط');
      await expect(lab.locator('details')).toContainText('يجب فحص الشرط من جديد');
      await expect(lab.locator('details')).toContainText('موافقة B على r2 ليست موافقة على r3');
      await expect(lab).toContainText('لا تثبت ذرية معاملة أو تزامن عمليات متعددة');
      if(javaScriptEnabled){
        await context.grantPermissions(['clipboard-read','clipboard-write']);
        await lab.getByRole('button',{name:'نسخ مختبر شرط نسخة السجل'}).press('Enter');
        await expect.poll(()=>page.evaluate(()=>navigator.clipboard.readText())).toBe(source);
      }
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس الدرس'}).press('Enter');
      await expect(page.locator('#reader-example-index-link-'+id)).toBeFocused();
      await lab.getByRole('link',{name:'ارجع لفحص بقاء الحقل الأول'}).press('Enter');
      await expect(page.locator('#integration-field-update-check')).toBeFocused();
    }finally{await context.close();}
  });
}

test('a genuinely saved integration lesson preserves the second conflict and exact source',async({page,context,baseURL})=>{
  await page.setViewportSize({width:320,height:800});
  const worker=observeWorkerReadiness(page,new URL(baseURL!).origin);
  await page.goto(route+'#'+id);
  const source=(await page.getByRole('region',{name:title,exact:true}).locator('pre code').textContent())!;
  await worker.wait();
  await page.getByRole('button',{name:'حفظ للمطالعة بدون إنترنت',exact:true}).click();
  const saved=page.getByRole('button',{name:'إزالة النسخة المحفوظة بدون إنترنت',exact:true});
  const error=page.locator('[aria-label="أدوات قراءة الموضوع"]').getByRole('alert');
  await expect(saved.or(error)).toBeVisible({timeout:90000});
  if(await error.isVisible())throw Error(await error.innerText());
  const fresh=await context.newPage();
  await fresh.setViewportSize({width:320,height:800});
  const cdp=await context.newCDPSession(fresh);
  await cdp.send('Network.enable');await cdp.send('Network.setCacheDisabled',{cacheDisabled:true});
  await page.close();await context.setOffline(true);
  expect((await fresh.goto(route+'#'+id))?.fromServiceWorker()).toBe(true);
  const lab=fresh.getByRole('region',{name:title,exact:true});
  await expect(lab.getByRole('heading',{name:title,exact:true})).toBeFocused();
  const code=(await lab.locator('pre code').textContent())!;
  expect(code).toBe(source);
  run(code);
  await lab.locator('summary').press('Enter');
  await expect(lab.locator('details')).toContainText('موافقة B على r2 ليست موافقة على r3');
  await expect(fresh.locator('.learning-activities')).toHaveAttribute('data-offline-content-version',String(getTopicLearningContent('frontend-backend-integration')!.contentVersion));
  expect(await fresh.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
});

test('both actual extracted ZIPs preserve the HTTP conditional write example',async({page,browser},testInfo)=>{
  await page.goto('/dashboard');
  await expect(page.getByTestId('archive-readiness')).toContainText('الحزمتان جاهزتان للتجهيز',{timeout:30000});
  const context=await browser.newContext({offline:true,javaScriptEnabled:false,viewport:{width:320,height:800}});
  try{
    const reader=await context.newPage();
    for(const [label,kind] of [['تنزيل مواد المسار فقط','materials'],['تنزيل الحزمة مع سجلاتي','personal']] as const){
      const [file]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:label,exact:true}).press('Enter')]);
      const root=testInfo.outputPath(kind);
      const unzip=spawnSync('python3',['-m','zipfile','-e',await file.path(),root],{encoding:'utf8'});
      expect(unzip.status,unzip.stderr).toBe(0);
      await reader.goto(pathToFileURL(root+'/course/topics/frontend-backend-integration/lesson.html').href);
      const entry=reader.locator('#archive-example-link-'+id);
      await entry.press('Enter');
      const lab=reader.getByRole('region',{name:title,exact:true});
      await expect(lab.getByRole('heading')).toBeFocused();
      run((await lab.locator('pre code').textContent())!);
      await lab.locator(':scope > details > summary').press('Enter');
      await expect(lab).toContainText('مسودة B ما زالت Tuesday');
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس هذا الملف',exact:true}).press('Enter');
      await expect(entry).toBeFocused();
      expect(await reader.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }
  }finally{await context.close();}
});
