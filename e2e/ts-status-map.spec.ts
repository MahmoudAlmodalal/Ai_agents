import {expect,test} from '@playwright/test';
import {spawnSync} from 'node:child_process';
import {pathToFileURL} from 'node:url';
import {mkdtempSync,writeFileSync,rmSync,existsSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';

const slug='typescript-types',route='/learn/'+slug,id='ts-status-map-proof';
const title='مختبر TypeScript: أضفنا حالة جديدة للعقد، هل شاشة العرض تغطيها؟';
const expected=['draft Draft','submitted Submitted','accepted Accepted','cancelled Cancelled','new status UNKNOWN','constructor UNKNOWN','toString UNKNOWN','null UNKNOWN','object UNKNOWN', 'membership draft [true,true,"Draft"]','membership preview [true,false,null]','membership constructor [false,false,null]','membership null [false,false,null]'];
function compile(source:string){
  // Every candidate starts in its own empty output directory; a failed
  // compile cannot accidentally execute JS emitted by an earlier revision.
  const root=mkdtempSync(join(tmpdir(),'course-status-map-'));
  try{
    const input=join(root,'status_labels_lab.ts');
    const output=join(root,'out/status_labels_lab.js');
    writeFileSync(input,source,'utf8');
    const tsc=resolve('node_modules/typescript/bin/tsc');
    const options={env:{NODE_ENV:'test' as const,PATH:process.env.PATH!},encoding:'utf8' as const,timeout:30000};
    const result=spawnSync(process.execPath,[tsc,'--strict','--target','ES2022','--module','commonjs','--skipLibCheck','--noEmitOnError','--outDir',join(root,'out'),input],options);
    const emitted=existsSync(output);
    const runtime=result.status===0&&emitted?spawnSync(process.execPath,[output],options):null;
    return {result,emitted,runtime};
  }finally{rmSync(root,{recursive:true,force:true});}
}
function verify(source:string){
  const valid=compile(source);
  expect(valid.result.status,valid.result.stdout+valid.result.stderr).toBe(0);
  expect(valid.emitted).toBe(true);
  expect(valid.runtime?.status,valid.runtime?.stderr).toBe(0);
  expect(valid.runtime?.stderr).toBe('');
  expect(valid.runtime?.stdout.trim().split('\n')).toEqual(expected);
  const expanded=source.replace('type Status = "draft" | "submitted" | "accepted" | "cancelled";','type Status = "draft" | "submitted" | "accepted" | "cancelled" | "paused";');
  expect(expanded).not.toBe(source);
  const incomplete=compile(expanded);
  expect(incomplete.result.status).not.toBe(0);
  expect(incomplete.result.stdout+incomplete.result.stderr).toContain("Property 'paused' is missing");
  expect(incomplete.emitted).toBe(false);
  expect(incomplete.runtime).toBeNull();
  const complete=expanded.replace('cancelled: "Cancelled",','cancelled: "Cancelled",\n  paused: "Paused",')
    .replace('["new status", \'"paused"\', null]','["new status", \'"paused"\', "Paused"]');
  expect(complete).not.toBe(expanded);
  const revised=compile(complete);
  expect(revised.result.status,revised.result.stdout+revised.result.stderr).toBe(0);
  expect(revised.runtime?.status,revised.runtime?.stderr).toBe(0);
  expect(revised.runtime?.stdout.trim().split('\n')).toEqual(expected.map(line=>line==='new status UNKNOWN'?'new status Paused':line));
  const mutation=source.replace('Object.hasOwn(labels, value)','value in labels');
  expect(mutation).not.toBe(source);
  const unsafe=compile(mutation);
  expect(unsafe.result.status,unsafe.result.stdout+unsafe.result.stderr).toBe(0);
  expect(unsafe.runtime?.status).not.toBe(0);
  expect(unsafe.runtime?.stderr).toContain('Error: constructor');
  for(const [from,to] of [
    ['contract.some(name => name === value)','Object.hasOwn(checked, value)'],
    ['const imported = { ...labels, preview: "Preview" };','const imported = { ...labels };'],
  ]){
    const changed=source.replace(from,to);
    expect(changed).not.toBe(source);
    const result=compile(changed);
    expect(result.result.status,result.result.stdout+result.result.stderr).toBe(0);
    expect(result.emitted).toBe(true);
    expect(result.runtime?.status).not.toBe(0);
    expect(result.runtime?.stderr).toContain('Error: contract membership preview');
  }
}
for(const javaScriptEnabled of [true,false]){
  test('TS exhaustive display map changes compiler and runtime evidence independently scripts '+javaScriptEnabled,async({browser,baseURL})=>{
    const context=await browser.newContext({baseURL,javaScriptEnabled,viewport:{width:320,height:800}});
    try{
      const page=await context.newPage();
      await page.goto(route+'#'+id);
      const lab=page.getByRole('region',{name:title,exact:true});
      await expect(lab.getByRole('heading')).toBeFocused();
      const source=(await lab.locator('pre code').textContent())!;
      verify(source);
      const summary=lab.locator('summary');
      expect((await summary.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await summary.press('Enter');
      await expect(lab.locator('details')).toContainText('الخريطة لا تحتوي paused');
      await expect(lab.locator('details')).toContainText('لا تشغيل لملف قديم عند الفشل');
      await expect(lab.locator('details')).toContainText('اختبار constructor يلتقط الخلل عند التشغيل');
      await expect(lab.locator('details')).toContainText('لا يثبت تغطية انتقالات الحالة');
      await expect(lab.locator('details')).toContainText('تغطية الخريطة لا تعني حصر المفاتيح');
      await expect(lab.locator('details')).toContainText('preview يرجع [true,false,null]');
      if(javaScriptEnabled){
        await context.grantPermissions(['clipboard-read','clipboard-write']);
        await lab.getByRole('button',{name:'نسخ مختبر خريطة الحالات'}).press('Enter');
        await expect.poll(()=>page.evaluate(()=>navigator.clipboard.readText())).toBe(source);
      }
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس الدرس'}).press('Enter');
      await expect(page.locator('#reader-example-index-link-'+id)).toBeFocused();
      await lab.getByRole('link',{name:'ارجع لفحص بيانات البطاقة وقت التشغيل'}).press('Enter');
      await expect(page.locator('#ts-runtime-input-example')).toBeFocused();
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
      await page.evaluate(()=>{document.documentElement.style.fontSize='32px';});
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }finally{await context.close();}
  });
}

test('both extracted ZIPs preserve exact TS status-map exercise and compiler rejection',async({page,browser},testInfo)=>{
  await page.goto(route+'#'+id);
  const source=(await page.getByRole('region',{name:title,exact:true}).locator('pre code').textContent())!;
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
      await reader.goto(pathToFileURL(root+'/resources/examples.html').href);
      const entry=reader.locator('a[data-archive-authored-example="'+slug+'#'+id+'"]');
      await expect(entry).toHaveCount(1);
      await entry.press('Enter');
      const lab=reader.getByRole('region',{name:title,exact:true});
      await expect(lab.getByRole('heading')).toBeFocused();
      const actual=(await lab.locator('pre code').textContent())!;
      expect(actual).toBe(source);
      verify(actual);
      await lab.locator(':scope > details > summary').press('Enter');
      await expect(lab).toContainText('لا تشغيل لملف قديم عند الفشل');
      await expect(lab).toContainText('تغطية الخريطة لا تعني حصر المفاتيح');
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس هذا الملف',exact:true}).press('Enter');
      await expect(reader.locator('#archive-example-link-'+id)).toBeFocused();
      expect(await reader.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }
  }finally{await context.close();}
});
