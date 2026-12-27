import { expect,test } from '@playwright/test';
import { spawnSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';

const route='/learn/auth-permissions';
const id='auth-response-fields-proof';
const title='مختبر: مسموح أقرأ طلبي، هل لازم يرجع الخادم كل حقوله؟';
function run(source:string){
  const result=spawnSync('python3',['-I','-c',source],{
    env:{NODE_ENV:'test',PATH:process.env.PATH!},encoding:'utf8',timeout:30000,
  });
  expect(result.status,result.stderr).toBe(0);
  expect(result.stderr).toBe('');
  expect(result.stdout.trim().split('\n')).toEqual([
    "Whole record: 200, extra top-level and nested fields exposed",
    "Allowlist: student 200; staff 200 with review_state only",
    "New fields: both response shapes unchanged",
    "Denied: other student, other department and missing 404; anonymous 401",
  ]);
}

for(const javaScriptEnabled of [true,false]){
  test('response field authorization at 320px scripts '+javaScriptEnabled,async({browser,baseURL})=>{
    const context=await browser.newContext({baseURL,javaScriptEnabled,viewport:{width:320,height:800}});
    try{
      const page=await context.newPage();
      await page.goto(route+'#'+id);
      const lab=page.getByRole('region',{name:title,exact:true});
      await expect(lab.getByRole('heading')).toBeFocused();
      const source=(await lab.locator('pre code').textContent())!;
      run(source);
      const mutation=source.replace('if mode == "whole-record":','if mode in ("whole-record", "allowlist"):');
      expect(mutation).not.toBe(source);
      const failed=spawnSync('python3',['-I','-c',mutation],{
        env:{NODE_ENV:'test',PATH:process.env.PATH!},encoding:'utf8',timeout:15000,
      });
      expect(failed.status).not.toBe(0);
      expect(failed.stderr).toContain('AssertionError');
      const summary=lab.locator('summary');
      expect((await summary.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await summary.press('Enter');
      await expect(lab.getByRole('listitem')).toHaveCount(4);
      await expect(lab.locator('details')).toContainText('equipment.internal_tag');
      await expect(lab.locator('details')).toContainText('future_internal_flag');
      await expect(lab.locator('details')).toContainText('لا يثبت تماثل الجسم');
      await expect(lab).toContainText('لا يثبت تطبيق serializer أو JWT أو حماية HTTP');
      if(javaScriptEnabled){
        await context.grantPermissions(['clipboard-read','clipboard-write']);
        await lab.getByRole('button',{name:'نسخ مختبر صلاحيات حقول الاستجابة'}).press('Enter');
        await expect.poll(()=>page.evaluate(()=>navigator.clipboard.readText())).toBe(source);
      }
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس الدرس'}).press('Enter');
      await expect(page.locator('#reader-example-index-link-'+id)).toBeFocused();
      await lab.getByRole('link',{name:'راجع نطاق السجلات والعدد الكلي'}).press('Enter');
      await expect(page.locator('#auth-scoped-pages-proof')).toBeFocused();
    }finally{await context.close();}
  });
}

test('both actual extracted ZIPs preserve the response field authorization example',async({page,browser},testInfo)=>{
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
      await reader.goto(pathToFileURL(root+'/course/topics/auth-permissions/lesson.html').href);
      const entry=reader.locator('#archive-example-link-'+id);
      await entry.press('Enter');
      const lab=reader.getByRole('region',{name:title,exact:true});
      await expect(lab.getByRole('heading')).toBeFocused();
      run((await lab.locator('pre code').textContent())!);
      await lab.locator(':scope > details > summary').press('Enter');
      await expect(lab).toContainText('equipment.internal_tag');
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس هذا الملف',exact:true}).press('Enter');
      await expect(entry).toBeFocused();
      expect(await reader.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }
  }finally{await context.close();}
});
