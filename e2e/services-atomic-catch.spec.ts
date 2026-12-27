import { expect,test } from '@playwright/test';
import { spawnSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';

const route='/learn/services-selectors';
const id='services-atomic-catch-proof';
const title='مختبر Django: وين نمسك الخطأ بالنسبة للمعاملة؟';
function run(source:string){
  const parse=spawnSync('python3',['-I','-c','import ast,sys; ast.parse(sys.stdin.read())'],{
    input:source, env:{NODE_ENV:'test',PATH:process.env.PATH!},encoding:'utf8',timeout:5000,
  });
  expect(parse.status,parse.stderr).toBe(0);
  const djangoPath=process.env.AI_DJANGO_TEST_PATH;
  if(!djangoPath)return;
  const result=spawnSync('python3',['-s','-c',source],{
    env:{NODE_ENV:'test',PATH:process.env.PATH!,PYTHONPATH:djangoPath},encoding:'utf8',timeout:30000,
  });
  expect(result.status,result.stderr).toBe(0);
  expect(result.stderr).toBe('');
  expect(result.stdout.trim().split('\n')).toEqual([
    "python-inside: caught inside rollback=False read=allowed",
    "after: ['old', 'first']",
    "python-outside: caught outside",
    "after: ['old']",
    "constraint-inside: caught inside rollback=True read=blocked",
    "after: ['old']",
    "constraint-outside: caught outside",
    "after: ['old']",
    "PostgreSQL / HTTP / production service: NOT RUN",
  ]);
}

for(const javaScriptEnabled of [true,false]){
  test('Django atomic catch boundary at 320px scripts '+javaScriptEnabled,async({browser,baseURL})=>{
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
      await expect(lab.locator('details')).toContainText('python-inside');
      await expect(lab.locator('details')).toContainText('الخروج العادي يثبت الصف first رغم فشل الخطوة الثانية');
      await expect(lab.locator('details')).toContainText('محاولة القراءة قبل التراجع تُرفض بـ TransactionManagementError');
      await expect(lab).toContainText('لا تثبت PostgreSQL أو تنافس العمليات أو عقد HTTP');
      if(javaScriptEnabled){
        await context.grantPermissions(['clipboard-read','clipboard-write']);
        await lab.getByRole('button',{name:'نسخ مختبر حدود المعاملة'}).press('Enter');
        await expect.poll(()=>page.evaluate(()=>navigator.clipboard.readText())).toBe(source);
      }
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس الدرس'}).press('Enter');
      await expect(page.locator('#reader-example-index-link-'+id)).toBeFocused();
      await lab.getByRole('link',{name:'مختبر نقطة الحفظ واستدعاء on_commit'}).press('Enter');
      await expect(page.locator('#services-on-commit-proof')).toBeFocused();
    }finally{await context.close();}
  });
}

test('both actual extracted ZIPs preserve the Django catch boundary',async({page,browser},testInfo)=>{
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
      await reader.goto(pathToFileURL(root+'/course/topics/services-selectors/lesson.html').href);
      const entry=reader.locator('#archive-example-link-'+id);
      await entry.press('Enter');
      const lab=reader.getByRole('region',{name:title,exact:true});
      await expect(lab.getByRole('heading')).toBeFocused();
      run((await lab.locator('pre code').textContent())!);
      await lab.locator(':scope > details > summary').press('Enter');
      await expect(lab).toContainText('python-inside');
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس هذا الملف',exact:true}).press('Enter');
      await expect(entry).toBeFocused();
      expect(await reader.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }
  }finally{await context.close();}
});
