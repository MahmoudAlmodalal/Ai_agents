import { expect, test } from '@playwright/test';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import {getTopicLearningContent} from '../src/lib/learningContent';

const slug='redis-optional-infrastructure';
const route='/learn/'+slug;
const id='cache-schema-version-proof';
const title='مختبر Cache: شو بصير للمخبأ القديم لما يتغيّر عقد الرد؟';
function run(source:string){
  return spawnSync('python3',['-I','-B','-c',source],{
    env:{NODE_ENV:'test',PATH:process.env.PATH!},encoding:'utf8',timeout:5000,
  });
}
function verify(source:string){
  const base=run(source);
  expect(base.status,base.stderr).toBe(0);
  expect(base.stderr).toBe('');
  expect(base.stdout.trim().split('\n')).toEqual([
    'A: v2 reads 3, then hit 3; v1 still separate',
    'B: incompatible value -> source -> hit 4',
    'C: incompatible value -> source -> hit 5',
    'D: incompatible value -> source -> hit 6',
    'E: incompatible value -> source -> hit 7',
    'F: hit zero; G: unknown, then source 8 and hit 8',
    'H: invalid shape -> source -> hit 9',
    'I: invalid shape -> source -> hit 10',
    'J: invalid shape -> source -> hit 11',
    'K: invalid shape -> source -> hit 12',
    'L: invalid shape -> source -> hit 13',
    'M: invalid shape -> source -> hit 0',
    'N: invalid shape -> source -> hit 0',
    'source reads=14; no production cache cleared',
    'Local cache and source fixtures only; Redis, DB and rollout NOT RUN',
  ]);
  for(const [before,after,diagnostic] of [
    ['return ("public-catalog", version, item_id)','return ("public-catalog", item_id)','preserve old namespace'],
    ['row["schema"] != 2 or\n            ','','B invalid'],
    [' or\n            row["id"] != item_id','','C invalid'],
    ['type(quantity) is not int','not isinstance(quantity,int)','E invalid'],
    ['return "UNKNOWN", None','return "HIT", 0','unavailable source'],
    ['if quantity is not None:','if quantity:','valid zero'],
    ['json.loads(raw, object_pairs_hook=unique_fields)','json.loads(raw)','H invalid'],
    ['type(row["schema"]) is not int or ','','K invalid'],
    ['if type(raw) is not str:\n        return None','if False:\n        return None','TypeError'],
    [' or quantity < 0','','M invalid'],
  ]){
    const changed=source.replace(before,after);
    expect(changed).not.toBe(source);
    const bad=run(changed);
    expect(bad.status).not.toBe(0);
    expect(bad.stderr).toContain(diagnostic);
  }
}
for(const javaScriptEnabled of [true,false]){
  test('actual cache fixture distinguishes key version, value schema and unavailable source scripts '+javaScriptEnabled,async({browser,baseURL})=>{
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
      await expect(lab.locator('details')).toContainText('المفتاح القديم يبقى دون مسح');
      await expect(lab.locator('details')).toContainText('مجهولًا لا صفرًا ولا القيمة القديمة');
      await expect(lab.locator('details')).toContainText('حتى لو آخر قيمة تطابق المتوقع');
      await expect(lab.locator('details')).toContainText('الإصدار 2.0 ليس العدد الصحيح 2');
      await expect(lab).toContainText('لم يُنفّذ Redis أو قاعدة أو نشر أو تزامن');
      if(javaScriptEnabled){
        await context.grantPermissions(['clipboard-read','clipboard-write']);
        await lab.getByRole('button',{name:'نسخ مختبر توافق إصدار المخبأ'}).press('Enter');
        await expect.poll(()=>page.evaluate(()=>navigator.clipboard.readText())).toBe(source);
      }
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس الدرس'}).press('Enter');
      await expect(page.locator('#reader-example-index-link-'+id)).toBeFocused();
      await lab.getByRole('link',{name:'راجع عوامل الرد في مفتاح المخبأ'}).press('Enter');
      await expect(page.locator('#cache-filter-key-proof')).toBeFocused();
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }finally{await context.close();}
  });
}
test('both actual extracted ZIPs preserve exact cache schema fixture and limitations',async({page,browser},testInfo)=>{
  await page.goto(route+'#'+id);
  const source=(await page.getByRole('region',{name:title,exact:true}).locator('pre code').textContent())!;
  await page.goto('/dashboard');
  await expect(page.getByTestId('archive-readiness')).toContainText('الحزمتان جاهزتان للتجهيز',{timeout:30000});
  const context=await browser.newContext({offline:true,javaScriptEnabled:false,viewport:{width:320,height:800}});
  try{
    const reader=await context.newPage(), network:string[]=[];
    reader.on('request',r=>{if(/^https?:/.test(r.url()))network.push(r.url());});
    for(const [label,kind] of [['تنزيل مواد المسار فقط','materials'],['تنزيل الحزمة مع سجلاتي','personal']] as const){
      const [file]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:label,exact:true}).press('Enter')]);
      const root=testInfo.outputPath(kind);
      const unpack=spawnSync('python3',['-m','zipfile','-e',await file.path(),root],{encoding:'utf8'});
      expect(unpack.status,unpack.stderr).toBe(0);
      const folder=root+'/course/topics/'+slug+'/';
      await reader.goto(pathToFileURL(folder+'lesson.html').href);
      const entry=reader.locator('#archive-example-link-'+id);
      await entry.press('Enter');
      const lab=reader.getByRole('region',{name:title,exact:true});
      await expect(lab.getByRole('heading')).toBeFocused();
      const actual=(await lab.locator('pre code').textContent())!;
      expect(actual).toBe(source);
      verify(actual);
      await lab.locator(':scope > details > summary').press('Enter');
      await expect(lab).toContainText('مجهولًا لا صفرًا ولا القيمة القديمة');
      await expect(lab).toContainText('حتى لو آخر قيمة تطابق المتوقع');
      expect(readFileSync(folder+'learning-summary.md','utf8')).toContain('توافق شكل الرد مع إصدار المخبأ');
      expect(readFileSync(folder+'rubric-evidence-'+slug+'.md','utf8')).toContain('لم يُفحص بعد');
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس هذا الملف'}).press('Enter');
      await expect(entry).toBeFocused();
      expect(await reader.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
      expect(network).toEqual([]);
    }
  }finally{await context.close();}
});

test('genuine saved cache lesson keeps schema version source and authoritative version offline',async({page,context})=>{
  await page.setViewportSize({width:320,height:800});
  await page.goto(route+'#'+id);
  const source=(await page.getByRole('region',{name:title,exact:true}).locator('pre code').textContent())!;
  await expect.poll(()=>page.evaluate(()=>Boolean(navigator.serviceWorker?.controller)),{timeout:20000}).toBe(true);
  await page.getByRole('button',{name:'حفظ للمطالعة بدون إنترنت',exact:true}).click();
  const saved=page.getByRole('button',{name:'إزالة النسخة المحفوظة بدون إنترنت',exact:true});
  const error=page.locator('[aria-label="أدوات قراءة الموضوع"]').getByRole('alert');
  await expect(saved.or(error)).toBeVisible({timeout:90000});
  if(await error.isVisible())throw Error(await error.innerText());
  const fresh=await context.newPage();
  await fresh.setViewportSize({width:320,height:800});
  const cdp=await context.newCDPSession(fresh);
  await cdp.send('Network.enable');
  await cdp.send('Network.setCacheDisabled',{cacheDisabled:true});
  await page.close();
  await context.setOffline(true);
  expect((await fresh.goto(route+'#'+id))?.fromServiceWorker()).toBe(true);
  const lab=fresh.getByRole('region',{name:title,exact:true});
  await expect(lab.getByRole('heading')).toBeFocused();
  expect(await lab.locator('pre code').textContent()).toBe(source);
  verify((await lab.locator('pre code').textContent())!);
  await lab.locator('summary').press('Enter');
  await expect(lab.locator('details')).toContainText('مجهولًا لا صفرًا ولا القيمة القديمة');
  await expect(fresh.locator('.learning-activities')).toHaveAttribute('data-offline-content-version',String(getTopicLearningContent(slug)!.contentVersion));
  expect(await fresh.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
});

test('the exact cache practice filename reaches its source from both searches and is not a download',async({page})=>{
  await page.setViewportSize({width:320,height:800});
  for(const [url,label,selector] of [
    ['/learn/examples','بحث أمثلة وأقسام الشرح','a[data-example-result]'],
    ['/learn/training-files','بحث أسماء ملفات التدريب','a[data-training-code-result]'],
  ] as const){
    await page.goto(url);
    const search=page.getByRole('search',{name:label});
    const field=search.getByRole('searchbox');
    await field.fill("cache_schema_version_lab.py");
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
