import {expect,test} from '@playwright/test';
import {spawnSync} from 'node:child_process';
import {existsSync,mkdirSync,writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {getTopicLearningContent} from '../src/lib/learningContent';

const slug='typescript-types',route='/learn/'+slug,id='ts-key-value-pair-proof';
const title='مختبر TypeScript: نوع المفتاح صحيح، هل نوع القيمة يطابقه؟';
const filename='key_value_pair_lab.ts';
const expected=[
  'generic union compiles {"key":"quantity","value":"Camera"}',
  'explicit union compiles {"key":"title","value":3}',
  'wrong wire pair rejected null',
  'quantity zero {"title":"Camera","quantity":0,"listed":true}',
  'title text {"title":"Tripod","quantity":2,"listed":true}',
  'listed false {"title":"Camera","quantity":2,"listed":false}',
  'quantity text null','title number null','unknown key null','extra key null','missing value null','nonfinite null',
  'base unchanged {"title":"Camera","quantity":2,"listed":true}',
  'Local previews only; HTTP, persistence and permissions NOT RUN',
];
function compile(source:string,root:string){
  mkdirSync(root,{recursive:true});
  const target=root+'/'+filename;writeFileSync(target,source,'utf8');
  const output=root+'/out/key_value_pair_lab.js';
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
  test(`generic union can lose key/value correlation under strict (scripts ${javaScriptEnabled})`,async({browser,baseURL})=>{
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
      expect(source).toContain('return genericPair(key, value);');
      const summary=lab.locator('summary');
      expect((await summary.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await summary.press('Enter');
      await expect(lab.getByRole('listitem')).toHaveCount(3);
      await expect(lab.locator('details')).toContainText('يقبل quantity مع النص Camera');
      await expect(lab.locator('details')).toContainText('يرفض المترجم ثلاثة استدعاءات');
      await expect(lab.locator('details')).toContainText('يبقى السجل الأساسي Camera/2/true دون تغيير');
      await expect(lab).toContainText('لم يُفحص HTTP أو حفظ أو تفويض');
      await expect(lab).toContainText('لا يختبر تكرار المفاتيح في النص الخام');
      if(javaScriptEnabled){
        await context.grantPermissions(['clipboard-read','clipboard-write']);
        await lab.getByRole('button',{name:'نسخ مختبر المفتاح والقيمة'}).press('Enter');
        await expect.poll(()=>page.evaluate(()=>navigator.clipboard.readText())).toBe(source);
      }
      await page.evaluate(()=>document.documentElement.style.fontSize='32px');
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس الدرس'}).press('Enter');
      await expect(page.locator('#reader-example-index-link-'+id)).toBeFocused();
    }finally{await context.close();}
  });
}
test('the exact key/value pair source compiles, diagnoses uncorrelated key/value and rejects faulty runtime validation',async({page},testInfo)=>{
  await page.goto(route+'#'+id);
  const source=(await page.getByRole('region',{name:title,exact:true}).locator('pre.code-content code').textContent())!;
  const root=testInfo.outputPath('training');
  checkRun(source,root+'/base');
  const unmasked=source.replace(/\/\/ @ts-expect-error [^\n]+/g,'// intentional diagnostic');
  expect(unmasked).not.toBe(source);
  const negative=compile(unmasked,root+'/negative');
  expect(negative.result.status).not.toBe(0);
  expect((negative.result.stdout+negative.result.stderr).match(/TS2345/g)).toHaveLength(3);
  expect(negative.emitted).toBe(false);expect(negative.runtime).toBeNull();
  for(const [label,from,to,marker] of [
    ['wrong-quantity','quantity: change.value','quantity: change.value + 1','Error: quantity zero'],
    ['unsafe-number',' && Number.isFinite(value)','', 'Error: nonfinite'],
    ['extra-field',' || Object.keys(input).length !== 2','', 'Error: extra key'],
    ['title-coercion','if (key === "title" && typeof value === "string") return { key, value };','if (key === "title") return { key, value: String(value) };','Error: title number'],
  ] as const){
    const mutated=source.replace(from,to);
    expect(mutated).not.toBe(source);
    const failed=compile(mutated,root+'/'+label);
    expect(failed.result.status,failed.result.stdout+failed.result.stderr).toBe(0);
    expect(failed.runtime?.status).not.toBe(0);
    expect(failed.runtime?.stderr).toContain(marker);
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
  const recovered=(await lab.locator('pre code').textContent())!;
  expect(recovered).toBe(source);checkRun(recovered,testInfo.outputPath('offline-training'));
  await expect(fresh.locator('[data-offline-content-version]')).toHaveAttribute('data-offline-content-version',String(getTopicLearningContent(slug)!.contentVersion));
  await lab.locator(':scope > details > summary').press('Enter');
  await expect(lab).toContainText('يرفض المترجم ثلاثة استدعاءات');
  expect(await fresh.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
});
test('copy-only key/value pair source works from both extracted archives without network or scripts',async({page,browser},testInfo)=>{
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
      await expect(lab).toContainText('يرفض المترجم ثلاثة استدعاءات');
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس هذا الملف'}).press('Enter');
      await expect(entry).toBeFocused();
      expect(await reader.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }
    expect(network).toEqual([]);
  }finally{await context.close();}
});

test('the exact key/value pair practice filename reaches its source from both searches and is not a download',async({page})=>{
  await page.setViewportSize({width:320,height:800});
  for(const [url,label,selector] of [
    ['/learn/examples','بحث أمثلة وأقسام الشرح','a[data-example-result]'],
    ['/learn/training-files','بحث أسماء ملفات التدريب','a[data-training-code-result]'],
  ] as const){
    await page.goto(url);
    const search=page.getByRole('search',{name:label});
    const field=search.getByRole('searchbox');
    await field.fill(filename);
    const link=search.locator(selector);
    await expect(link).toHaveCount(1);
    await expect(link).toHaveAttribute('href',route+'#'+id);
    await expect(link).not.toHaveAttribute('download');
    await field.press('Enter');
    await expect(link).toBeFocused();
    await link.press('Enter');
    await expect(page).toHaveURL(route+'#'+id);
    await expect(page.locator('#'+id)).toBeFocused();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
  }
});
