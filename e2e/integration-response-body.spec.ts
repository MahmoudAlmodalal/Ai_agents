import { expect,test } from '@playwright/test';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { getTopicLearningContent } from '../src/lib/learningContent';

const slug='frontend-backend-integration',route='/learn/'+slug;
const id='integration-response-body-proof';
const title='مختبر HTTP: وصل 200 لكن جسم الرد ما اكتمل';
const run=(source:string)=>spawnSync(process.execPath,['--input-type=module'],{
  input:source,env:{NODE_ENV:'test',PATH:process.env.PATH!},encoding:'utf8',timeout:15000,
});
function verify(source:string){
  const actual=run(source);
  expect(actual.status,actual.stderr).toBe(0);
  expect(actual.stderr).toBe('');
  expect(actual.stdout.trim().split('\n')).toEqual([
    'text(): same valid JSON string from different bytes',
    '/complete {"stage":"READY","status":200,"id":"BH-01","count":0}',
    '/invalid {"stage":"INVALID_JSON","status":200}',
    '/incomplete {"stage":"BODY_FAILED","status":200}',
    '/no-headers {"stage":"FETCH_FAILED","status":null}',
    '/invalid-utf8 {"stage":"ENCODING_FAILED","status":200}',
    '/literal-replacement {"stage":"READY","status":200,"id":"BH-01","count":0,"note":"A�B"}',
    'failed json(): bodyUsed=true; text() and late clone reject',
    'early clone: second consumer sees the same invalid text, no extra GET',
    'read once: captured text survives parse failure; 11 GET total',
    'exact byte budget: READY 64 bytes',
    'chunked no Content-Length: 40 + 25 bytes, TOO_LARGE',
    'Unicode characters below budget, UTF-8 bytes above: TOO_LARGE',
    'gzip Content-Length below budget, decoded bytes above: TOO_LARGE',
    '15 GET total; bounded reads do not retry',
    '/caller-complete {"stage":"READY","status":200,"id":"BH-01","count":0}',
    '/caller-abort {"stage":"BODY_CANCELLED","status":200}',
    '17 GET total; caller cancellation kept status, did not publish or retry',
    'Actual loopback reads only; project API and storage NOT RUN',
  ]);
  for(const [before,after,diagnostic] of [
    ['return { stage: "BODY_FAILED", status };','return { stage: "READY", status, id: "BH-01", count: 0 };','/incomplete'],
    ['return { stage: "INVALID_JSON", status };','return { stage: "BODY_FAILED", status };','/invalid'],
    ['return { stage: "FETCH_FAILED", status: null };','return { stage: "FETCH_FAILED", status: 0 };','/no-headers'],
    ['new TextDecoder("utf-8", { fatal: true })','new TextDecoder("utf-8", { fatal: false })','/invalid-utf8'],
    ['if (status !== 200 || !item || item.id !== "BH-01" ||','if (raw.includes(String.fromCodePoint(0xfffd)) || status !== 200 || !item || item.id !== "BH-01" ||','/literal-replacement'],
    ['Buffer.from([0xff]),','Buffer.from(String.fromCodePoint(0xfffd)),','AssertionError'],
    ['const duplicate = original.clone();','const duplicate = original;','AssertionError'],
    ['await assert.rejects(consumed.text(), { name: "TypeError" });','assert.equal(await consumed.text(), "{");','TypeError'],
    ['assert.throws(() => consumed.clone(), { name: "TypeError" });','assert.doesNotThrow(() => consumed.clone());','AssertionError'],
    ['const capturedText = new TextDecoder("utf-8", { fatal: true }).decode(capturedBytes);','const capturedText = await readOnce.text();','TypeError'],
    ['total + value.byteLength > budget','total + value.byteLength >= budget','AssertionError'],
    ['total + value.byteLength > budget','value.byteLength > budget','AssertionError'],
    ['total + value.byteLength > budget','Number(headerLength) > budget','AssertionError'],
    ['total + value.byteLength > budget','total + value.byteLength > budget && coding !== "gzip"','AssertionError'],
    ['if (path === "/caller-abort") caller.abort();','if (path === "/caller-abort") callerPending.end(" ");','AssertionError'],
    ['return { stage: "BODY_CANCELLED", status };','return { stage: "BODY_CANCELLED", status: null };','AssertionError'],
    ['const reading = consume();','published.push({ id: "BH-01", availableCount: 0 }); const reading = consume();','AssertionError'],


  ]){
    const changed=source.replace(before,after);
    expect(changed).not.toBe(source);
    const rejected=run(changed);
    expect(rejected.status).not.toBe(0);
    expect(rejected.stderr).toContain(diagnostic);
  }
}

for(const javaScriptEnabled of [true,false]){
  test('actual HTTP body read distinguishes status from completion scripts '+javaScriptEnabled,async({browser,baseURL})=>{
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
      await expect(lab.locator('details')).toContainText('BODY_FAILED · 200');
      await expect(lab.locator('details')).toContainText('INVALID_JSON · 200');
      await expect(lab.locator('details')).toContainText('ENCODING_FAILED · 200');
      await expect(lab.locator('details')).toContainText('لا نحكم على تلف الترميز بمجرد رؤية هذا المحرف');
      await expect(lab.locator('details')).toContainText('لا توجد نتيجة كمية مؤكدة رغم 200');
      await expect(lab.locator('details')).toContainText('جسم يُستهلك مرة واحدة');
      await expect(lab.locator('details')).toContainText('بلا GET إضافي');
      await expect(lab.locator('details')).toContainText('إجمالي 11 GET');
      await expect(lab.locator('details')).toContainText('إجمالي 15 GET');
      await expect(lab.locator('details')).toContainText('BODY_CANCELLED · 200');
      await expect(lab.locator('details')).toContainText('إجمالي 17 GET');
      await expect(lab.locator('details')).toContainText('السقف يحد ما نجمعه نحن');
      await expect(lab).toContainText('لا نستنتج هذا السبب من كل خطأ');
      await expect(lab).toContainText('لا API فعلي أو CORS أو مصادقة أو تخزين');
      if(javaScriptEnabled){
        await context.grantPermissions(['clipboard-read','clipboard-write']);
        await lab.getByRole('button',{name:'نسخ مختبر اكتمال جسم الرد'}).press('Enter');
        await expect.poll(()=>page.evaluate(()=>navigator.clipboard.readText())).toBe(source);
      }
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس الدرس'}).press('Enter');
      await expect(page.locator('#reader-example-index-link-'+id)).toBeFocused();
      const choice=lab.getByRole('group',{name:'وين صار الإلغاء؟'});
      for(const [linkName,anchor,returnName] of [
        ['قبل محاولة GET التالية','api-rate-retry-proof','وين صار الإلغاء؟ قارن مع إلغاء العميل بعد وصول 200'],
        ['بعد وصول POST للخادم','api-abort-write-proof','وين صار الإلغاء؟ قارن مع إلغاء قراءة الجسم بعد وصول 200'],
      ]){
        await choice.getByRole('link',{name:linkName,exact:true}).press('Enter');
        await expect(page.locator('#'+anchor)).toBeFocused();
        await page.getByRole('link',{name:returnName,exact:true}).press('Enter');
        await expect(page.locator('#'+id)).toBeFocused();
      }
      await lab.getByRole('link',{name:'راجع تحقق عقد السجل بعد القراءة'}).press('Enter');
      await expect(page).toHaveURL(route+'#integration-response-contract-proof');
      await expect(page.locator('#integration-response-contract-proof')).toBeFocused();
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }finally{await context.close();}
  });
}

test('a genuine cached integration reader preserves the body completion source, caveat and authoritative version',async({page,context})=>{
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
  const offlineSource=(await lab.locator('pre code').textContent())!;
  expect(offlineSource).toBe(source);
  verify(offlineSource);
  await lab.locator('summary').press('Enter');
  await expect(lab.locator('details')).toContainText('BODY_FAILED · 200');
  await expect(lab.locator('details')).toContainText('لا توجد نتيجة كمية مؤكدة رغم 200');
  await expect(lab.locator('details')).toContainText('جسم يُستهلك مرة واحدة');
  await expect(lab.locator('details')).toContainText('إجمالي 15 GET');
  await expect(lab.locator('details')).toContainText('BODY_CANCELLED · 200');
  await expect(lab.locator('details')).toContainText('إجمالي 17 GET');
  await expect(fresh.locator('.learning-activities')).toHaveAttribute('data-offline-content-version',String(getTopicLearningContent(slug)!.contentVersion));
  expect(await fresh.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
});

test('both extracted ZIPs retain exact response body source and blank evidence, separate from project tests',async({page,browser},testInfo)=>{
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
      await expect(entry.locator('..').locator('[data-example-code-filename]')).toHaveText('response_body_lab.mjs');
      await entry.press('Enter');
      const lab=reader.getByRole('region',{name:title,exact:true});
      await expect(lab.getByRole('heading')).toBeFocused();
      const actual=(await lab.locator('pre code').textContent())!;
      expect(actual).toBe(source);
      verify(actual);
      await lab.locator(':scope > details > summary').press('Enter');
      await expect(lab).toContainText('BODY_FAILED · 200');
      await expect(lab).toContainText('لا توجد نتيجة كمية مؤكدة رغم 200');
      await expect(lab).toContainText('إجمالي 11 GET');
      await expect(lab).toContainText('إجمالي 15 GET');
      await expect(lab).toContainText('BODY_CANCELLED · 200');
      await expect(lab).toContainText('إجمالي 17 GET');
      expect(readFileSync(folder+'learning-summary.md','utf8')).toContain('استهلاك جسم Response مرة واحدة');
      expect(readFileSync(folder+'learning-summary.md','utf8')).toContain('17 GET إجمالًا');
      expect(readFileSync(folder+'rubric-evidence-'+slug+'.md','utf8')).toContain('لم يُفحص بعد');
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس هذا الملف'}).press('Enter');
      await expect(entry).toBeFocused();
      expect(await reader.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }
    expect(network).toEqual([]);
  }finally{await context.close();}
});

test('the body completion lab filename reaches exactly the source in both searches',async({page})=>{
  await page.setViewportSize({width:320,height:800});
  for(const [url,label,selector] of [
    ['/learn/examples','بحث أمثلة وأقسام الشرح','a[data-example-result]'],
    ['/learn/training-files','بحث أسماء ملفات التدريب','a[data-training-code-result]'],
  ] as const){
    await page.goto(url);
    const search=page.getByRole('search',{name:label});
    const field=search.getByRole('searchbox');
    await field.fill('response_body_lab.mjs');
    const link=search.locator(selector);
    await expect(link).toHaveCount(1);
    await expect(link).toHaveAttribute('href',route+'#'+id);
    await expect(link).not.toHaveAttribute('download');
    await field.press('Enter');
    await expect(link).toBeFocused();
    await link.press('Enter');
    await expect(page).toHaveURL(route+'#'+id);
    await expect(page.locator('#'+id)).toBeFocused();
  }
});
