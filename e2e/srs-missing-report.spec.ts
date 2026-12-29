import {expect,test} from '@playwright/test';
import {spawnSync} from 'node:child_process';
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {getTopicLearningContent} from '../src/lib/learningContent';

const slug='srs',route='/learn/'+slug,id='srs-missing-report-proof';
const title='مختبر قبول التقرير: صفر عمليات أم فترة لم تصل بياناتها؟';
const filename='srs_missing_report_lab.py';
const expected=[
  'mixed intervals=4 known=2 unknown=2 invalid=0 product-test=not-run',
  'all-zero intervals=4 known=4 unknown=0 invalid=0 product-test=not-run',
  'all-missing intervals=4 known=0 unknown=4 invalid=0 product-test=not-run',
  'unavailable intervals=4 known=0 unknown=4 invalid=0 product-test=not-run',
  'invalid-reading intervals=4 known=1 unknown=3 invalid=3 product-test=not-run',
  'invalid-and-unavailable intervals=4 known=1 unknown=3 invalid=2 product-test=not-run',
];
function run(source:string,root:string){
  mkdirSync(root,{recursive:true});
  const target=root+'/'+filename;
  writeFileSync(target,source,'utf8');
  return spawnSync('python3',[target],{cwd:root,encoding:'utf8',timeout:5000,env:{NODE_ENV:'test',PATH:process.env.PATH!,HOME:root,PYTHONNOUSERSITE:'1'}});
}
function checkRun(source:string,root:string){
  const result=run(source,root);
  expect(result.status,result.stderr).toBe(0);
  expect(result.stderr).toBe('');
  expect(result.stdout.trim().split('\n')).toEqual(expected);
}
for(const javaScriptEnabled of [true,false]){
  test('SRS missing report is reachable from the exact reader index (scripts '+javaScriptEnabled+')',async({browser,baseURL})=>{
    const context=await browser.newContext({baseURL,javaScriptEnabled,viewport:{width:320,height:800}});
    try{
      const page=await context.newPage();
      await page.goto(route);
      const index=page.locator('#reader-example-index');
      await index.press('Enter');
      await index.locator('..').getByRole('link',{name:title,exact:true}).press('Enter');
      await expect(page).toHaveURL(route+'#'+id);
      const example=page.getByRole('region',{name:title,exact:true});
      await expect(example.getByRole('heading')).toBeFocused();
      const source=(await example.locator('pre code').textContent())!;
      expect(source).toContain('assert screen(rows) == expected_screen');
      const summary=example.locator('summary');
      expect((await summary.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await summary.press('Enter');
      await expect(example.locator('details')).toContainText('وليست أربعة أصفار');
      await expect(example).toContainText('لا يثبت وصول بيانات الإنتاج');
      await expect(example).toContainText('10: Unknown · INVALID');
      await expect(example).toContainText('10,INVALID,');
      await expect(example).toContainText('عدد invalid جزء من unknown');
      await expect(example.getByRole('link',{name:'راجع قيود نوع القيمة وتخزينها'})).toHaveAttribute('href','/learn/relational-erd-design#erd-quantity-storage-proof');
      await page.evaluate(()=>document.documentElement.style.fontSize='32px');
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
      await page.evaluate(()=>document.documentElement.style.removeProperty('font-size'));
      if(javaScriptEnabled){
        await context.grantPermissions(['clipboard-read','clipboard-write']);
        await example.getByRole('button',{name:'نسخ مختبر التقرير الناقص'}).press('Enter');
        await expect.poll(()=>page.evaluate(()=>navigator.clipboard.readText())).toBe(source);
      }
      await example.getByRole('link',{name:'ارجع لنفس المثال في فهرس الدرس'}).press('Enter');
      await expect(page.locator('#reader-example-index-link-'+id)).toBeFocused();
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }finally{await context.close();}
  });
}

test('exact SRS missing report source preserves zero and missing intervals in both outputs and detects invalid counts and seven changed rules',async({page},testInfo)=>{
  await page.goto(route+'#'+id);
  const source=(await page.getByRole('region',{name:title,exact:true}).locator('pre code').textContent())!;
  const root=testInfo.outputPath('training');
  checkRun(source,root);
  for(const [name,from,to,marker] of [
    ['zero-as-missing','readings[slot] is None','not readings[slot]', "AssertionError: ('mixed', 'screen')"],
    ['omit-interval','rows.append((slot, "MISSING", None))','continue',"AssertionError: ('mixed', 'screen')"],
    ['export-zero','"" if value is None else str(value)','str(value or 0)',"AssertionError: ('mixed', 'export')"],
    ['screen-zero','"Unknown" if value is None else str(value)','"0" if value is None else str(value)',"AssertionError: ('mixed', 'screen')"],
    ['negative-measured','type(readings[slot]) is not int or readings[slot] < 0','type(readings[slot]) is not int',"AssertionError: ('invalid-reading', 'screen')"],
    ['bool-as-int','type(readings[slot]) is not int','not isinstance(readings[slot], int)',"AssertionError: ('invalid-reading', 'screen')"],
    ['invalid-as-unavailable','rows.append((slot, "INVALID", None))','rows.append((slot, "UNAVAILABLE", None))',"AssertionError: ('invalid-reading', 'screen')"],
  ] as const){
    const variant=source.replace(from,to);
    expect(variant).not.toBe(source);
    const rejected=run(variant,root+'/'+name);
    expect(rejected.status).not.toBe(0);
    expect(rejected.stderr).toContain(marker);
  }
});

test('SRS missing report source and correct revision reopen from a genuine offline saved lesson',async({page,context},testInfo)=>{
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
  await expect(example.getByRole('heading')).toBeFocused();
  const recovered=(await example.locator('pre code').textContent())!;
  expect(recovered).toBe(source);checkRun(recovered,testInfo.outputPath('offline-training'));
  await example.locator('summary').press('Enter');
  await expect(example.locator('details')).toContainText('وليست أربعة أصفار');
  await expect(example).toContainText('عدد invalid جزء من unknown');
  await expect(fresh.locator('.learning-activities')).toHaveAttribute('data-offline-content-version',String(getTopicLearningContent(slug)!.contentVersion));
  expect(await fresh.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
});

test('both archives retain the exact SRS missing report source, blank rubric and local return',async({page,browser},testInfo)=>{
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
      await expect(example.getByRole('heading')).toBeFocused();
      const recovered=(await example.locator('pre code').textContent())!;
      expect(recovered).toBe(source);
      await example.locator(':scope > details > summary').press('Enter');
      await expect(example).toContainText('وليست أربعة أصفار');
      await expect(example).toContainText('10: Unknown · INVALID');
      await example.getByRole('link',{name:'راجع قيود نوع القيمة وتخزينها'}).press('Enter');
      await expect(reader.locator('#erd-quantity-storage-proof')).toBeFocused();
      await reader.goBack();await expect(example.getByRole('heading')).toBeVisible();
      expect(readFileSync(folder+'learning-summary.md','utf8')).toContain('ولا تعامل البيانات المفقودة كصفر');
      expect(readFileSync(folder+'rubric-evidence-'+slug+'.md','utf8')).toContain('لم يُفحص بعد');
      checkRun(recovered,root+'/training');
      await example.getByRole('link',{name:'ارجع لنفس المثال في فهرس هذا الملف'}).press('Enter');
      await expect(entry).toBeFocused();
      expect(await reader.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }
    expect(network).toEqual([]);
  }finally{await context.close();}
});
