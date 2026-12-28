import { expect, test } from '@playwright/test';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import {getTopicLearningContent} from '../src/lib/learningContent';

const slug='backend-architecture-api-contracts';
const route='/learn/'+slug;
const id='api-json-nonfinite-patch-proof';
const title='مختبر JSON: حسبت رقمًا غير صالح، ليش جسم التعديل صار null؟';
function run(source:string){
  return spawnSync(process.execPath,['--input-type=module','-e',source],{
    env:{NODE_ENV:'test',PATH:process.env.PATH!},encoding:'utf8',timeout:5000,
  });
}
function verify(source:string){
  const base=run(source);
  expect(base.status,base.stderr).toBe(0);
  expect(base.stderr).toBe('');
  expect(base.stdout.trim().split('\n')).toEqual([
    'NaN unsafe bytes: {"limit":null}',
    'positive infinity unsafe bytes: {"limit":null}',
    'negative infinity unsafe bytes: {"limit":null}',
    'explicit null unsafe bytes: {"limit":null}',
    '1e400 parses to Infinity; literal NaN is invalid JSON',
    'keep: READY; {}',
    'clear: READY; {"limit":null}',
    'zero: READY; {"limit":0}',
    'decimal: READY; {"limit":2.5}',
    'NaN: REJECTED; no body',
    'overflow: REJECTED; no body',
    'negative infinity: REJECTED; no body',
    'set null: REJECTED; no body',
    'missing set: REJECTED; no body',
    'empty text: REJECTED; no body',
    'numeric text: REJECTED; no body',
    'out of range: REJECTED; no body',
    'negative: REJECTED; no body',
    'unknown intent: REJECTED; no body',
    'Local JSON preview only; HTTP, database and storage NOT RUN',
  ]);
  for(const [before,after,diagnostic] of [
    ['!Number.isFinite(value) || ','','NaN'],
    ['value < 0 || value > 100','false','out of range'],
    ['return { state: "REJECTED", body: null };',`return { state: "READY", body: '{"limit":null}' };`,'NaN'],
    ['intent !== "set" || ','','unknown intent'],
  ]){
    const changed=source.replace(before,after);
    expect(changed).not.toBe(source);
    const bad=run(changed);
    expect(bad.status).not.toBe(0);
    expect(bad.stderr).toContain(diagnostic);
  }
}
for(const javaScriptEnabled of [true,false]){
  test('actual JSON bytes distinguish non-finite values from explicit clear intent scripts '+javaScriptEnabled,async({browser,baseURL})=>{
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
      await expect(lab.locator('details')).toContainText('لا يستطيع خادم يستقبل هذه البايتات وحدها استعادة نية الواجهة الأصلية');
      await expect(lab.locator('details')).toContainText('يُرفض بلا جسم');
      await expect(lab).toContainText('لم يُنفّذ HTTP أو قاعدة بيانات أو حفظ فعلي');
      if(javaScriptEnabled){
        await context.grantPermissions(['clipboard-read','clipboard-write']);
        await lab.getByRole('button',{name:'نسخ مختبر الأعداد غير المنتهية في JSON'}).press('Enter');
        await expect.poll(()=>page.evaluate(()=>navigator.clipboard.readText())).toBe(source);
      }
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس الدرس'}).press('Enter');
      await expect(page.locator('#reader-example-index-link-'+id)).toBeFocused();
      await lab.getByRole('link',{name:'راجع فحص جسم JSON الخام'}).press('Enter');
      await expect(page.locator('#api-request-contract-proof')).toBeFocused();
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
      await lab.getByRole('link',{name:'راجع عقد الحقل الاختياري في TypeScript'}).press('Enter');
      await expect(page).toHaveURL('/learn/typescript-types#ts-optional-patch-proof');
      await expect(page.locator('#ts-optional-patch-proof')).toBeFocused();
    }finally{await context.close();}
  });
}
test('both actual extracted ZIPs preserve exact JSON nonfinite patch fixture and limitations',async({page,browser},testInfo)=>{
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
      await expect(lab).toContainText('يُرفض بلا جسم');
      expect(readFileSync(folder+'learning-summary.md','utf8')).toContain('NaN وInfinity و-Infinity تتحول إلى null');
      expect(readFileSync(folder+'rubric-evidence-'+slug+'.md','utf8')).toContain('لم يُفحص بعد');
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس هذا الملف'}).press('Enter');
      await expect(entry).toBeFocused();
      expect(await reader.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
      expect(network).toEqual([]);
    }
  }finally{await context.close();}
});

test('genuine saved API lesson keeps finite JSON source and authoritative version offline',async({page,context})=>{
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
  await lab.locator('summary').press('Enter');
  await expect(lab.locator('details')).toContainText('يُرفض بلا جسم');
  await expect(fresh.locator('.learning-activities')).toHaveAttribute('data-offline-content-version',String(getTopicLearningContent(slug)!.contentVersion));
  expect(await fresh.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
});
