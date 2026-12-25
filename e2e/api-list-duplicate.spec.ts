import { expect,test } from '@playwright/test';
import { spawnSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';

const route='/learn/backend-architecture-api-contracts';
const id='api-list-duplicate-proof';
const title='مختبر: قائمة JSON سليمة، بس المعرّف موجود مرتين';
function run(source:string){
  const result=spawnSync('python3',['-I','-c',source],{
    env:{NODE_ENV:'test',PATH:process.env.PATH!},encoding:'utf8',timeout:30000,
  });
  expect(result.status,result.stderr).toBe(0);
  expect(result.stderr).toBe('');
  expect(result.stdout.trim().split('\n')).toEqual([
    "collapsed: {'BH-01': 3}",
    "unique PREVIEW [('BH-02', 1), ('BH-01', 2)]",
    "repeat-different DUPLICATE_ID None",
    "repeat-same DUPLICATE_ID None",
    "empty EXPECTED_NONEMPTY_LIST None",
    "object EXPECTED_NONEMPTY_LIST None",
    "extra-field INVALID_LINE None",
    "boolean INVALID_VALUE None",
    "zero INVALID_VALUE None",
    "unknown-id INVALID_VALUE None",
  ]);
}

for(const javaScriptEnabled of [true,false]){
  test('duplicate item list validation at 320px scripts '+javaScriptEnabled,async({browser,baseURL})=>{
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
      await expect(lab.getByRole('listitem')).toHaveCount(5);
      await expect(lab.locator('details')).toContainText('DUPLICATE_ID');
      await expect(lab.locator('details')).toContainText('INVALID_VALUE');
      await expect(lab.locator('details')).toContainText('لم نكتب أي سجل أصلًا');
      await expect(lab).toContainText('لا يثبت HTTP أو التحقق من الهوية أو المخزون أو حفظ معاملة');
      if(javaScriptEnabled){
        await context.grantPermissions(['clipboard-read','clipboard-write']);
        await lab.getByRole('button',{name:'نسخ مختبر تكرار معرّف القائمة'}).press('Enter');
        await expect.poll(()=>page.evaluate(()=>navigator.clipboard.readText())).toBe(source);
      }
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس الدرس'}).press('Enter');
      await expect(page.locator('#reader-example-index-link-'+id)).toBeFocused();
      await lab.getByRole('link',{name:'راجع الفرق عن تكرار مفاتيح JSON'}).press('Enter');
      await expect(page.locator('#api-request-contract-proof')).toBeFocused();
    }finally{await context.close();}
  });
}

test('both actual extracted ZIPs preserve the duplicate list contract example',async({page,browser},testInfo)=>{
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
      await reader.goto(pathToFileURL(root+'/course/topics/backend-architecture-api-contracts/lesson.html').href);
      const entry=reader.locator('#archive-example-link-'+id);
      await entry.press('Enter');
      const lab=reader.getByRole('region',{name:title,exact:true});
      await expect(lab.getByRole('heading')).toBeFocused();
      run((await lab.locator('pre code').textContent())!);
      await lab.locator(':scope > details > summary').press('Enter');
      await expect(lab).toContainText('DUPLICATE_ID');
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس هذا الملف',exact:true}).press('Enter');
      await expect(entry).toBeFocused();
      expect(await reader.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }
  }finally{await context.close();}
});
