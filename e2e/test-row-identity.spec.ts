import { expect,test } from '@playwright/test';
import { spawnSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';

const route='/learn/full-stack-journey-testing';
const id='test-row-identity-proof';
const title='مختبر Playwright: ضغطت Archive وظهرت رسالة النجاح، بس أي سجل تغيّر؟';
function run(source:string){
  const result=spawnSync(process.execPath,['--input-type=module'],{
    input:source,
    env:{NODE_ENV:'test',PATH:process.env.PATH!,...(process.env.AI_CHROMIUM?{CHROMIUM_EXECUTABLE:process.env.AI_CHROMIUM}:{})},encoding:'utf8',timeout:30000,
  });
  expect(result.status,result.stderr).toBe(0);
  expect(result.stderr).toBe('');
  expect(result.stdout.trim().split('\n')).toEqual([
    "Weak toast check: passes both orders; wrong row in A,B",
    "Scoped ID plus both rows: passes both orders",
    "Broken handler: A,B detected; B,A hides defect",
    "Local DOM fixture only; backend and database NOT RUN",
  ]);
}

for(const javaScriptEnabled of [true,false]){
  test('actual browser row identity and assertions at 320px scripts '+javaScriptEnabled,async({browser,baseURL})=>{
    const context=await browser.newContext({baseURL,javaScriptEnabled,viewport:{width:320,height:800}});
    try{
      const page=await context.newPage();
      await page.goto(route+'#'+id);
      const lab=page.getByRole('region',{name:title,exact:true});
      await expect(lab.getByRole('heading')).toBeFocused();
      const source=(await lab.locator('pre code').textContent())!;
      run(source);
      const mutation=source.replace('const row = rowFor(target);','const row = rowFor("R-A");');
      expect(mutation).not.toBe(source);
      const failed=spawnSync(process.execPath,['--input-type=module'],{
        input:mutation,env:{NODE_ENV:'test',PATH:process.env.PATH!,...(process.env.AI_CHROMIUM?{CHROMIUM_EXECUTABLE:process.env.AI_CHROMIUM}:{})},encoding:'utf8',timeout:30000,
      });
      expect(failed.status).not.toBe(0);
      expect(failed.stderr).toContain('AssertionError');
      const summary=lab.locator('summary');
      expect((await summary.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await summary.press('Enter');
      await expect(lab.getByRole('listitem')).toHaveCount(3);
      await expect(lab.locator('details')).toContainText('تغيّر A وبقي B active');
      await expect(lab.locator('details')).toContainText('معالج الأرشفة المعطوب يعدّل الصف الأول');
      await expect(lab.locator('details')).toContainText('الترتيب جزء من الشرط');
      await expect(lab).toContainText('لا تثبت HTTP أو ORM أو قاعدة بيانات أو حفظًا دائمًا أو صلاحيات');
      if(javaScriptEnabled){
        await context.grantPermissions(['clipboard-read','clipboard-write']);
        await lab.getByRole('button',{name:'نسخ مختبر هوية صف الاختبار'}).press('Enter');
        await expect.poll(()=>page.evaluate(()=>navigator.clipboard.readText())).toBe(source);
      }
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس الدرس'}).press('Enter');
      await expect(page.locator('#reader-example-index-link-'+id)).toBeFocused();
      await lab.getByRole('link',{name:'راجع قوة تأكيد النتيجة'}).press('Enter');
      await expect(page.locator('#test-assertion-strength-proof')).toBeFocused();
    }finally{await context.close();}
  });
}

test('both actual extracted ZIPs preserve the browser row identity example',async({page,browser},testInfo)=>{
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
      await reader.goto(pathToFileURL(root+'/course/topics/full-stack-journey-testing/lesson.html').href);
      const entry=reader.locator('#archive-example-link-'+id);
      await entry.press('Enter');
      const lab=reader.getByRole('region',{name:title,exact:true});
      await expect(lab.getByRole('heading')).toBeFocused();
      run((await lab.locator('pre code').textContent())!);
      await lab.locator(':scope > details > summary').press('Enter');
      await expect(lab).toContainText('تغيّر A وبقي B active');
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس هذا الملف',exact:true}).press('Enter');
      await expect(entry).toBeFocused();
      expect(await reader.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }
  }finally{await context.close();}
});
