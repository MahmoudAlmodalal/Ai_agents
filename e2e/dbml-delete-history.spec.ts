import { expect,test } from '@playwright/test';
import { spawnSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';

const route='/learn/dbml-dbdiagram-io';
const id='dbml-delete-history-proof';
const title='مختبر DBML: شو بصير بسجل الإجراءات عند حذف الطلب؟';
function run(source:string){
  const result=spawnSync('python3',['-I','-c',source],{
    env:{NODE_ENV:'test',PATH:process.env.PATH!},encoding:'utf8',timeout:30000,
  });
  expect(result.status,result.stderr).toBe(0);
  expect(result.stderr).toBe('');
  expect(result.stdout.trim().split('\n')).toEqual([
    "CASCADE NOT NULL OK",
    "requests: [(2,)] logs: [(30, 2)]",
    "RESTRICT NOT NULL REJECT",
    "requests: [(1,), (2,)] logs: [(10, 1), (11, 1), (30, 2)]",
    "direct log edit: EDITED",
    "SET NULL nullable OK",
    "requests: [(2,)] logs: [(10, None), (11, None), (30, 2)]",
    "SET NULL NOT NULL REJECT",
    "requests: [(1,), (2,)] logs: [(10, 1), (11, 1), (30, 2)]",
    "PostgreSQL / application / retention policy: NOT RUN",
  ]);
}

for(const javaScriptEnabled of [true,false]){
  test('DBML deletion policy and audit history at 320px scripts '+javaScriptEnabled,async({browser,baseURL})=>{
    const context=await browser.newContext({baseURL,javaScriptEnabled,viewport:{width:320,height:800}});
    try{
      const page=await context.newPage();
      await page.goto(route+'#'+id);
      const lab=page.getByRole('region',{name:title,exact:true});
      await expect(lab.getByRole('heading')).toBeFocused();
      const source=(await lab.locator('pre code').textContent())!;
      run(source);
      const summary=lab.locator('summary');
      expect((await summary.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await summary.press('Enter');
      await expect(lab.getByRole('listitem')).toHaveCount(4);
      await expect(lab.locator('details')).toContainText('SET NULL + NOT NULL');
      await expect(lab.locator('details')).toContainText('تعديل نص إجراء السجل 10 مباشرةً ينجح');
      await expect(lab.locator('details')).toContainText('بقاء الصفوف لا يعني بقاء رابطها بالطلب المحذوف');
      await expect(lab).toContainText('سلوك PostgreSQL ومسارات التطبيق وصلاحيات التدقيق وسياسة الاحتفاظ لم تُختبر هنا');
      if(javaScriptEnabled){
        await context.grantPermissions(['clipboard-read','clipboard-write']);
        await lab.getByRole('button',{name:'نسخ مختبر سياسة الحذف'}).press('Enter');
        await expect.poll(()=>page.evaluate(()=>navigator.clipboard.readText())).toBe(source);
      }
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس الدرس'}).press('Enter');
      await expect(page.locator('#reader-example-index-link-'+id)).toBeFocused();
      await lab.getByRole('link',{name:'مراجعة المفتاح في SQL المصدّر'}).press('Enter');
      await expect(page.locator('#dbml-relationship-local-lab')).toBeFocused();
    }finally{await context.close();}
  });
}

test('both actual extracted ZIPs preserve the DBML deletion policy example',async({page,browser},testInfo)=>{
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
      await reader.goto(pathToFileURL(root+'/course/topics/dbml-dbdiagram-io/lesson.html').href);
      const entry=reader.locator('#archive-example-link-'+id);
      await entry.press('Enter');
      const lab=reader.getByRole('region',{name:title,exact:true});
      await expect(lab.getByRole('heading')).toBeFocused();
      run((await lab.locator('pre code').textContent())!);
      await lab.locator(':scope > details > summary').press('Enter');
      await expect(lab).toContainText('SET NULL + NOT NULL');
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس هذا الملف',exact:true}).press('Enter');
      await expect(entry).toBeFocused();
      expect(await reader.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }
  }finally{await context.close();}
});
