import { expect,test } from '@playwright/test';
import { spawnSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';

const route='/learn/relational-erd-design';
const id='erd-one-to-one-proof';
const title='مختبر ERD: المفتاح الأجنبي موجود، بس هل العلاقة واحد لواحد؟';
function run(source:string){
  const result=spawnSync('python3',['-I','-c',source],{
    env:{NODE_ENV:'test',PATH:process.env.PATH!},encoding:'utf8',timeout:30000,
  });
  expect(result.status,result.stderr).toBe(0);
  expect(result.stderr).toBe('');
  expect(result.stdout.trim().split('\n')).toEqual([
    "FK + NOT NULL: OK / OK / REJECT / REJECT / REJECT",
    "rows: [(10, 1), (11, 1)]",
    "requests without receipt: [(2,)]",
    "FK + UNIQUE: OK / REJECT / OK / OK / REJECT",
    "rows: [(10, 1), (12, None), (13, None)]",
    "requests without receipt: [(2,)]",
    "FK + UNIQUE + NOT NULL: OK / REJECT / REJECT / REJECT / REJECT",
    "rows: [(10, 1)]",
    "requests without receipt: [(2,)]",
  ]);
}

for(const javaScriptEnabled of [true,false]){
  test('ERD one-to-one cardinality constraints at 320px scripts '+javaScriptEnabled,async({browser,baseURL})=>{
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
      await expect(lab.getByRole('listitem')).toHaveCount(3);
      await expect(lab.locator('details')).toContainText('FK + UNIQUE + NOT NULL');
      await expect(lab.locator('details')).toContainText('الطلب 2 يبقى بلا إيصال');
      await expect(lab.locator('details')).toContainText('لا يفرض الحد الأدنى من جهة الطلب');
      await expect(lab).toContainText('لا يثبت مخطط PostgreSQL أو التزامن أو سياسة حذف الإيصال');
      if(javaScriptEnabled){
        await context.grantPermissions(['clipboard-read','clipboard-write']);
        await lab.getByRole('button',{name:'نسخ مختبر تعددية الإيصال'}).press('Enter');
        await expect.poll(()=>page.evaluate(()=>navigator.clipboard.readText())).toBe(source);
      }
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس الدرس'}).press('Enter');
      await expect(page.locator('#reader-example-index-link-'+id)).toBeFocused();
      await lab.getByRole('link',{name:'راجع مختبر تفعيل المفتاح الأجنبي'}).press('Enter');
      await expect(page.locator('#erd-foreign-key-local-lab')).toBeFocused();
    }finally{await context.close();}
  });
}

test('both actual extracted ZIPs preserve the ERD cardinality example',async({page,browser},testInfo)=>{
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
      await reader.goto(pathToFileURL(root+'/course/topics/relational-erd-design/lesson.html').href);
      const entry=reader.locator('#archive-example-link-'+id);
      await entry.press('Enter');
      const lab=reader.getByRole('region',{name:title,exact:true});
      await expect(lab.getByRole('heading')).toBeFocused();
      run((await lab.locator('pre code').textContent())!);
      await lab.locator(':scope > details > summary').press('Enter');
      await expect(lab).toContainText('FK + UNIQUE + NOT NULL');
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس هذا الملف',exact:true}).press('Enter');
      await expect(entry).toBeFocused();
      expect(await reader.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }
  }finally{await context.close();}
});
