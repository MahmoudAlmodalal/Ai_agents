import { expect,test } from '@playwright/test';
import { spawnSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import { mkdtempSync,writeFileSync,rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join,resolve } from 'node:path';

const route='/learn/typescript-types';
const id='ts-optional-patch-proof';
const title='مختبر TypeScript: حقل غائب، null، ولا نص فارغ؟';
function run(source:string){
  const root=mkdtempSync(join(tmpdir(),'course-note-patch-'));
  try{
    const input=join(root,'note_patch_lab.ts');
    writeFileSync(input,source,'utf8');
    const tsc=resolve('node_modules/typescript/bin/tsc');
    const flags=[tsc,'--strict','--target','ES2022','--module','commonjs','--skipLibCheck','--noEmitOnError',input];
    const options={env:{NODE_ENV:'test' as const,PATH:process.env.PATH!},encoding:'utf8' as const,timeout:30000};
    const negative=spawnSync('node',[...flags,'--noEmit'],options);
    expect(negative.status).not.toBe(0);
    expect(negative.stdout).toContain('TS2578');
    const positive=spawnSync('node',[...flags,'--exactOptionalPropertyTypes','--outDir',root],options);
    expect(positive.status,positive.stdout+positive.stderr).toBe(0);
    const result=spawnSync('node',[join(root,'note_patch_lab.js')],options);
    expect(result.status,result.stderr).toBe(0);
    expect(result.stderr).toBe('');
    expect(result.stdout.trim().split('\n')).toEqual([
      'omitted {} UNCHANGED "checked"',
      'clear {"note":null} CLEAR null',
      'replace {"note":"ready"} REPLACE "ready"',
      'undefined sender {} UNCHANGED "checked"',
      'blank {"note":""} REJECT "checked"',
      'wrong type {"note":3} REJECT "checked"',
      'unknown field {"status":"approved"} REJECT "checked"',
      'null body null REJECT "checked"',
    ]);
  }finally{rmSync(root,{recursive:true,force:true});}
}

for(const javaScriptEnabled of [true,false]){
  test('optional TS patch semantics at 320px scripts '+javaScriptEnabled,async({browser,baseURL})=>{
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
      await expect(lab.locator('details')).toContainText('UNCHANGED');
      await expect(lab.locator('details')).toContainText('REJECT');
      await expect(lab.locator('details')).toContainText('فحص المترجم وفحص القيمة المستلمة دليلان منفصلان');
      await expect(lab).toContainText('لا يثبت HTTP أو مصادقة أو حفظًا أو تحقق التزامن');
      if(javaScriptEnabled){
        await context.grantPermissions(['clipboard-read','clipboard-write']);
        await lab.getByRole('button',{name:'نسخ مختبر الحقل الاختياري'}).press('Enter');
        await expect.poll(()=>page.evaluate(()=>navigator.clipboard.readText())).toBe(source);
      }
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس الدرس'}).press('Enter');
      await expect(page.locator('#reader-example-index-link-'+id)).toBeFocused();
      await lab.getByRole('link',{name:'راجع فحص البيانات وقت التشغيل'}).press('Enter');
      await expect(page.locator('#ts-runtime-input-example')).toBeFocused();
    }finally{await context.close();}
  });
}

test('both actual extracted ZIPs preserve the optional patch contract example',async({page,browser},testInfo)=>{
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
      await reader.goto(pathToFileURL(root+'/course/topics/typescript-types/lesson.html').href);
      const entry=reader.locator('#archive-example-link-'+id);
      await entry.press('Enter');
      const lab=reader.getByRole('region',{name:title,exact:true});
      await expect(lab.getByRole('heading')).toBeFocused();
      run((await lab.locator('pre code').textContent())!);
      await lab.locator(':scope > details > summary').press('Enter');
      await expect(lab).toContainText('UNCHANGED');
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس هذا الملف',exact:true}).press('Enter');
      await expect(entry).toBeFocused();
      expect(await reader.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }
  }finally{await context.close();}
});
