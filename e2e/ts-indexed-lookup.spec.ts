import {expect,test} from '@playwright/test';
import {spawnSync} from 'node:child_process';
import {existsSync,mkdirSync,readFileSync,writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {getTopicLearningContent} from '../src/lib/learningContent';

const slug='typescript-types',route='/learn/'+slug,id='ts-indexed-lookup-proof';
const title='مختبر TypeScript: معرّف نصي، هل السجل موجود فعلًا؟';
const filename='indexed_lookup_lab.ts';
const expected=[
  'unsafe-missing TypeError',
  'A {"kind":"found","id":"A","quantity":0}',
  'B {"kind":"found","id":"B","quantity":3}',
  'C {"kind":"missing","id":"C"}',
  'toString {"kind":"missing","id":"toString"}',
  'toString in=true; own=false; unsafe name=toString',
  'constructor in=true; own=false; unsafe name=Object',
  'own membership matches Map for A, C, toString, constructor',
  'own toString: {"kind":"found","id":"toString","quantity":7}',
  'registry same value; U=true; C=false',
  'registry U {"kind":"registered-unread","id":"U"}',
  'registry C {"kind":"unregistered","id":"C"}',
  'registry A {"kind":"found","id":"A","quantity":0}',
  'registry B {"kind":"found","id":"B","quantity":3}',
  'direct Map JSON {}',
  'object JSON keys A,B; U omitted',
  'entries JSON U ["U",null]',
  'tagged JSON [{"kind":"found","id":"A","quantity":0},{"kind":"found","id":"B","quantity":3},{"kind":"registered-unread","id":"U"}]',
  'registry filled U {"kind":"found","id":"U","quantity":0}',
  'registry removed U {"kind":"unregistered","id":"U"}',
  'Local objects only; API NOT RUN',
];
function compile(source:string,root:string,unchecked=true){
  mkdirSync(root,{recursive:true});const target=root+'/'+filename;writeFileSync(target,source,'utf8');
  const output=root+'/out/indexed_lookup_lab.js';
  const options={cwd:root,encoding:'utf8' as const,timeout:30000,env:{NODE_ENV:'test' as const,PATH:process.env.PATH!,HOME:root}};
  const args=[resolve('node_modules/typescript/bin/tsc'),'--strict','--target','ES2022','--module','commonjs','--skipLibCheck','--noEmitOnError','--outDir',root+'/out',target];
  if(unchecked)args.push('--noUncheckedIndexedAccess');
  const result=spawnSync(process.execPath,args,options),emitted=existsSync(output);
  const runtime=result.status===0&&emitted?spawnSync(process.execPath,[output],options):null;
  return {result,emitted,runtime};
}
function checkRun(source:string,root:string,unchecked=true){
  const compiled=compile(source,root,unchecked);
  expect(compiled.result.status,compiled.result.stdout+compiled.result.stderr).toBe(0);
  expect(compiled.emitted).toBe(true);
  expect(compiled.runtime?.status,compiled.runtime?.stderr).toBe(0);
  expect(compiled.runtime?.stderr).toBe('');
  expect(compiled.runtime?.stdout.trim().split('\n')).toEqual(expected);
}
for(const javaScriptEnabled of [true,false]){
  test('TypeScript indexed lookup is reachable from the exact reader index (scripts '+javaScriptEnabled+')',async({browser,baseURL})=>{
    const context=await browser.newContext({baseURL,javaScriptEnabled,viewport:{width:320,height:800}});
    try{
      const page=await context.newPage();
      await page.goto(route);
      const index=page.locator('#reader-example-index');
      await index.press('Enter');
      await index.locator('..').getByRole('link',{name:title,exact:true}).press('Enter');
      await expect(page).toHaveURL(route+'#'+id);
      const example=page.getByRole('region',{name:title,exact:true});
      await expect(example.getByRole('heading',{name:title,exact:true})).toBeFocused();
      const source=(await example.locator('pre.code-content code').textContent())!;
      expect(source).toContain('return table[id].name;');
      const summary=example.locator('summary');
      expect((await summary.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await summary.press('Enter');
      await expect(example.locator('details')).toContainText('الغياب في قاموس العينة ليس 404 من خادم');
      await expect(example.locator('details')).toContainText('Object.hasOwn يرجع false');
      await expect(example.locator('details')).toContainText('كلاهما يرجع undefined مع Map.get');
      await expect(example.locator('details')).toContainText('JSON.stringify(registry) يرجع {}');
      await expect(example.locator('details')).toContainText('تختفي الخاصية ذات undefined وتبقى A وB فقط');
      await expect(example.locator('details')).toContainText('["U",null]');
      await expect(example.locator('details')).toContainText('لا تصدير Card كاملاً أو استيراد عام');

      await expect(example).toContainText('لا يثبت حق المستخدم');
      if(javaScriptEnabled){
        await context.grantPermissions(['clipboard-read','clipboard-write']);
        await example.getByRole('button',{name:'نسخ مختبر معرّف TypeScript المفقود'}).press('Enter');
        await expect.poll(()=>page.evaluate(()=>navigator.clipboard.readText())).toBe(source);
      }
      await example.getByRole('link',{name:'ارجع لنفس المثال في فهرس الدرس'}).press('Enter');
      await expect(page.locator('#reader-example-index-link-'+id)).toBeFocused();
      await page.evaluate(()=>document.documentElement.style.fontSize='32px');
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }finally{await context.close();}
  });
}

test('exact TypeScript indexed lookup checks compiler flags and runtime zero/missing variants',async({page},testInfo)=>{
  await page.goto(route+'#'+id);
  const source=(await page.getByRole('region',{name:title,exact:true}).locator('pre.code-content code').textContent())!;
  const root=testInfo.outputPath('training');
  checkRun(source,root+'/base');
  const unmasked=source.replace('// @ts-expect-error Intentional counterexample with noUncheckedIndexedAccess.','// intentional counterexample');
  expect(unmasked).not.toBe(source);
  const strictIndexed=compile(unmasked,root+'/flag');
  expect(strictIndexed.result.status).not.toBe(0);
  expect(strictIndexed.result.stdout+strictIndexed.result.stderr).toContain('TS2532');
  expect(strictIndexed.result.stdout+strictIndexed.result.stderr).toContain('possibly');
  expect(strictIndexed.emitted).toBe(false);expect(strictIndexed.runtime).toBeNull();
  checkRun(unmasked,root+'/strict-only',false);
  const unused=compile(source,root+'/unused-directive',false);
  expect(unused.result.status).not.toBe(0);expect(unused.result.stdout+unused.result.stderr).toContain('TS2578');
  expect(unused.emitted).toBe(false);
  for(const [name,from,to,marker] of [
    ['zero-is-missing','if (card === undefined)','if (card === undefined || card.quantity === 0)','Error: A: {"kind":"missing"'],
    ['missing-is-zero','return { kind: "missing", id };','return { kind: "found", id, quantity: 0 };','Error: C: {"kind":"found"'],
    ['inherited-is-own','!Object.hasOwn(source, id)','!(id in source)','Error: own membership: toString'],
    ['block-special-id','!Object.hasOwn(source, id)','id === "toString" || !Object.hasOwn(source, id)','Error: own special ID'],
    ['get-is-membership','if (!registry.has(id))','if (registry.get(id) === undefined)','Error: registry U: {"kind":"unregistered"'],
    ['undefined-is-missing','if (row === undefined) return { kind: "registered-unread", id };','if (row === undefined) return { kind: "unregistered", id };','Error: registry U: {"kind":"unregistered"'],
    ['retain-key','registry.delete("U");','registry.set("U", undefined);','Error: registry removed U: {"kind":"registered-unread"'],
    ['lost-unread','[...registry.keys()].map(readRegistry)','[...registry.keys()].filter(id => registry.get(id) !== undefined).map(readRegistry)','Error: tagged status export'],
    ['invent-zero','[...registry.keys()].map(readRegistry)','[...registry.keys()].map(id => ({...readRegistry(id),quantity:0}))','Error: tagged status export'],
    ['bad-entries','JSON.stringify([...registry])','JSON.stringify(registry)','Error: entries wire meaning'],

  ] as const){
    const variant=source.replace(from,to);expect(variant).not.toBe(source);
    const bad=compile(variant,root+'/'+name);
    expect(bad.result.status,bad.result.stdout+bad.result.stderr).toBe(0);expect(bad.emitted).toBe(true);
    expect(bad.runtime?.status).not.toBe(0);expect(bad.runtime?.stderr).toContain(marker);
  }
});

test('TypeScript indexed lookup source and correct revision reopen from a genuine offline saved lesson',async({page,context},testInfo)=>{
  await page.setViewportSize({width:320,height:800});
  await page.goto(route+'#'+id);
  const source=(await page.getByRole('region',{name:title,exact:true}).locator('pre code').textContent())!;
  await expect.poll(()=>page.evaluate(()=>Boolean(navigator.serviceWorker?.controller)),{timeout:20000}).toBe(true);
  await page.getByRole('button',{name:'حفظ للمطالعة بدون إنترنت',exact:true}).click();
  const saved=page.getByRole('button',{name:'إزالة النسخة المحفوظة بدون إنترنت',exact:true});
  const error=page.locator('[aria-label="أدوات قراءة الموضوع"]').getByRole('alert');
  await expect(saved.or(error)).toBeVisible({timeout:90000});
  if(await error.isVisible())throw Error('Save refused: '+await error.innerText());
  const fresh=await context.newPage();
  await fresh.setViewportSize({width:320,height:800});
  const cdp=await context.newCDPSession(fresh);
  await cdp.send('Network.enable');await cdp.send('Network.setCacheDisabled',{cacheDisabled:true});
  await page.close();await context.setOffline(true);
  expect((await fresh.goto(route+'#'+id))?.fromServiceWorker()).toBe(true);
  const example=fresh.getByRole('region',{name:title,exact:true});
  await expect(example.getByRole('heading',{name:title,exact:true})).toBeFocused();
  const recovered=(await example.locator('pre.code-content code').textContent())!;
  expect(recovered).toBe(source);
  checkRun(recovered,testInfo.outputPath('offline-training'));
  await example.locator('summary').press('Enter');
  await expect(example.locator('details')).toContainText('الغياب في قاموس العينة ليس 404 من خادم');
  await expect(example.locator('details')).toContainText('Object.hasOwn يرجع false');
  await expect(example.locator('details')).toContainText('كلاهما يرجع undefined مع Map.get');
  await expect(fresh.locator('.learning-activities')).toHaveAttribute('data-offline-content-version',String(getTopicLearningContent(slug)!.contentVersion));
  expect(await fresh.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
});

test('both archives retain the exact TypeScript indexed lookup source, blank rubric and local return',async({page,browser},testInfo)=>{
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
      await reader.goto(pathToFileURL(folder+'lesson.html').href);
      const entry=reader.locator('#archive-example-link-'+id);
      await entry.press('Enter');
      const example=reader.getByRole('region',{name:title,exact:true});
      await expect(example.getByRole('heading',{name:title,exact:true})).toBeFocused();
      const recovered=(await example.locator('pre.code-content code').textContent())!;
      expect(recovered).toBe(source);
      await example.locator(':scope > details > summary').press('Enter');
      await expect(example).toContainText('الغياب في قاموس العينة ليس 404 من خادم');
      await expect(example).toContainText('Object.hasOwn يرجع false');
      await expect(example).toContainText('كلاهما يرجع undefined مع Map.get');
      expect(readFileSync(folder+'learning-summary.md','utf8')).toContain('مختبر معرّف TypeScript المفقود');
      expect(readFileSync(folder+'rubric-evidence-'+slug+'.md','utf8')).toContain('لم يُفحص بعد');
      checkRun(recovered,root+'/training');
      await example.getByRole('link',{name:'ارجع لنفس المثال في فهرس هذا الملف'}).press('Enter');
      await expect(entry).toBeFocused();
      expect(await reader.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }
    expect(network).toEqual([]);
  }finally{await context.close();}
});
