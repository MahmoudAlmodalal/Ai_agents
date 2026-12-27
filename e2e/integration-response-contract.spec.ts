import { expect,test } from '@playwright/test';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { getTopicLearningContent } from '../src/lib/learningContent';

const slug='frontend-backend-integration',route='/learn/'+slug;
const id='integration-response-contract-proof';
const title='مختبر HTTP: رجع 200، بس هل هو السجل اللي طلبناه؟';
const run=(source:string)=>spawnSync(process.execPath,['--input-type=module'],{
  input:source,env:{NODE_ENV:'test',PATH:process.env.PATH!},encoding:'utf8',timeout:15000,
});
function verify(source:string){
  const actual=run(source);
  expect(actual.status,actual.stderr).toBe(0);
  expect(actual.stderr).toBe('');
  expect(actual.stdout.trim().split('\n')).toEqual([
    'default follow: /redirect-html -> /login 200',
    'default follow: /redirect-json -> /extra 200',
    '/zero: ready 0',
    '/extra: ready 2',
    '/other: IDENTITY',
    '/string: SHAPE',
    '/negative: SHAPE',
    '/fractional-count: SHAPE',
    '/unsafe-count: SHAPE',
    '/missing-count: SHAPE',
    '/long-numeric-id: SHAPE',
    '/long-wrong-text-id: IDENTITY',
    '/long-correct-text-id: ready 2',
    '/array: SHAPE',
    '/plain: MEDIA',
    '/login: MEDIA',
    '/bad: BODY_UNREADABLE',
    '/no-content: HTTP_204',
    '/missing: HTTP_404',
    '/redirect-html: FETCH_FAILED',
    '/redirect-json: FETCH_FAILED',
    'Actual loopback GET only; project API, browser CORS and storage NOT RUN',
  ]);
  for(const [before,after,diagnostic] of [
    ['redirect: "error"','redirect: "follow"','/redirect-html'],
    ['if (data.id !== expectedId)','if (false)','/other'],
    ['!Number.isSafeInteger(data.availableCount)','false','/string'],
    ['!Number.isSafeInteger(data.availableCount)','!Number.isInteger(data.availableCount)','/unsafe-count'],
    ['typeof data.id !== "string"','false','/long-numeric-id'],
    ['if (data.id !== expectedId)','if (data.id !== expectedId && Number(data.id) !== Number(expectedId))','/long-wrong-text-id'],
    ['data.availableCount < 0','data.availableCount < -1','/negative'],
    ['data.availableCount < 0','data.availableCount < 1','/zero'],
    ['if (media !== "application/json")','if (false)','/plain'],
    ['item: { id: data.id, availableCount: data.availableCount }','item: data','/extra'],
  ]){
    const changed=source.replace(before,after);
    expect(changed).not.toBe(source);
    const rejected=run(changed);
    expect(rejected.status).not.toBe(0);
    expect(rejected.stderr).toContain(diagnostic);
  }
}

for(const javaScriptEnabled of [true,false]){
  test('actual integration response contract rejects wrong resource and redirect scripts '+javaScriptEnabled,async({browser,baseURL})=>{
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
      await expect(lab.locator('details')).toContainText('سجل الخادم يثبت وصول المسار الأول فقط');
      await expect(lab.locator('details')).toContainText('لا تخلط الصفر بالفشل');
      await expect(lab.locator('details')).toContainText('لا تحوّل المعرّف إلى Number للمقارنة');
      await expect(lab).toContainText('ليس إثباتًا أن كل صيغة رقمية في JSON الخام تحافظ على الدقة');
      await expect(lab).toContainText('ليس اختبارًا لواجهة React');
      if(javaScriptEnabled){
        await context.grantPermissions(['clipboard-read','clipboard-write']);
        await lab.getByRole('button',{name:'نسخ مختبر عقد رد القراءة'}).press('Enter');
        await expect.poll(()=>page.evaluate(()=>navigator.clipboard.readText())).toBe(source);
      }
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس الدرس'}).press('Enter');
      await expect(page.locator('#reader-example-index-link-'+id)).toBeFocused();
      await lab.getByRole('link',{name:'راجع عقد نوع محتوى الطلب في الدرس 40'}).press('Enter');
      await expect(page).toHaveURL('/learn/backend-architecture-api-contracts#api-http-media-proof');
      await expect(page.locator('#api-http-media-proof')).toBeFocused();
      await page.goto(route+'#'+id);
      await page.getByRole('link',{name:'راجع لماذا يفقد JavaScript دقة بعض المعرّفات'}).press('Enter');
      await expect(page).toHaveURL('/learn/backend-architecture-api-contracts#api-json-id-precision-proof');
      await expect(page.locator('#api-json-id-precision-proof')).toBeFocused();
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }finally{await context.close();}
  });
}

test('a genuine cached integration reader preserves the response contract source, caveat and authoritative version',async({page,context})=>{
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
  await cdp.send('Network.enable');await cdp.send('Network.setCacheDisabled',{cacheDisabled:true});
  await page.close();await context.setOffline(true);
  expect((await fresh.goto(route+'#'+id))?.fromServiceWorker()).toBe(true);
  const lab=fresh.getByRole('region',{name:title,exact:true});
  await expect(lab.getByRole('heading')).toBeFocused();
  expect(await lab.locator('pre code').textContent()).toBe(source);
  await lab.locator('summary').press('Enter');
  await expect(lab.locator('details')).toContainText('سجل الخادم يثبت وصول المسار الأول فقط');
  await expect(lab.locator('details')).toContainText('لا تحوّل المعرّف إلى Number للمقارنة');
  await expect(fresh.locator('.learning-activities')).toHaveAttribute('data-offline-content-version',String(getTopicLearningContent(slug)!.contentVersion));
  expect(await fresh.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
});

test('both extracted ZIPs retain exact integration response contract source and blank evidence, separate from project tests',async({page,browser},testInfo)=>{
  await page.goto(route+'#'+id);
  const source=(await page.getByRole('region',{name:title,exact:true}).locator('pre code').textContent())!;
  await page.goto('/dashboard');
  await expect(page.getByTestId('archive-readiness')).toContainText('الحزمتان جاهزتان للتجهيز',{timeout:30000});
  const context=await browser.newContext({offline:true,javaScriptEnabled:false,viewport:{width:320,height:800}});
  try{
    const reader=await context.newPage(),network:string[]=[];
    reader.on('request',r=>{if(/^https?:/.test(r.url()))network.push(r.url());});
    for(const [label,kind] of [['تنزيل مواد المسار فقط','materials'],['تنزيل الحزمة مع سجلاتي','personal']] as const){
      const [file]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:label,exact:true}).press('Enter')]);
      const root=testInfo.outputPath(kind);
      const unzip=spawnSync('python3',['-m','zipfile','-e',await file.path(),root],{encoding:'utf8'});
      expect(unzip.status,unzip.stderr).toBe(0);
      const folder=root+'/course/topics/'+slug+'/';
      await reader.goto(pathToFileURL(folder+'lesson.html').href);
      const entry=reader.locator('#archive-example-link-'+id);
      await expect(entry.locator('..').locator('[data-example-code-filename]')).toHaveText('response_contract_lab.mjs');
      await entry.press('Enter');
      const lab=reader.getByRole('region',{name:title,exact:true});
      await expect(lab.getByRole('heading')).toBeFocused();
      const actual=(await lab.locator('pre code').textContent())!;
      expect(actual).toBe(source);
      verify(actual);
      await lab.locator(':scope > details > summary').press('Enter');
      await expect(lab).toContainText('سجل الخادم يثبت وصول المسار الأول فقط');
      expect(readFileSync(folder+'learning-summary.md','utf8')).toContain('لا تقارن المعرّفات بتحويلها إلى Number');
      await expect(lab).toContainText('لا تحوّل المعرّف إلى Number للمقارنة');
      expect(readFileSync(folder+'rubric-evidence-'+slug+'.md','utf8')).toContain('لم يُفحص بعد');
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس هذا الملف'}).press('Enter');
      await expect(entry).toBeFocused();
      expect(await reader.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }
    expect(network).toEqual([]);
  }finally{await context.close();}
});
