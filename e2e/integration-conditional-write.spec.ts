import { expect,test } from '@playwright/test';
import { spawnSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';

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
    "Explicit reapply: 200 r3; both fields kept",
    "GET=5; PATCH=4; applied writes=2; no automatic retry",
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
      const summary=lab.locator('summary');
      expect((await summary.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await summary.press('Enter');
      await expect(lab.getByRole('listitem')).toHaveCount(4);
      await expect(lab.locator('details')).toContainText('مسودة B ما زالت Tuesday');
      await expect(lab.locator('details')).toContainText('محاولات PATCH الأربع نتج عنها تعديلان فقط');
      await expect(lab.locator('details')).toContainText('يجب فحص الشرط من جديد');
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
