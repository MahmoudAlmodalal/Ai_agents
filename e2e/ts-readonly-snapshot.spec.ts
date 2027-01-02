import {expect,test} from '@playwright/test';
import {spawnSync} from 'node:child_process';
import {existsSync,mkdirSync,writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {getTopicLearningContent} from '../src/lib/learningContent';

const slug='typescript-types',route='/learn/'+slug,id='ts-readonly-snapshot-proof';
const title='مختبر TypeScript: readonly يعني إن الرقم القديم ما بيتغيّر؟';
const filename='readonly_snapshot_lab.ts';
const expected=[
  'identity [true,false,true,false]',
  'after view [3,3,3,3,2]',
  'frozen root false',
  'after nested change [4,4,4,2]',
  'snapshot source {"id":"BH-01","stock":{"quantity":2}}',
  'readonly alias [true,true]',
  'readonly changed via alias {"id":"BH-04","stock":{"quantity":7}}',
  'frozen alias writes [false,false]',
  'frozen values {"id":"BH-05","stock":{"quantity":2}}',
  'map identities [true,false,true,true]',
  'map after source change [2,1,1,9,9,9]',
  'map frozen object true',
  'frozen map added [true,false]',
  'tuple frozen layers [false,false]',
  'independent map review [["BH-07",2]]',
  'Local objects only; React and API NOT RUN',
];
function compile(source:string,root:string){
  mkdirSync(root,{recursive:true});
  const target=root+'/'+filename;writeFileSync(target,source,'utf8');
  const output=root+'/out/readonly_snapshot_lab.js';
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
  test(`readonly types and independent snapshots are separate (scripts ${javaScriptEnabled})`,async({browser,baseURL})=>{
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
      expect(source).toContain('Object.freeze');
      const summary=lab.locator('summary');
      expect((await summary.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await summary.press('Enter');
      await expect(lab.locator('details')).toContainText('[3, 3, 3, 3, 2]');
      await expect(lab.locator('details')).toContainText('اللقطة المستقلة بقيت 2');
      await expect(lab.locator('details')).toContainText('رغم قبول إسنادها إلى Card');
      await expect(lab.locator('details')).toContainText('حتى Map المجمّدة مش خريطة بيانات ثابتة');
      await expect(lab.locator('details')).toContainText('التجميد لا يمنع تعديل المدخلات الداخلية');
      await expect(lab).toContainText('لا تثبت بقاء البيانات على الخادم');
      if(javaScriptEnabled){
        await context.grantPermissions(['clipboard-read','clipboard-write']);
        await lab.getByRole('button',{name:'نسخ مختبر اللقطة المستقلة'}).press('Enter');
        await expect.poll(()=>page.evaluate(()=>navigator.clipboard.readText())).toBe(source);
      }
      await page.evaluate(()=>document.documentElement.style.fontSize='32px');
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس الدرس'}).press('Enter');
      await expect(page.locator('#reader-example-index-link-'+id)).toBeFocused();
    }finally{await context.close();}
  });
}
test('the exact readonly source compiles, exposes shallow sharing, and detects an aliased snapshot',async({page},testInfo)=>{
  await page.goto(route+'#'+id);
  const source=(await page.getByRole('region',{name:title,exact:true}).locator('pre.code-content code').textContent())!;
  const root=testInfo.outputPath('training');
  checkRun(source,root+'/base');
  const unmasked=source.replace(/\/\/ @ts-expect-error Intentional .*? diagnostic\./g,'// intentional diagnostic');
  expect(unmasked).not.toBe(source);
  const negative=compile(unmasked,root+'/negative');
  expect(negative.result.status).not.toBe(0);
  expect((negative.result.stdout+negative.result.stderr).match(/TS2540/g)).toHaveLength(2);
  expect((negative.result.stdout+negative.result.stderr).match(/TS2339/g)).toHaveLength(1);
  expect(negative.emitted).toBe(false);expect(negative.runtime).toBeNull();
  const variant=source.replace('stock: { quantity: current.stock.quantity },','stock: current.stock,');
  expect(variant).not.toBe(source);
  const bad=compile(variant,root+'/aliased-snapshot');
  expect(bad.result.status,bad.result.stdout+bad.result.stderr).toBe(0);
  expect(bad.runtime?.status).not.toBe(0);
  expect(bad.runtime?.stderr).toContain('Error: identity: [true,false,true,true]');
  for(const [name,from,to,diagnostic] of [
    ['independent-alias','const writableAlias: Card = strictView;','const writableAlias: Card = { ...strictView, stock: { ...strictView.stock } };','Error: readonly alias'],
    ['only-root-frozen','id: "BH-05", stock: Object.freeze({ quantity: 2 }),','id: "BH-05", stock: { quantity: 2 },','Error: frozen alias writes'],
    ['map-alias','const copiedMap = new Map(mapView);','const copiedMap = cardsById;','Error: map identities'],
    ['map-unfrozen','const frozenMap = Object.freeze(new Map(mapView));','const frozenMap = new Map(mapView);','Error: map frozen object'],
    ['map-value-alias','Object.freeze([key, card.stock.quantity] as const)','Object.freeze([key, card.stock] as const)','Error: independent map review'],
    ['map-row-unfrozen','Object.freeze([key, card.stock.quantity] as const)','[key, card.stock.quantity] as const','Error: tuple frozen layers'],

  ] as const){
    const changed=source.replace(from,to);expect(changed).not.toBe(source);
    const result=compile(changed,root+'/'+name);
    expect(result.result.status,result.result.stdout+result.result.stderr).toBe(0);
    expect(result.runtime?.status).not.toBe(0);
    expect(result.runtime?.stderr).toContain(diagnostic);
  }
});
test('saved TypeScript lesson exposes the actual new source and revision offline',async({page,context})=>{
  await page.setViewportSize({width:320,height:800});await page.goto(route+'#'+id);
  const source=(await page.getByRole('region',{name:title,exact:true}).locator('pre code').textContent())!;
  const statusSource=(await page.locator('section[aria-labelledby="ts-status-map-proof"] pre code').textContent())!;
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
  await expect(fresh.locator('[data-offline-content-version]')).toHaveAttribute('data-offline-content-version',String(getTopicLearningContent(slug)!.contentVersion));
  await lab.locator(':scope > details > summary').press('Enter');
  await expect(lab).toContainText('اللقطة المستقلة بقيت 2');
  await expect(lab).toContainText('حتى Map المجمّدة مش خريطة بيانات ثابتة');
  const statusLab=fresh.locator('section[aria-labelledby="ts-status-map-proof"]');
  expect(await statusLab.locator('pre code').textContent()).toBe(statusSource);
  await statusLab.locator('summary').press('Enter');
  await expect(statusLab).toContainText('preview يرجع [true,false,null]');
  expect(await fresh.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
});
test('copy-only readonly source works from both extracted archives without network or scripts',async({page,browser},testInfo)=>{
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
      await expect(lab).toContainText('اللقطة المستقلة بقيت 2');
  await expect(lab).toContainText('حتى Map المجمّدة مش خريطة بيانات ثابتة');
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس هذا الملف'}).press('Enter');
      await expect(entry).toBeFocused();
      expect(await reader.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }
    expect(network).toEqual([]);
  }finally{await context.close();}
});
