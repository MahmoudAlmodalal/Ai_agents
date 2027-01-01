import { expect,test } from '@playwright/test';
import { spawnSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import { mkdtempSync,writeFileSync,rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join,resolve } from 'node:path';
import {getTopicLearningContent} from '../src/lib/learningContent';
import {observeWorkerReadiness} from './support/worker-readiness';

const route='/learn/typescript-types';
const id='ts-optional-patch-proof';
const title='مختبر TypeScript: حقل غائب، null، ولا نص فارغ؟';
function run(source:string, failure?:string){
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
    if(failure){
      expect(result.status).not.toBe(0);
      expect(result.stderr).toContain('Error: '+failure);
      return;
    }
    expect(result.status,result.stderr).toBe(0);
    expect(result.stderr).toBe('');
    expect(result.stdout.trim().split('\n')).toEqual([
      'omitted {} UNCHANGED "checked"',
      'clear {"note":null} CLEAR null',
      'replace {"note":"ready"} REPLACE "ready"',
      'undefined sender {} UNCHANGED "checked"',
      'blank {"note":""} REJECT "checked"',
      'whitespace note {"note":"   "} REJECT "checked"',
      'wrong type {"note":3} REJECT "checked"',
      'unknown field {"status":"approved"} REJECT "checked"',
      'null body null REJECT "checked"',
      'array body [] REJECT "checked"',
      'empty body  INVALID_JSON "checked"',
      'malformed object {"note":null,} INVALID_JSON "checked"',
      'trailing garbage {"note":"ready"}x INVALID_JSON "checked"',
      'sender NaN {"note":null} naive=CLEAR guarded=BLOCKED',
      'sender Infinity {"note":null} naive=CLEAR guarded=BLOCKED',
      'sender negative Infinity {"note":null} naive=CLEAR guarded=BLOCKED',
      'sender explicit undefined {} naive=UNCHANGED guarded=BLOCKED',
      'sender finite numeric {"note":3} naive=REJECT guarded=BLOCKED',
      'sender blank text {"note":" "} naive=REJECT guarded=BLOCKED',
      'sender extra field {"status":"approved"} naive=REJECT guarded=BLOCKED',
      'sender explicit null {"note":null} naive=CLEAR guarded=CLEAR',
      'sender omitted {} naive=UNCHANGED guarded=UNCHANGED',
      'sender valid text {"note":"ready"} naive=REPLACE guarded=REPLACE',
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
      await expect(lab.getByRole('listitem')).toHaveCount(6);
      await expect(lab).toContainText('الجسم الفارغ غير الكائن الفارغ');
      await expect(lab).toContainText('null لم تُكتب صراحةً!');
      await expect(lab).toContainText('لا تستطيع تمييز null الصريحة من القيمة التي فقدت معناها أثناء التسلسل');
      await page.evaluate(()=>document.documentElement.style.fontSize='32px');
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

test('the optional patch runtime refuses invalid JSON and contract mutations',async({page})=>{
  await page.goto(route+'#'+id);
  const source=(await page.getByRole('region',{name:title,exact:true}).locator('pre code').textContent())!;
  for(const [before,after,label] of [
    ['kind: "INVALID_JSON", note: current','kind: "UNCHANGED", note: current','empty body'],
    [' || Array.isArray(input)',' || false','array body'],
    ['value.trim() !== ""','value !== ""','whitespace note'],
    ['if (value !== null && (typeof value !== "string" || !value.trim())) return null;', 'if (false) return null;', 'sender NaN'],
    ['Object.keys(input).some(key => key !== "note")) return null;', 'false) return null;', 'sender extra field'],
  ]){
    const candidate=source.replace(before,after);
    expect(candidate).not.toBe(source);
    run(candidate,label);
  }
});
test('the saved optional patch source and edition reopen genuinely offline',async({page,context,baseURL})=>{
  await page.setViewportSize({width:320,height:800});
  const readiness=observeWorkerReadiness(page,new URL(baseURL!).origin);
  await page.goto(route+'#'+id);
  const source=(await page.getByRole('region',{name:title,exact:true}).locator('pre code').textContent())!;
  await readiness.wait();
  await page.getByRole('button',{name:'حفظ للمطالعة بدون إنترنت',exact:true}).press('Enter');
  const saved=page.getByRole('button',{name:'إزالة النسخة المحفوظة بدون إنترنت',exact:true});
  const error=page.locator('[aria-label="أدوات قراءة الموضوع"]').getByRole('alert');
  await expect(saved.or(error)).toBeVisible({timeout:90000});
  if(await error.isVisible())throw Error(await error.innerText());
  const fresh=await context.newPage();await fresh.setViewportSize({width:320,height:800});
  const cdp=await context.newCDPSession(fresh);
  await cdp.send('Network.enable');await cdp.send('Network.setCacheDisabled',{cacheDisabled:true});
  await page.close();await context.setOffline(true);
  expect((await fresh.goto(route+'#'+id))?.fromServiceWorker()).toBe(true);
  const lab=fresh.getByRole('region',{name:title,exact:true});
  const recovered=(await lab.locator('pre code').textContent())!;expect(recovered).toBe(source);run(recovered);
  await lab.locator(':scope > details > summary').press('Enter');
  await expect(lab).toContainText('الجسم الفارغ غير الكائن الفارغ');
  await expect(fresh.locator('[data-offline-content-version]')).toHaveAttribute('data-offline-content-version',String(getTopicLearningContent('typescript-types')!.contentVersion));
  expect(await fresh.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
});

test('both actual extracted ZIPs preserve the optional patch contract example',async({page,browser},testInfo)=>{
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
      await reader.goto(pathToFileURL(root+'/course/topics/typescript-types/lesson.html').href);
      const entry=reader.locator('#archive-example-link-'+id);
      await entry.press('Enter');
      const lab=reader.getByRole('region',{name:title,exact:true});
      await expect(lab.getByRole('heading')).toBeFocused();
      const recovered=(await lab.locator('pre code').textContent())!;expect(recovered).toBe(source);run(recovered);
      await lab.locator(':scope > details > summary').press('Enter');
      await expect(lab).toContainText('UNCHANGED');
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس هذا الملف',exact:true}).press('Enter');
      await expect(entry).toBeFocused();
      expect(await reader.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }
  }finally{await context.close();}
});
