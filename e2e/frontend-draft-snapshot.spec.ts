import {expect,test,type Browser} from '@playwright/test';
import {spawnSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {getTopicLearningContent} from '../src/lib/learningContent';

const slug='frontend-incremental-implementation';
const route='/learn/'+slug;
const id='frontend-draft-snapshot-proof';
const title='تمرين: عدّلت المسودة أثناء انتظار الرد. أي نسخة نجحت؟';

async function checkFixture(browser:Browser,source:string){
  const context=await browser.newContext({offline:true,viewport:{width:320,height:800}});
  try{
    const page=await context.newPage(),requests:string[]=[];
    page.on('request',r=>requests.push(r.url()));
    await page.setContent(source);
    const draft=page.getByLabel('المسودة الحالية',{exact:true});
    const pending=page.getByLabel('اللقطة الجارية',{exact:true});
    const confirmed=page.getByLabel('القيمة المؤكدة',{exact:true});
    const send=page.getByRole('button',{name:'ابدأ إرسال المسودة',exact:true});
    const accept=page.getByRole('button',{name:'رد نجاح تمثيلي',exact:true});
    const reject=page.getByRole('button',{name:'رد رفض تمثيلي بلا كتابة',exact:true});
    const status=page.locator('#status');
    for(const control of [draft,send,accept,reject])expect((await control.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await expect(confirmed).toHaveText('A');
    await expect(draft).toHaveValue('A');
    await expect(send).toBeDisabled();
    await expect(accept).toBeDisabled();
    await expect(reject).toBeDisabled();
    await draft.fill('B');
    await expect(send).toBeEnabled();
    await send.press('Enter');
    await expect(pending).toHaveText('B');
    await expect(draft).toBeEditable();
    await draft.fill('C');
    await expect(send).toBeDisabled();
    await expect(pending).toHaveText('B');
    await expect(confirmed).toHaveText('A');
    await expect(status).toContainText('المسودة غير مؤكدة');
    // Even a programmatically dispatched click is guarded while pending.
    await send.dispatchEvent('click');
    await expect(pending).toHaveText('B');
    await accept.press('Enter');
    await expect(confirmed).toHaveText('B');
    await expect(pending).toHaveText('—');
    await expect(draft).toHaveValue('C');
    await expect(status).toHaveText('نجحت اللقطة تمثيليًا؛ المسودة غير مؤكدة.');
    await expect(send).toBeEnabled();
    await send.press('Enter');
    await expect(pending).toHaveText('C');
    await draft.fill('D');
    await reject.press('Enter');
    await expect(pending).toHaveText('—');
    await expect(confirmed).toHaveText('B');
    await expect(draft).toHaveValue('D');
    await expect(status).toHaveText('رُفضت اللقطة تمثيليًا بلا كتابة؛ المسودة غير مؤكدة.');
    await send.press('Enter');
    await expect(pending).toHaveText('D');
    await accept.press('Enter');
    await expect(confirmed).toHaveText('D');
    await expect(draft).toHaveValue('D');
    await expect(send).toBeDisabled();
    await expect(status).toContainText('المسودة تطابق القيمة المؤكدة');
    await draft.fill(' ');
    await expect(send).toBeDisabled();
    await expect(confirmed).toHaveText('D');
    await draft.fill('E');
    await expect(send).toBeEnabled();
    await expect(confirmed).toHaveText('D');
    await expect(status).toContainText('المسودة غير مؤكدة');
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    expect(requests).toEqual([]);
    await page.goto('about:blank');
    await page.setContent(source);
    await expect(confirmed).toHaveText('A');
    await expect(draft).toHaveValue('A');
  }finally{await context.close();}
}

for(const javaScriptEnabled of [true,false]){
  test('draft snapshot source is executable from lesson, scripts '+javaScriptEnabled,async({browser,baseURL})=>{
    const context=await browser.newContext({baseURL,javaScriptEnabled,viewport:{width:320,height:800}});
    try{
      const page=await context.newPage();
      await page.goto(route+'#'+id);
      const lab=page.getByRole('region',{name:title,exact:true});
      await expect(lab.getByRole('heading')).toBeFocused();
      const source=(await lab.locator('pre code').textContent())!;
      await checkFixture(browser,source);
      const summary=lab.locator(':scope > details > summary');
      expect((await summary.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await summary.press('Enter');
      await expect(lab.locator('details')).toContainText('المؤكدة B، لا طلب جارٍ، المسودة C غير مؤكدة');
      await expect(lab.locator('details li')).toHaveCount(4);
      if(javaScriptEnabled){
        await context.grantPermissions(['clipboard-read','clipboard-write']);
        await lab.getByRole('button',{name:'نسخ مختبر لقطة المسودة'}).press('Enter');
        await expect.poll(()=>page.evaluate(()=>navigator.clipboard.readText())).toBe(source);
      }
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس الدرس'}).press('Enter');
      await expect(page.locator('#reader-example-index-link-'+id)).toBeFocused();
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }finally{await context.close();}
  });
}

test('draft snapshot catches three wrong confirmation and overwrite variants',async({page,browser})=>{
  await page.goto(route+'#'+id);
  const source=(await page.getByRole('region',{name:title,exact:true}).locator('pre code').textContent())!;
  const variants=[
    source.replace('confirmed = pending;','confirmed = draft.value;'),
    source.replace('confirmed = pending;','confirmed = pending; draft.value = confirmed;'),
    source.replace('pending = null;\n    result = "رُفضت','confirmed = pending; pending = null;\n    result = "رُفضت'),
  ];
  expect(new Set([source,...variants]).size).toBe(4);
  for(const variant of variants){
    const context=await browser.newContext({offline:true,viewport:{width:320,height:800}});
    try{
      const doc=await context.newPage();
      await doc.setContent(variant);
      const draft=doc.getByLabel('المسودة الحالية');
      await draft.fill('B');
      await doc.getByRole('button',{name:'ابدأ إرسال المسودة'}).press('Enter');
      await draft.fill('C');
      if(variant===variants[2]){
        await doc.getByRole('button',{name:'رد رفض تمثيلي بلا كتابة'}).press('Enter');
        await expect(doc.getByLabel('القيمة المؤكدة')).toHaveText('B');
        await expect(doc.getByLabel('القيمة المؤكدة')).not.toHaveText('A');
      }else{
        await doc.getByRole('button',{name:'رد نجاح تمثيلي'}).press('Enter');
        if(variant===variants[0])await expect(doc.getByLabel('القيمة المؤكدة')).toHaveText('C');
        else await expect(draft).toHaveValue('B');
      }
    }finally{await context.close();}
  }
  const noJS=await browser.newContext({offline:true,javaScriptEnabled:false});
  try{
    const doc=await noJS.newPage();await doc.setContent(source);
    await expect(doc.getByLabel('المسودة الحالية')).toBeDisabled();
    await expect(doc.getByRole('button',{name:'ابدأ إرسال المسودة'})).toBeDisabled();
    await expect(doc.locator('#note')).toContainText('التفاعل يحتاج JavaScript');
  }finally{await noJS.close();}
});

test('draft snapshot saved reader keeps exact source and revision offline',async({page,context,browser})=>{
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
  const lab=fresh.getByRole('region',{name:title,exact:true});
  await expect(lab.getByRole('heading')).toBeFocused();
  const recovered=(await lab.locator('pre code').textContent())!;
  expect(recovered).toBe(source);
  await expect(fresh.locator('.learning-activities')).toHaveAttribute('data-offline-content-version',String(getTopicLearningContent(slug)!.contentVersion));
  await checkFixture(browser,recovered);
});

test('draft snapshot source remains runnable in both extracted offline archives',async({page,browser},testInfo)=>{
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
      const lab=reader.getByRole('region',{name:title,exact:true});
      await expect(lab.getByRole('heading')).toBeFocused();
      const recovered=(await lab.locator('pre code').textContent())!;
      expect(recovered).toBe(source);
      await checkFixture(browser,recovered);
      expect(readFileSync(folder+'learning-summary.md','utf8')).toContain('مختبر لقطة المسودة');
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس هذا الملف'}).press('Enter');
      await expect(entry).toBeFocused();
      expect(await reader.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }
    expect(network).toEqual([]);
  }finally{await context.close();}
});
