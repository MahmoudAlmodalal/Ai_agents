import {expect,test} from '@playwright/test';
import {spawnSync} from 'node:child_process';
import {existsSync,mkdirSync,writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {getTopicLearningContent} from '../src/lib/learningContent';

const slug='typescript-types',route='/learn/'+slug,id='ts-async-callback-proof';
const title='مختبر TypeScript: استدعينا الدالة، هل انتظرنا اكتمالها؟';
const filename='async_callback_lab.ts';
const expected=[
  'legacy returned [2,[]]',
  'legacy after observation ["BH-01","BH-02"]',
  'awaited before gate [["BH-01"],[],false]',
  'awaited after gate [["BH-01","BH-02"],["BH-01","BH-02"],true]',
  'fail-fast ["rejected",["BH-01","BH-02"],["BH-01"]]',
  'caught inside ["fulfilled",["BH-01","BH-02","BH-03"],["BH-01","BH-03"],["BH-02"]]',
  'reported [{"id":"BH-01","status":"callback-fulfilled"},{"id":"BH-02","status":"callback-rejected"},{"id":"BH-03","status":"callback-fulfilled"}]',
  'reported trace [["BH-01","BH-02","BH-03"],["BH-01","BH-03"]]',
  'async filter even with await ["BH-01","BH-02","BH-03"]',
  'resolved flags [{"id":"BH-01","allowed":true},{"id":"BH-02","allowed":false},{"id":"BH-03","allowed":true}]',
  'resolved selection ["BH-01","BH-03"]',
  'eligibility observations [{"id":"BH-01","state":"eligible"},{"id":"BH-02","state":"ineligible"},{"id":"BH-03","state":"unknown"}]',
  'eligible display and unresolved [["BH-01"],["BH-03"]]',
  'Local promises only; storage and API NOT RUN',
];
function compile(source:string,root:string){
  mkdirSync(root,{recursive:true});
  const target=root+'/'+filename;writeFileSync(target,source,'utf8');
  const output=root+'/out/async_callback_lab.js';
  const options={cwd:root,encoding:'utf8' as const,timeout:30000,env:{NODE_ENV:'test' as const,PATH:process.env.PATH!,HOME:root}};
  const args=[resolve('node_modules/typescript/bin/tsc'),'--strict','--target','ES2022','--module','commonjs','--skipLibCheck','--noEmitOnError','--outDir',root+'/out',target];
  const result=spawnSync(process.execPath,args,options),emitted=existsSync(output);
  const runtime=result.status===0&&emitted?spawnSync(process.execPath,[output],options):null;
  return {result,emitted,runtime};
}
function checkRun(source:string,root:string){
  const compiled=compile(source,root);
  expect(compiled.result.status,compiled.result.stdout+compiled.result.stderr).toBe(0);
  expect(compiled.emitted).toBe(true);
  expect(compiled.runtime?.status,compiled.runtime?.stderr).toBe(0);
  expect(compiled.runtime?.stderr).toBe('');
  expect(compiled.runtime?.stdout.trim().split('\n')).toEqual(expected);
}
for(const javaScriptEnabled of [true,false]){
  test(`a void callback slot does not await a returned Promise (scripts ${javaScriptEnabled})`,async({browser,baseURL})=>{
    const context=await browser.newContext({baseURL,javaScriptEnabled,viewport:{width:320,height:800}});
    try{
      const page=await context.newPage();await page.goto(route);
      const index=page.locator('#reader-example-index');
      await index.press('Enter');
      await index.locator('..').getByRole('link',{name:title,exact:true}).press('Enter');
      await expect(page).toHaveURL(route+'#'+id);
      const lab=page.getByRole('region',{name:title,exact:true});
      await expect(lab.getByRole('heading',{name:title,exact:true})).toBeFocused();
      const source=(await lab.locator('pre.code-content code').textContent())!;
      expect(source).toContain('ids.forEach(apply)');
      const summary=lab.locator('summary');
      expect((await summary.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await summary.press('Enter');
      await expect(lab.locator('details')).toContainText('legacy returned [2,[]]');
      await expect(lab.locator('details')).toContainText('المستدعي لم ينتظرها');
      await expect(lab.locator('details')).toContainText('الثالثة لم تبدأ');
      await expect(lab.locator('details')).toContainText('نجاح انتظار Promise من نوع void مش تقرير نجاح لكل عنصر');
      await expect(lab.locator('details')).toContainText('BH-02: callback-rejected');
      await expect(lab.locator('details')).toContainText('كائن Promise نفسه كقيمة truthy');
      await expect(lab.locator('details')).toContainText('BH-03 غير معلوم');
      await expect(lab).toContainText('لا تستنتج أن السجل لم يُكتب');
      await expect(lab).toContainText('لا API أو تخزين');
      if(javaScriptEnabled){
        await context.grantPermissions(['clipboard-read','clipboard-write']);
        await lab.getByRole('button',{name:'نسخ مختبر انتظار الدالة'}).press('Enter');
        await expect.poll(()=>page.evaluate(()=>navigator.clipboard.readText())).toBe(source);
      }
      await page.evaluate(()=>document.documentElement.style.fontSize='32px');
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس الدرس'}).press('Enter');
      await expect(page.locator('#reader-example-index-link-'+id)).toBeFocused();
    }finally{await context.close();}
  });
}
test('the exact callback source compiles and detects an unawaited completion',async({page},testInfo)=>{
  await page.goto(route+'#'+id);
  const source=(await page.getByRole('region',{name:title,exact:true}).locator('pre.code-content code').textContent())!;
  const root=testInfo.outputPath('training');
  checkRun(source,root+'/base');
  const unmasked=source.replace(/\/\/ @ts-expect-error Intentional .*? diagnostic\./g,'// intentional diagnostic');
  expect(unmasked).not.toBe(source);
  const negative=compile(unmasked,root+'/negative');
  expect(negative.result.status).not.toBe(0);
  expect((negative.result.stdout+negative.result.stderr).match(/TS2345/g)).toHaveLength(1);
  expect(negative.emitted).toBe(false);expect(negative.runtime).toBeNull();
  const variant=source.replace('for (const id of ids) await apply(id);','ids.forEach(apply);');
  expect(variant).not.toBe(source);
  const bad=compile(variant,root+'/unawaited');
  expect(bad.result.status,bad.result.stdout+bad.result.stderr).toBe(0);
  expect(bad.runtime?.status).not.toBe(0);
  expect(bad.runtime?.stderr).toContain('Error: awaited before gate');
  for (const [name,before,after,diagnostic] of [
    ['no-reject','if (id === "BH-02") throw new Error("fixture-rejected");','if (false) throw new Error("fixture-rejected");','fail-fast'],
    ['false-fulfilled','settlement = "rejected";','settlement = "fulfilled";','fail-fast'],
    ['hide-caught','caught.push(id);','void id;','caught inside'],
    ['wrong-status','outcomes.push({ id, status: "callback-rejected" });','outcomes.push({ id, status: "callback-fulfilled" });','reported'],
    ['stop-reported-loop','outcomes.push({ id, status: "callback-rejected" });','outcomes.push({ id, status: "callback-rejected" }); break;','reported'],
    ['filter-object','checks.filter(entry => entry.allowed)','checks.filter(entry => Boolean(entry))','resolved selection'],
    ['unknown-as-false','return { id, state: "unknown" };','return { id, state: "ineligible" };','eligibility observations'],
    ['unknown-as-eligible','classifications.filter(entry => entry.state === "eligible")','classifications.filter(entry => entry.state !== "ineligible")','eligible display and unresolved'],
    ['wrong-identity','id, allowed: await eligibility(id),','id: "BH-01", allowed: await eligibility(id),','resolved flags'],
  ]){
    const altered=source.replace(before,after);
    expect(altered).not.toBe(source);
    const mutated=compile(altered,root+'/'+name);
    expect(mutated.result.status,mutated.result.stdout+mutated.result.stderr).toBe(0);
    expect(mutated.emitted).toBe(true);
    expect(mutated.runtime?.status).not.toBe(0);
    expect(mutated.runtime?.stderr).toContain('Error: '+diagnostic);
  }
});
test('saved TypeScript lesson exposes the actual new source and revision offline',async({page,context},testInfo)=>{
  await page.setViewportSize({width:320,height:800});await page.goto(route+'#'+id);
  const source=(await page.getByRole('region',{name:title,exact:true}).locator('pre code').textContent())!;
  await expect.poll(()=>page.evaluate(()=>Boolean(navigator.serviceWorker?.controller)),{timeout:20000}).toBe(true);
  await page.getByRole('button',{name:'حفظ للمطالعة بدون إنترنت',exact:true}).press('Enter');
  const saved=page.getByRole('button',{name:'إزالة النسخة المحفوظة بدون إنترنت',exact:true});
  const error=page.getByRole('group',{name:'أدوات قراءة الموضوع'}).getByRole('alert');
  await expect(saved.or(error)).toBeVisible({timeout:90000});
  if(await error.isVisible())throw Error(await error.innerText());
  const fresh=await context.newPage();await fresh.setViewportSize({width:320,height:800});
  const cdp=await context.newCDPSession(fresh);await cdp.send('Network.enable');await cdp.send('Network.setCacheDisabled',{cacheDisabled:true});
  await context.setOffline(true);await page.close();
  expect((await fresh.goto(route+'#'+id))?.fromServiceWorker()).toBe(true);
  const lab=fresh.getByRole('region',{name:title,exact:true});
  await expect(lab.getByRole('heading')).toBeFocused();
  expect(await lab.locator('pre code').textContent()).toBe(source);
  checkRun(source,testInfo.outputPath('saved-training'));
  await expect(fresh.locator('[data-offline-content-version]')).toHaveAttribute('data-offline-content-version',String(getTopicLearningContent(slug)!.contentVersion));
  await lab.locator(':scope > details > summary').press('Enter');
  await expect(lab).toContainText('المستدعي لم ينتظرها');
  await expect(lab).toContainText('BH-02: callback-rejected');
  await expect(lab).toContainText('الثالثة لم تبدأ');
  await expect(lab).toContainText('كائن Promise نفسه كقيمة truthy');
  await expect(lab).toContainText('BH-03 غير معلوم');
  expect(await fresh.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
});
test('copy-only async callback source works from both extracted archives without network or scripts',async({page,browser},testInfo)=>{
  await page.goto(route+'#'+id);
  const source=(await page.getByRole('region',{name:title,exact:true}).locator('pre code').textContent())!;
  await page.goto('/dashboard');
  await expect(page.getByTestId('archive-readiness')).toContainText('الحزمتان جاهزتان للتجهيز',{timeout:30000});
  const context=await browser.newContext({offline:true,javaScriptEnabled:false,viewport:{width:320,height:800}});
  try{
    const reader=await context.newPage(),network:string[]=[];
    reader.on('request',req=>{if(/^https?:/.test(req.url()))network.push(req.url());});
    for(const [label,kind] of [['تنزيل مواد المسار فقط','materials'],['تنزيل الحزمة مع سجلاتي','personal']] as const){
      const [download]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:label,exact:true}).press('Enter')]);
      const root=testInfo.outputPath(kind);
      const unzip=spawnSync('python3',['-m','zipfile','-e',await download.path(),root],{encoding:'utf8'});
      expect(unzip.status,unzip.stderr).toBe(0);
      const folder=root+'/course/topics/'+slug+'/';
      expect(existsSync(folder+'labs/'+filename)).toBe(false);
      await reader.goto(pathToFileURL(folder+'lesson.html').href);
      const entry=reader.locator('#archive-example-link-'+id);
      await entry.press('Enter');
      const lab=reader.getByRole('region',{name:title,exact:true});
      await expect(lab.getByRole('heading')).toBeFocused();
      const recovered=(await lab.locator('pre code').textContent())!;
      expect(recovered).toBe(source);
      checkRun(recovered,root+'/training');
      await lab.locator(':scope > details > summary').press('Enter');
      await expect(lab).toContainText('المستدعي لم ينتظرها');
      await expect(lab).toContainText('BH-03 غير معلوم');
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس هذا الملف'}).press('Enter');
      await expect(entry).toBeFocused();
      expect(await reader.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }
    expect(network).toEqual([]);
  }finally{await context.close();}
});
