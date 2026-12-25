import { expect,test } from '@playwright/test';
import { spawnSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import { mkdtempSync,writeFileSync,rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const route='/learn/docker-container-workflow';
const id='docker-compose-network-proof';
const title='مختبر Compose: أي عنوان تستخدمه خدمة API للوصول للقاعدة؟';
function run(source:string){
  const cli=process.env.AI_COMPOSE_TEST_BIN;
  const parse=spawnSync('python3',['-I','-c','import ast,sys; ast.parse(sys.stdin.read())'],{
    input:source,env:{NODE_ENV:'test',PATH:process.env.PATH!},encoding:'utf8',timeout:5000,
  });
  expect(parse.status,parse.stderr).toBe(0);
  if(!cli)return;
  const root=mkdtempSync(join(tmpdir(),'course-compose-network-'));
  try{
    const input=join(root,'compose_network_lab.py');
    writeFileSync(input,source,'utf8');
    const options={cwd:root,env:{NODE_ENV:'test' as const,PATH:process.env.PATH!,HOME:root,DOCKER_CONFIG:root,DB_TARGET:'not-the-fixture'},encoding:'utf8' as const,timeout:30000};
    const rejected=spawnSync('python3',['-I',input,'relative-cli'],options);
    expect(rejected.status).toBe(1);
    expect(rejected.stderr).toContain('absolute path of a trusted Compose CLI');
    const result=spawnSync('python3',['-I',input,cli],options);
    expect(result.status,result.stderr).toBe(0);
    expect(result.stdout.trim().split('\n')).toEqual([
      'loopback config=accepted localhost:15432 shared=shared assumption=mismatch',
      'published config=accepted db:15432 shared=shared assumption=mismatch',
      'internal config=accepted db:5432 shared=shared assumption=matches',
      'isolated config=accepted db:5432 shared=none assumption=mismatch',
      'runtime connection: NOT RUN',
    ]);
  }finally{rmSync(root,{recursive:true,force:true});}
}

for(const javaScriptEnabled of [true,false]){
  test('Compose endpoint config at 320px scripts '+javaScriptEnabled,async({browser,baseURL})=>{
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
      await expect(lab.locator('details')).toContainText('localhost:15432');
      await expect(lab.locator('details')).toContainText('دون شبكة مشتركة');
      await expect(lab.locator('details')).toContainText('قبول نموذج');
      await expect(lab).toContainText('لا يثبت أي منهما DNS أو توفر المنفذ أو جاهزية القاعدة أو المصادقة أو حفظ سجل');
      if(javaScriptEnabled){
        await context.grantPermissions(['clipboard-read','clipboard-write']);
        await lab.getByRole('button',{name:'نسخ مختبر شبكة Compose'}).press('Enter');
        await expect.poll(()=>page.evaluate(()=>navigator.clipboard.readText())).toBe(source);
      }
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس الدرس'}).press('Enter');
      await expect(page.locator('#reader-example-index-link-'+id)).toBeFocused();
      await lab.getByRole('link',{name:'مختبر الإعداد السابق'}).press('Enter');
      await expect(page.locator('#docker-compose-config-proof')).toBeFocused();
    }finally{await context.close();}
  });
}

test('both actual extracted ZIPs preserve the Compose endpoint config example',async({page,browser},testInfo)=>{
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
      await reader.goto(pathToFileURL(root+'/course/topics/docker-container-workflow/lesson.html').href);
      const entry=reader.locator('#archive-example-link-'+id);
      await entry.press('Enter');
      const lab=reader.getByRole('region',{name:title,exact:true});
      await expect(lab.getByRole('heading')).toBeFocused();
      run((await lab.locator('pre code').textContent())!);
      await lab.locator(':scope > details > summary').press('Enter');
      await expect(lab).toContainText('localhost:15432');
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس هذا الملف',exact:true}).press('Enter');
      await expect(entry).toBeFocused();
      expect(await reader.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }
  }finally{await context.close();}
});
