import {expect,test} from '@playwright/test';
import {spawnSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {getTopicLearningContent} from '../src/lib/learningContent';

const slug='backend-architecture-api-contracts',route='/learn/'+slug,id='api-multipart-proof';
const title='مختبر HTTP: الملف وصل، ليش تعذّر تحليل FormData؟';

function run(source:string){
  return spawnSync(process.execPath,['--input-type=module'],{input:source,env:{NODE_ENV:'test',PATH:process.env.PATH!},encoding:'utf8',timeout:20000,maxBuffer:8*1024*1024});
}
function verifySyntax(source:string){
  const syntax=spawnSync(process.execPath,['--check','--input-type=module'],{input:source,encoding:'utf8',timeout:5000});
  expect(syntax.status,syntax.stderr).toBe(0);
  expect(source).toContain('server.listen(0,"127.0.0.1",resolve)');
}
function verifyRuntime(source:string){
  verifySyntax(source);
  const good=run(source);
  expect(good.status,good.stderr).toBe(0);
  expect(good.stderr).toBe('');
  expect(good.stdout.trim().split('\n')).toEqual([
    "automatic boundary: 200; exact file bytes 0,255,65",
    "missing or wrong declared boundary: 400; bodies received",
    "repeated text or file field: 422; first text alone hides second",
    "absent file: 422 FIELD_SHAPE; empty file: 422 EMPTY_FILE",
    "7 requests; 1 preview; no file or database writes",
  ]);
  for(const changed of [
    source.replace('codes.length !== 1','codes.length < 1'),
    source.replace('attachments.length !== 1','attachments.length < 1'),
    source.replace('if (bytes.length === 0)','if (false)'),
    source.replace('headers:contentType ? {"Content-Type":contentType} : {},','headers:{},'),
  ]){
    expect(changed).not.toBe(source);
    const bad=run(changed);
    expect(bad.status).not.toBe(0);
    expect(bad.stderr).toContain('AssertionError');
    expect(bad.stdout).not.toContain('7 requests; 1 preview; no file or database writes');
  }
}

for(const javaScriptEnabled of [true,false]){
  test('Multipart contract checks boundary and field cardinality (scripts '+javaScriptEnabled+')',async({browser,baseURL})=>{
    const context=await browser.newContext({baseURL,javaScriptEnabled,viewport:{width:320,height:800}});
    try{
      const page=await context.newPage();
      await page.goto(route+'#'+id);
      const lab=page.getByRole('region',{name:title,exact:true});
      await expect(lab.getByRole('heading')).toBeFocused();
      const code=(await lab.locator('pre code').textContent())!;
      verifySyntax(code);
      const summary=lab.locator('summary');
      expect((await summary.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await summary.press('Enter');
      await expect(lab.getByRole('listitem')).toHaveCount(4);
      await expect(lab.locator('details')).toContainText('وصل جسم غير فارغ للخادم لكن المحلّل يرفضه');
      await expect(lab.locator('details')).toContainText('سبعة طلبات ومعاينة واحدة');
      await expect(lab).toContainText('ليس تنفيذًا صالحًا لخدمة رفع إنتاجية');
      await expect(lab).toContainText('لم نفحص متصفحًا فعليًا');
      if(javaScriptEnabled){
        await context.grantPermissions(['clipboard-read','clipboard-write']);
        await lab.getByRole('button',{name:'نسخ مختبر عقد FormData'}).press('Enter');
        await expect.poll(()=>page.evaluate(()=>navigator.clipboard.readText())).toBe(code);
      }
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس الدرس'}).press('Enter');
      await expect(page.locator('#reader-example-index-link-'+id)).toBeFocused();
      await lab.getByRole('link',{name:'قارن مع فحص بايتات الملف قبل المعاينة'}).press('Enter');
      await expect(page.locator('#api-file-byte-contract-proof')).toBeFocused();
      await page.getByRole('link',{name:'تابع مختبر فاصل FormData وتعدد الحقول'}).press('Enter');
      await expect(page.locator('#'+id)).toBeFocused();

      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }finally{await context.close();}
  });
}

test('Multipart contract source executes with the exact installed runtime',async({page})=>{
  await page.goto(route+'#'+id);
  verifyRuntime((await page.getByRole('region',{name:title,exact:true}).locator('pre code').textContent())!);
});

test('Multipart contract is preserved by genuine saved lesson navigation',async({page,context})=>{
  await page.setViewportSize({width:320,height:800});
  await page.goto(route+'#'+id);
  const code=(await page.getByRole('region',{name:title,exact:true}).locator('pre code').textContent())!;
  await expect.poll(()=>page.evaluate(()=>Boolean(navigator.serviceWorker?.controller)),{timeout:20000}).toBe(true);
  await page.getByRole('button',{name:'حفظ للمطالعة بدون إنترنت',exact:true}).click();
  const saved=page.getByRole('button',{name:'إزالة النسخة المحفوظة بدون إنترنت',exact:true});
  const error=page.locator('[aria-label="أدوات قراءة الموضوع"]').getByRole('alert');
  await expect(saved.or(error)).toBeVisible({timeout:90000});
  if(await error.isVisible())throw Error('Save refused: '+await error.innerText());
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
  const recovered=(await lab.locator('pre code').textContent())!;
  expect(recovered).toBe(code);
  verifyRuntime(recovered);
  await lab.locator('summary').press('Enter');
  await expect(lab.locator('details')).toContainText('سبعة طلبات ومعاينة واحدة');
  await expect(fresh.locator('.learning-activities')).toHaveAttribute('data-offline-content-version',String(getTopicLearningContent(slug)!.contentVersion));
  expect(await fresh.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
});

test('both extracted archives preserve exact Multipart contract source and blank rubric',async({page,browser},testInfo)=>{
  await page.goto(route+'#'+id);
  const source=(await page.getByRole('region',{name:title,exact:true}).locator('pre code').textContent())!;
  await page.goto('/dashboard');
  await expect(page.getByTestId('archive-readiness')).toContainText('الحزمتان جاهزتان للتجهيز',{timeout:30000});
  const context=await browser.newContext({offline:true,javaScriptEnabled:false,viewport:{width:320,height:800}});
  try{
    const reader=await context.newPage(),network:string[]=[];
    reader.on('request',req=>{if(/^https?:/.test(req.url()))network.push(req.url());});
    for(const [label,kind] of [['تنزيل مواد المسار فقط','materials'],['تنزيل الحزمة مع سجلاتي','personal']] as const){
      const [file]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:label,exact:true}).press('Enter')]);
      const root=testInfo.outputPath(kind);
      const unzip=spawnSync('python3',['-m','zipfile','-e',await file.path(),root],{encoding:'utf8'});
      expect(unzip.status,unzip.stderr).toBe(0);
      const folder=root+'/course/topics/'+slug+'/';
      await reader.goto(pathToFileURL(folder+'lesson.html').href);
      const entry=reader.locator('#archive-example-link-'+id);
      await entry.press('Enter');
      const lab=reader.getByRole('region',{name:title,exact:true});
      await expect(lab.getByRole('heading')).toBeFocused();
      const code=(await lab.locator('pre code').textContent())!;
      expect(code).toBe(source);
      verifySyntax(code);
      verifyRuntime(code);
      await lab.locator(':scope > details > summary').press('Enter');
      await expect(lab).toContainText('سبعة طلبات ومعاينة واحدة');
      expect(readFileSync(folder+'learning-summary.md','utf8')).toContain('فاصل FormData وتعدد الحقول');
      expect(readFileSync(folder+'learning-summary.md','utf8')).toContain('معاينة واحدة بلا كتابة ملف أو قاعدة');
      expect(readFileSync(folder+'rubric-evidence-'+slug+'.md','utf8')).toContain('لم يُفحص بعد');
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس هذا الملف'}).press('Enter');
      await expect(entry).toBeFocused();
      expect(await reader.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }
    expect(network).toEqual([]);
  }finally{await context.close();}
});
