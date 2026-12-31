import { expect,test } from '@playwright/test';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { getTopicLearningContent } from '../src/lib/learningContent';

const slug='backend-architecture-api-contracts',route='/learn/'+slug;
const id='api-http-media-proof';
const title='مختبر HTTP: نفس جسم الطلب، ليش مرة 200 ومرة 415؟';
const run=(source:string)=>spawnSync(process.execPath,['--input-type=module'],{
  input:source,env:{NODE_ENV:'test',PATH:process.env.PATH!},encoding:'utf8',timeout:15000,
});
function verify(source:string){
  const actual=run(source);
  expect(actual.status,actual.stderr).toBe(0);
  expect(actual.stderr).toBe('');
  expect(actual.stdout.trim().split('\n')).toEqual([
    'JSON: 200 PREVIEW',
    'UTF-8 label: 200 PREVIEW',
    'plain text: 415 MEDIA_TYPE',
    'missing type: 415 MEDIA_TYPE',
    'prefix only: 415 MEDIA_TYPE',
    'other charset: 415 MEDIA_TYPE',
    'bad syntax: 400 BAD_JSON',
    'bad UTF-8: 400 BAD_JSON',
    'wrong type: 422 INVALID_FIELDS',
    'zero: 422 INVALID_FIELDS',
    'extra: 422 INVALID_FIELDS',
    '128 bytes: 200 PREVIEW',
    '129 bytes: 413 BODY_TOO_LARGE',
    'gzip declared: 415 CONTENT_CODING',
    'gzip not declared: 400 BAD_JSON',
    'plain JSON labeled gzip: 415 CONTENT_CODING',
    'identity declared: 415 CONTENT_CODING',
    'Actual loopback HTTP; preview only; database and project API NOT RUN',
  ]);
  for(const [before,after,diagnostic] of [
    ['if (!supportsMedia(req.headers["content-type"]))','if (false)','plain text status'],
    ['parts[0] === "application/json"','parts[0].startsWith("application/json")','prefix only status'],
    ['fatal: true','fatal: false','bad UTF-8 status'],
    ['reply(res, 422','reply(res, 400','wrong type status'],
    ['if (size > LIMIT)','if (false)','129 bytes status'],
    ['data.quantity < 1','data.quantity < 0','zero status'],
    ['if (req.headers["content-encoding"] !== undefined)','if (false)','gzip declared status'],
    ['{ code: "CONTENT_CODING" }','{ code: "MEDIA_TYPE" }','gzip declared body'],
    ['const compressed = gzipSync(Buffer.from(valid));','const compressed = Buffer.from(valid);','gzip not declared status'],
  ]){
    const changed=source.replace(before,after);
    expect(changed).not.toBe(source);
    const rejected=run(changed);
    expect(rejected.status).not.toBe(0);
    expect(rejected.stderr).toContain(diagnostic);
  }
}

for(const javaScriptEnabled of [true,false]){
  test('actual HTTP media contract separates type syntax fields and size scripts '+javaScriptEnabled,async({browser,baseURL})=>{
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
      await expect(lab.locator('details')).toContainText('مجرد بداية الاسم بـ application/json لا تكفي');
      await expect(lab.locator('details')).toContainText('الحد بالبايت لا عدد حروف النص');
      await expect(lab.locator('details')).toContainText('ترميز المحارف UTF-8 ليس Content-Encoding');
      await expect(lab).toContainText('لم نفحص مصادقة أو API حقيقي');
      if(javaScriptEnabled){
        await context.grantPermissions(['clipboard-read','clipboard-write']);
        await lab.getByRole('button',{name:'نسخ مختبر نوع محتوى HTTP'}).press('Enter');
        await expect.poll(()=>page.evaluate(()=>navigator.clipboard.readText())).toBe(source);
      }
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس الدرس'}).press('Enter');
      await expect(page.locator('#reader-example-index-link-'+id)).toBeFocused();
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
      await page.evaluate(()=>{document.documentElement.style.fontSize='32px';});
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }finally{await context.close();}
  });
}

test('a genuine cached API reader preserves the media contract source, caveat and authoritative version',async({page,context})=>{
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
  await expect(lab.locator('details')).toContainText('الحد بالبايت لا عدد حروف النص');
      await expect(lab.locator('details')).toContainText('ترميز المحارف UTF-8 ليس Content-Encoding');
  await expect(fresh.locator('.learning-activities')).toHaveAttribute('data-offline-content-version',String(getTopicLearningContent(slug)!.contentVersion));
  expect(await fresh.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
});

test('both extracted ZIPs retain exact HTTP media source and blank evidence, separate from project API tests',async({page,browser},testInfo)=>{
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
      await expect(entry.locator('..').locator('[data-example-code-filename]')).toHaveText('http_media_contract_lab.mjs');
      await entry.press('Enter');
      const lab=reader.getByRole('region',{name:title,exact:true});
      await expect(lab.getByRole('heading')).toBeFocused();
      const actual=(await lab.locator('pre code').textContent())!;
      expect(actual).toBe(source);
      verify(actual);
      await lab.locator(':scope > details > summary').press('Enter');
      await expect(lab).toContainText('الحد بالبايت لا عدد حروف النص');
      await expect(lab).toContainText('ترميز المحارف UTF-8 ليس Content-Encoding');
      expect(readFileSync(folder+'learning-summary.md','utf8')).toContain('مختبر نوع محتوى HTTP');
      expect(readFileSync(folder+'rubric-evidence-'+slug+'.md','utf8')).toContain('لم يُفحص بعد');
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس هذا الملف'}).press('Enter');
      await expect(entry).toBeFocused();
      expect(await reader.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }
    expect(network).toEqual([]);
  }finally{await context.close();}
});
