import {expect,test} from '@playwright/test';
import {spawnSync} from 'node:child_process';
import {existsSync,mkdirSync,readFileSync,writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {getTopicLearningContent} from '../src/lib/learningContent';

const slug='typescript-types',route='/learn/'+slug,id='ts-predicate-contract-proof';
const title='مختبر TypeScript: دالة Type Guard نجحت بالترجمة، هل فحصها صحيح؟';
const filename='type_predicate_lab.ts';
const expected=[
  'zero: weak=A:0; checked=A:0',
  'valid: weak=B:3; checked=B:3',
  'string number: weak=TYPE_ERROR; checked=REJECTED',
  'numeric id: weak=TYPE_ERROR; checked=REJECTED',
  'missing: weak=REJECTED; checked=REJECTED',
  'negative: weak=A:-1; checked=REJECTED',
  'fraction: weak=A:3; checked=REJECTED',
  'empty ID: weak=:2; checked=REJECTED',
  'unsafe number: weak=A:9007199254740992; checked=REJECTED',
  'null: weak=REJECTED; checked=REJECTED',
  'overflow exponent: weak=A:Infinity; checked=REJECTED',
  'rounded fraction: weak=A:1; checked=A:1',
  'explicit negative zero: weak=A:0; checked=A:0',
  'negative underflow: weak=A:0; checked=A:0',
  'positive: weak=COUNT:3; checked=COUNT:3',
  'zero number: weak=TYPE_ERROR; checked=NUMERIC_OUTSIDE_RULE',
  'negative number: weak=TYPE_ERROR; checked=NUMERIC_OUTSIDE_RULE',
  'fraction number: weak=TYPE_ERROR; checked=NUMERIC_OUTSIDE_RULE',
  'infinite number: weak=TYPE_ERROR; checked=NUMERIC_OUTSIDE_RULE',
  'text label: weak=LABEL:CAMERA; checked=LABEL:CAMERA',
  'Local values only; API and browser NOT RUN',
];
function compile(source:string,root:string){
  mkdirSync(root,{recursive:true});const target=root+'/'+filename;writeFileSync(target,source,'utf8');
  const output=root+'/out/type_predicate_lab.js';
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
  test('TypeScript predicate contract is reachable from the exact reader index (scripts '+javaScriptEnabled+')',async({browser,baseURL})=>{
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
      expect(source).toContain('function weakCard(value: unknown): value is Card');
      const summary=example.locator('summary');
      expect((await summary.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await summary.press('Enter');
      await expect(example.locator('details')).toContainText('عرض 2.5 بعد تقريبه إلى 3 ليس كمية صحيحة');
      await expect(example.locator('details')).toContainText('هذا ليس إثباتًا أن القيمة الرياضية الأصلية كانت عددًا صحيحًا غير سالب');
      await page.evaluate(()=>document.documentElement.style.fontSize='32px');
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
      await page.evaluate(()=>document.documentElement.style.removeProperty('font-size'));
      await expect(example).toContainText('لم يُنفّذ API أو واجهة متصفح أو تحقق صلاحيات حقيقي');
      await expect(example).toContainText('نتيجة false ليست دائمًا النوع الآخر');
      await expect(example).toContainText('اختبر فرعي true وfalse');
      if(javaScriptEnabled){
        await context.grantPermissions(['clipboard-read','clipboard-write']);
        await example.getByRole('button',{name:'نسخ مختبر دالة تضييق النوع'}).press('Enter');
        await expect.poll(()=>page.evaluate(()=>navigator.clipboard.readText())).toBe(source);
      }
      await example.getByRole('link',{name:'ارجع لنفس المثال في فهرس الدرس'}).press('Enter');
      await expect(page.locator('#reader-example-index-link-'+id)).toBeFocused();
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }finally{await context.close();}
  });
}

test('strict TypeScript accepts inaccurate true and false branches but runtime checks reveal failures',async({page},testInfo)=>{
  await page.goto(route+'#'+id);
  const source=(await page.getByRole('region',{name:title,exact:true}).locator('pre.code-content code').textContent())!;
  const root=testInfo.outputPath('training');
  checkRun(source,root+'/base');
  const booleanOnly=source.replace('type Check = (value: unknown) => value is Card;', 'type Check = (value: unknown) => boolean;');
  expect(booleanOnly).not.toBe(source);
  const invalid=compile(booleanOnly,root+'/boolean-only');
  expect(invalid.result.status).not.toBe(0);
  expect(invalid.result.stdout+invalid.result.stderr).toContain('TS18046');
  expect(invalid.emitted).toBe(false);expect(invalid.runtime).toBeNull();
  const badFalseNarrowing=source.replace('function positiveGuard(value: string | number): value is number','function positiveGuard(value: string | number): boolean');
  expect(badFalseNarrowing).not.toBe(source);
  const compileFalse=compile(badFalseNarrowing,root+'/false-boolean');
  expect(compileFalse.result.status).not.toBe(0);
  expect(compileFalse.result.stdout+compileFalse.result.stderr).toContain('TS2339');
  expect(compileFalse.emitted).toBe(false);expect(compileFalse.runtime).toBeNull();
  for(const [name,from,to,marker] of [
    ['empty-id',' && value.id.length > 0','','Error: empty ID'],
    ['unsafe-and-fraction','Number.isSafeInteger(value.quantity) && ','','Error: fraction'],
    ['coerce-only','typeof value.quantity === "number" &&\n    Number.isSafeInteger(value.quantity) && value.quantity >= 0','Number.isSafeInteger(Number(value.quantity)) && Number(value.quantity) >= 0','Error: string number'],
    ['negative',' && value.quantity >= 0','','Error: negative'],
    ['positive-domain','return Number.isSafeInteger(value) && value > 0;','return Number.isSafeInteger(value) && value >= 0;','Error: zero number'],
    ['positive-guard','typeof value === "number" && Number.isSafeInteger(value) && value > 0','typeof value === "number"','Error: zero number'],
    ['reject-signed-zero','&& value.quantity >= 0','&& value.quantity >= 0 && !Object.is(value.quantity, -0)','Error: negative zero parsing evidence'],
  ] as const){
    const variant=source.replace(from,to);expect(variant).not.toBe(source);
    const bad=compile(variant,root+'/'+name);
    expect(bad.result.status,bad.result.stdout+bad.result.stderr).toBe(0);
    expect(bad.emitted).toBe(true);
    expect(bad.runtime?.status).not.toBe(0);
    expect(bad.runtime?.stderr).toContain(marker);
  }
});

test('TypeScript predicate contract source and correct revision reopen from a genuine offline saved lesson',async({page,context})=>{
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
  expect(await example.locator('pre.code-content code').textContent()).toBe(source);
  await example.locator('summary').press('Enter');
  await expect(example.locator('details')).toContainText('عرض 2.5 بعد تقريبه إلى 3 ليس كمية صحيحة');
  await expect(example.locator('details')).toContainText('هذا ليس إثباتًا أن القيمة الرياضية الأصلية كانت عددًا صحيحًا غير سالب');
  await expect(fresh.locator('.learning-activities')).toHaveAttribute('data-offline-content-version',String(getTopicLearningContent(slug)!.contentVersion));
  expect(await fresh.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
});

test('both archives retain the exact TypeScript predicate contract source, blank rubric and local return',async({page,browser},testInfo)=>{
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
      await expect(example).toContainText('عرض 2.5 بعد تقريبه إلى 3 ليس كمية صحيحة');
      expect(readFileSync(folder+'learning-summary.md','utf8')).toContain('دالة تضييق النوع ليست إثباتًا بذاتها');
      await expect(example).toContainText('هذا ليس إثباتًا أن القيمة الرياضية الأصلية كانت عددًا صحيحًا غير سالب');
      expect(readFileSync(folder+'learning-summary.md','utf8')).toContain('لا يمكن استرجاعها من Number وحده');
      expect(readFileSync(folder+'rubric-evidence-'+slug+'.md','utf8')).toContain('لم يُفحص بعد');
      checkRun(recovered,root+'/training');
      await example.getByRole('link',{name:'ارجع لنفس المثال في فهرس هذا الملف'}).press('Enter');
      await expect(entry).toBeFocused();
      expect(await reader.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }
    expect(network).toEqual([]);
  }finally{await context.close();}
});


test('the exact TypeScript practice filename reaches its source from both searches and is not a download',async({page})=>{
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
