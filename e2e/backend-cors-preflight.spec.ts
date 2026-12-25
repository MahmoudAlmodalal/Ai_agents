import { expect,test } from '@playwright/test';
import { spawnSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';

const route='/learn/backend-database-deployment';
const id='backend-cors-preflight-proof';
const title='مختبر CORS: فحص OPTIONS نجح، هل الطالب مسموح له بالقراءة؟';
function run(source:string){
  const parse=spawnSync('python3',['-I','-c','import ast,sys; ast.parse(sys.stdin.read())'],{
    input:source,env:{NODE_ENV:'test',PATH:process.env.PATH!},encoding:'utf8',timeout:5000,
  });
  expect(parse.status,parse.stderr).toBe(0);
  if(process.env.AI_FASTAPI_TEST !== '1') return;
  const result=spawnSync('python3',['-I','-c',source],{
    env:{NODE_ENV:'test',PATH:process.env.PATH!},encoding:'utf8',timeout:30000,
  });
  expect(result.status,result.stderr).toBe(0);
  // Current exercise runtime may emit an upstream TestClient dependency deprecation warning.
  // Keep it visible, not hidden or mistaken for a failed assertion.
  if(result.stderr) {
    expect(result.stderr).toContain('StarletteDeprecationWarning');
    console.warn(result.stderr);
  }
  expect(result.stdout.trim().split('\n')).toEqual([
    "allowed preflight 200 https://ui.example.invalid",
    "other preflight 400 NO-ACAO",
    "unlisted header 400 https://ui.example.invalid",
    "handler calls after preflight: 0",
    "allowed without actor 401 https://ui.example.invalid",
    "allowed with fixture 200 https://ui.example.invalid",
    "other without actor 401 NO-ACAO",
    "without origin or actor 401 NO-ACAO",
    "handler calls after reads: 4",
  ]);
}

for(const javaScriptEnabled of [true,false]){
  test('CORS preflight and authorization distinction at 320px scripts '+javaScriptEnabled,async({browser,baseURL})=>{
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
      await expect(lab.locator('details')).toContainText('401');
      await expect(lab.locator('details')).toContainText('Access-Control-Allow-Origin');
      await expect(lab.locator('details')).toContainText('TestClient لا يطبق سياسة CORS مثل المتصفح');
      await expect(lab).toContainText('لا يثبت CSRF أو جلسات cookies أو TLS أو نشرًا أو أي اتصال بقاعدة');
      if(javaScriptEnabled){
        await context.grantPermissions(['clipboard-read','clipboard-write']);
        await lab.getByRole('button',{name:'نسخ مختبر CORS والمصادقة'}).press('Enter');
        await expect.poll(()=>page.evaluate(()=>navigator.clipboard.readText())).toBe(source);
      }
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس الدرس'}).press('Enter');
      await expect(page.locator('#reader-example-index-link-'+id)).toBeFocused();
      await lab.getByRole('link',{name:'راجع كمان هوية بيئة API'}).press('Enter');
      await expect(page.locator('#expected-api-environment-title')).toBeFocused();
    }finally{await context.close();}
  });
}

test('both actual extracted ZIPs preserve the CORS preflight example',async({page,browser},testInfo)=>{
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
      await reader.goto(pathToFileURL(root+'/course/topics/backend-database-deployment/lesson.html').href);
      const entry=reader.locator('#archive-example-link-'+id);
      await entry.press('Enter');
      const lab=reader.getByRole('region',{name:title,exact:true});
      await expect(lab.getByRole('heading')).toBeFocused();
      run((await lab.locator('pre code').textContent())!);
      await lab.locator(':scope > details > summary').press('Enter');
      await expect(lab).toContainText('401');
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس هذا الملف',exact:true}).press('Enter');
      await expect(entry).toBeFocused();
      expect(await reader.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }
  }finally{await context.close();}
});
