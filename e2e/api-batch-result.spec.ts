import { expect,test } from '@playwright/test';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { getTopicLearningContent } from '../src/lib/learningContent';

const slug='backend-architecture-api-contracts', route='/learn/'+slug;
const id='api-batch-result-proof';
const title='مختبر عقد الرد: نجاح اثنين من ثلاثة، بس أي سطرين نجحوا؟';
const run=(source:string)=>spawnSync('python3',['-I','-c',source],{
  env:{NODE_ENV:'test',PATH:process.env.PATH!},encoding:'utf8',timeout:5000,
});
function verify(source:string){
  const actual=run(source);
  expect(actual.status,actual.stderr).toBe(0);
  expect(actual.stderr).toBe('');
  expect(actual.stdout.trim().split('\n')).toEqual([
    'reordered mixed: L1 COMMITTED; L2 REJECTED; L3 COMMITTED',
    'independent valid batch: ALL_COMMITTED',
    'independent rejected batch: ALL_REJECTED',
    ...['wrong batch','duplicate line','missing line','extra line','unknown line',
      'wrong item','wrong qty','boolean qty','unexpected outcome','wrong reason',
      'false counts','boolean count','http error','zero committed','positive rejected as invalid quantity','swapped outcomes same summary','duplicate request line']
      .map(label=>label+': UNCONFIRMED'),
    'edited draft: L1=4; shallow=4; submitted=2',
    'original reply: submitted PARTIAL; current draft UNCONFIRMED',
    'edited-quantity reply: submitted UNCONFIRMED; current draft PARTIAL',
    'Memory response fixtures only; HTTP, persistence and retry NOT RUN',
  ]);
  for(const [before,after,diagnostic] of [
    [' or body["batchId"] != batch_id','',"('wrong batch'"],
    ['row["equipmentId"], row["quantity"]\n        ) != expected[line]','row["equipmentId"], row["quantity"]\n        ) != (row["equipmentId"], row["quantity"])',"('wrong item'"],
    ['type(row["quantity"]) is not int','not isinstance(row["quantity"], int)',"('boolean qty'"],
    ['type(n) is not int','not isinstance(n, int)',"('boolean count'"],
    ['if summary != {"committed": committed, "rejected": rejected}:','if False:',"('false counts'"],
    ['ordered = [(line, *by_line[line]) for line, _, _ in request]','ordered = [(line, *by_line[line]) for line in by_line]',"AssertionError"],
    ['if outcome == "COMMITTED" and qty <= 0:', 'if False:', "('zero committed'"],
    ['if reason == "INVALID_QUANTITY" and qty > 0:', 'if False:', "('positive rejected as invalid quantity'"],
    ['submitted = tuple(tuple(row) for row in draft)','submitted = draft.copy()', 'AssertionError'],
    ['report(BATCH_ID,submitted,200,mixed)','report(BATCH_ID,draft,200,mixed)', 'AssertionError'],
    ['report(BATCH_ID,submitted,200,edited_reply)','report(BATCH_ID,draft,200,edited_reply)', 'AssertionError'],
  ]){
    const mutation=source.replace(before,after);
    expect(mutation).not.toBe(source);
    const failed=run(mutation);
    expect(failed.status).not.toBe(0);
    expect(failed.stderr).toContain(diagnostic);
  }
}

for(const javaScriptEnabled of [true,false]){
  test('actual batch response rejects ambiguous results and restores order scripts '+javaScriptEnabled, async({browser,baseURL})=>{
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
      await expect(lab.locator('details')).toContainText('المطابقة حسب الموضع تعطي L2 نجاحًا وL3 رفضًا');
      await expect(lab.locator('details')).toContainText('لا يعني UNCONFIRMED أن الخادم لم يحفظ أي سطر');
      await expect(lab.locator('details')).toContainText('الهوية والعدد صحيحان، لكن معنى النتيجة غلط');
      await expect(lab.locator('details')).toContainText('يبقى الملخص 2/1');
      await expect(lab.locator('details')).toContainText('الطلب المرسل يظل L1=2');
      await expect(lab).toContainText('قد تُرفض كمية موجبة لأسباب موثقة مختلفة');
      await expect(lab).toContainText('لم نختبر HTTP أو مصادقة أو API أو قاعدة مشروعك');
      if(javaScriptEnabled){
        await context.grantPermissions(['clipboard-read','clipboard-write']);
        await lab.getByRole('button',{name:'نسخ مختبر عقد نتيجة الدفعة'}).press('Enter');
        await expect.poll(()=>page.evaluate(()=>navigator.clipboard.readText())).toBe(source);
      }
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس الدرس'}).press('Enter');
      await expect(page.locator('#reader-example-index-link-'+id)).toBeFocused();
      await lab.getByRole('link',{name:'راجع فحص الالتزام الفعلي لدفعة SQLite'}).press('Enter');
      await expect(page).toHaveURL('/learn/services-selectors#services-batch-atomicity-proof');
      await expect(page.locator('#services-batch-atomicity-proof')).toBeFocused();
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }finally{await context.close();}
  });
}

test('genuine saved API lesson keeps batch result sample and authoritative version offline',async({page,context})=>{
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
  await expect(lab.locator('details')).toContainText('لا يعني UNCONFIRMED أن الخادم لم يحفظ أي سطر');
  await expect(lab.locator('details')).toContainText('الهوية والعدد صحيحان، لكن معنى النتيجة غلط');
  await expect(fresh.locator('.learning-activities')).toHaveAttribute('data-offline-content-version',String(getTopicLearningContent(slug)!.contentVersion));
  expect(await fresh.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
});

test('both extracted archives preserve batch result source, example and blank rubric',async({page,browser},testInfo)=>{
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
      await entry.press('Enter');
      const lab=reader.getByRole('region',{name:title,exact:true});
      await expect(lab.getByRole('heading')).toBeFocused();
      const code=(await lab.locator('pre code').textContent())!;
      expect(code).toBe(source);
      verify(code);
      await lab.locator(':scope > details > summary').press('Enter');
      await expect(lab).toContainText('لا يعني UNCONFIRMED أن الخادم لم يحفظ أي سطر');
      await expect(lab.locator(':scope > details')).toContainText('الهوية والعدد صحيحان، لكن معنى النتيجة غلط');
      expect(readFileSync(folder+'learning-summary.md','utf8')).toContain('اللقطة الثابتة تبقى 2');
      expect(readFileSync(folder+'rubric-evidence-'+slug+'.md','utf8')).toContain('لم يُفحص بعد');
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس هذا الملف'}).press('Enter');
      await expect(entry).toBeFocused();
      await lab.getByRole('link',{name:'راجع فحص الالتزام الفعلي لدفعة SQLite'}).press('Enter');
      await expect(reader).toHaveURL(pathToFileURL(root+'/course/topics/services-selectors/lesson.html').href+'#services-batch-atomicity-proof');
      await expect(reader.locator('#services-batch-atomicity-proof')).toBeFocused();
      expect(await reader.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }
    expect(network).toEqual([]);
  }finally{await context.close();}
});
