import {expect,test,type Browser} from '@playwright/test';
import {spawnSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {getTopicLearningContent} from '../src/lib/learningContent';

const slug='frontend-incremental-implementation';
const route='/learn/'+slug;
const id='frontend-scoped-validation-proof';
const title='تمرين: ظلّ رمز المعدّة نفسه، ليش لازم أعيد فحصه؟';

async function checkFixture(browser:Browser,source:string){
  const context=await browser.newContext({offline:true,viewport:{width:320,height:800}});
  try{
    const page=await context.newPage(),requests:string[]=[];
    page.on('request',r=>requests.push(r.url()));
    await page.setContent(source);
    const scope=page.getByLabel('المخزن',{exact:true}),code=page.getByLabel('رمز المعدّة',{exact:true});
    const check=page.getByRole('button',{name:'ابدأ فحص السياق الحالي',exact:true});
    const oldest=page.getByRole('button',{name:'حسم أقدم فحص',exact:true});
    const newest=page.getByRole('button',{name:'حسم أحدث فحص',exact:true});
    const answer=page.getByLabel('الرد التمثيلي القادم',{exact:true});
    const preview=page.getByRole('button',{name:'معاينة المتابعة محليًا',exact:true});
    const previewed=page.getByLabel('المعاينة المحلية',{exact:true});
    const status=page.locator('#status'),event=page.locator('#event'),pending=page.locator('#pending');
    for(const control of [scope,code,check,oldest,newest,answer,preview]){
      const rect=(await control.boundingBox())!;
      expect(rect.height).toBeGreaterThanOrEqual(44);
      expect(rect.width).toBeGreaterThanOrEqual(44);
      expect(rect.x).toBeGreaterThanOrEqual(0);
      expect(rect.x+rect.width).toBeLessThanOrEqual(320);
    }
    await expect(status).toHaveAttribute('data-state','unverified');
    await expect(code).toHaveAccessibleDescription('لم يُفحص السياق الحالي.');
    await expect(preview).toBeDisabled();
    await expect(oldest).toBeDisabled();
    await check.press('Enter');
    await expect(pending).toHaveText('#1 / A / CAM-01');
    await expect(check).toBeDisabled();
    await scope.selectOption('B');
    await expect(code).toHaveValue('CAM-01');
    await expect(status).toHaveAttribute('data-state','unverified');
    await expect(preview).toBeDisabled();
    await check.press('Enter');
    await expect(pending).toHaveText('#1 / A / CAM-01 | #2 / B / CAM-01');
    await answer.selectOption('accepted');
    await newest.press('Enter');
    await expect(status).toHaveAttribute('data-state','accepted');
    await expect(code).toHaveAccessibleDescription('السياق الحالي مقبول تمثيليًا.');
    await preview.press('Enter');
    await expect(previewed).toHaveText('B / CAM-01');
    await answer.selectOption('rejected');
    await oldest.press('Enter');
    await expect(status).toHaveAttribute('data-state','accepted');
    await expect(code).toHaveAttribute('aria-invalid','false');
    await expect(event).toContainText('تجاهلنا رد الفحص #1');
    await expect(previewed).toHaveText('B / CAM-01');
    await expect(preview).toBeEnabled();
    await scope.selectOption('A');
    await expect(previewed).toHaveText('—');
    await check.press('Enter');
    await scope.selectOption('B');
    await scope.selectOption('A');
    await answer.selectOption('accepted');
    await oldest.press('Enter');
    await expect(event).toContainText('تجاهلنا رد الفحص #3');
    await expect(status).toHaveAttribute('data-state','unverified');
    await expect(preview).toBeDisabled();
    // Even dispatching a click to the disabled control cannot use old validation.
    await preview.dispatchEvent('click');
    await expect(previewed).toHaveText('—');
    await check.press('Enter');
    await answer.selectOption('rejected');
    await newest.press('Enter');
    await expect(status).toHaveAttribute('data-state','rejected');
    await expect(code).toHaveAttribute('aria-invalid','true');
    await expect(code).toHaveAccessibleDescription('الرمز مرفوض في السياق الحالي تمثيليًا.');
    await code.fill('CAM-02');
    await expect(status).toHaveAttribute('data-state','unverified');
    await expect(code).toHaveAttribute('aria-invalid','false');
    await expect(code).toHaveAccessibleDescription('لم يُفحص السياق الحالي.');
    await expect(preview).toBeDisabled();
    await check.press('Enter');
    await code.fill('CAM-03');
    await check.press('Enter');
    await expect(check).toBeDisabled();
    await check.dispatchEvent('click');
    await expect(pending).toHaveText('#5 / A / CAM-02 | #6 / A / CAM-03');
    await answer.selectOption('accepted');
    await oldest.press('Enter');
    await expect(status).toHaveAttribute('data-state','checking');
    await newest.press('Enter');
    await expect(status).toHaveAttribute('data-state','accepted');
    await preview.press('Enter');
    await expect(previewed).toHaveText('A / CAM-03');
    await code.fill('');
    await expect(check).toBeDisabled();
    await check.dispatchEvent('click');
    await expect(pending).toHaveText('—');
    await expect(status).toHaveAttribute('data-state','unverified');
    await expect(preview).toBeDisabled();
    await code.fill('   ');
    await expect(check).toBeDisabled();
    await code.fill('CAM-04');
    await check.press('Enter');
    await expect(pending).toHaveText('#7 / A / CAM-04');
    await answer.selectOption('unavailable');
    await newest.press('Enter');
    await expect(status).toHaveAttribute('data-state','unavailable');
    await expect(code).toHaveAccessibleDescription('تعذّر فحص السياق الحالي؛ لم يصدر حكم على الرمز. حاول مرة ثانية.');
    await expect(code).toHaveAttribute('aria-invalid','false');
    await expect(preview).toBeDisabled();
    await expect(previewed).toHaveText('—');
    await preview.dispatchEvent('click');
    await expect(previewed).toHaveText('—');
    await expect(check).toBeEnabled();
    await check.press('Enter');
    await expect(pending).toHaveText('#8 / A / CAM-04');
    await answer.selectOption('accepted');
    await newest.press('Enter');
    await expect(status).toHaveAttribute('data-state','accepted');
    await preview.press('Enter');
    await expect(previewed).toHaveText('A / CAM-04');
    await check.press('Enter');
    await scope.selectOption('B');
    await check.press('Enter');
    await newest.press('Enter');
    await preview.press('Enter');
    await expect(previewed).toHaveText('B / CAM-04');
    await answer.selectOption('unavailable');
    await oldest.press('Enter');
    await expect(status).toHaveAttribute('data-state','accepted');
    await expect(event).toContainText('تجاهلنا رد الفحص #9');
    await expect(previewed).toHaveText('B / CAM-04');
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    expect(requests).toEqual([]);
    await page.goto('about:blank');
    await page.setContent(source);
    await expect(status).toHaveAttribute('data-state','unverified');
    await expect(previewed).toHaveText('—');
  }finally{await context.close();}
}

for(const javaScriptEnabled of [true,false]){
  test('scoped validation source is executable from lesson, scripts '+javaScriptEnabled,async({browser,baseURL})=>{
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
      await expect(lab.locator('details')).toContainText('تساوي النص لا يكفي');
      await expect(lab.locator('details li')).toHaveCount(5);
      await expect(lab.locator('details')).toContainText('تعذّر الفحص ثم أعد المحاولة');
      if(javaScriptEnabled){
        await context.grantPermissions(['clipboard-read','clipboard-write']);
        await lab.getByRole('button',{name:'نسخ مختبر التحقق المرتبط بالسياق'}).press('Enter');
        await expect.poll(()=>page.evaluate(()=>navigator.clipboard.readText())).toBe(source);
      }
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس الدرس'}).press('Enter');
      await expect(page.locator('#reader-example-index-link-'+id)).toBeFocused();
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }finally{await context.close();}
  });
}

test('scoped validation detects stale result and value-only correlation defects, plus no-script fallback',async({page,browser})=>{
  await page.goto(route+'#'+id);
  const source=(await page.getByRole('region',{name:title,exact:true}).locator('pre code').textContent())!;
  const variants=[
    source.replace('request.revision !== revision || request.id !== lastStarted','false'),
    source.replace('request.revision !== revision || request.id !== lastStarted','request.scope !== scope.value || request.code !== code.value'),
    source.replace('scope.onchange = invalidate;','scope.onchange = render;'),
  ];
  expect(new Set([source,...variants]).size).toBe(4);
  for(const [index,variant] of variants.entries()){
    const context=await browser.newContext({offline:true,viewport:{width:320,height:800}});
    try{
      const doc=await context.newPage();await doc.setContent(variant);
      const scope=doc.getByLabel('المخزن'),check=doc.getByRole('button',{name:'ابدأ فحص السياق الحالي'});
      const newest=doc.getByRole('button',{name:'حسم أحدث فحص'});
      const oldest=doc.getByRole('button',{name:'حسم أقدم فحص'});
      const answer=doc.getByLabel('الرد التمثيلي القادم'),status=doc.locator('#status');
      await check.press('Enter');
      if(index===2){
        await newest.press('Enter');await scope.selectOption('B');
        await expect(status).toHaveAttribute('data-state','accepted');
        await expect(doc.getByRole('button',{name:'معاينة المتابعة محليًا'})).toBeEnabled();
      }else if(index===1){
        await scope.selectOption('B');await scope.selectOption('A');
        await oldest.press('Enter');
        await expect(status).toHaveAttribute('data-state','accepted');
      }else{
        await scope.selectOption('B');await check.press('Enter');await newest.press('Enter');
        await answer.selectOption('rejected');await oldest.press('Enter');
        await expect(status).toHaveAttribute('data-state','rejected');
        await expect(doc.getByLabel('رمز المعدّة')).toHaveAttribute('aria-invalid','true');
      }
    }finally{await context.close();}
  }
  const noJS=await browser.newContext({offline:true,javaScriptEnabled:false});
  try{
    const doc=await noJS.newPage();await doc.setContent(source);
    await expect(doc.getByLabel('المخزن')).toBeDisabled();
    await expect(doc.getByRole('button',{name:'معاينة المتابعة محليًا'})).toBeDisabled();
    await expect(doc.locator('#note')).toContainText('التفاعل يحتاج JavaScript');
  }finally{await noJS.close();}
});

test('scoped validation saved reader keeps exact source and revision offline',async({page,context,browser})=>{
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

test('scoped validation source remains runnable in both extracted offline archives',async({page,browser},testInfo)=>{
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
      expect(readFileSync(folder+'learning-summary.md','utf8')).toContain('مختبر التحقق المرتبط بالسياق');
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس هذا الملف'}).press('Enter');
      await expect(entry).toBeFocused();
      expect(await reader.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }
    expect(network).toEqual([]);
  }finally{await context.close();}
});

test('a missing usable validation reply cannot become approval or field rejection',async({page,browser})=>{
  await page.goto(route+'#'+id);
  const source=(await page.getByRole('region',{name:title,exact:true}).locator('pre code').textContent())!;
  const context=await browser.newContext({offline:true,viewport:{width:320,height:800}});
  try {
    const doc=await context.newPage();await doc.setContent(source);
    const status=doc.locator('#status'),response=doc.getByLabel('الرد التمثيلي القادم');
    const check=doc.getByRole('button',{name:'ابدأ فحص السياق الحالي'});
    const preview=doc.getByRole('button',{name:'معاينة المتابعة محليًا'});
    const code=doc.getByLabel('رمز المعدّة');
    await check.press('Enter');
    // Synthetic missing/unsupported reply from an adapted fixture.
    await response.evaluate((element:HTMLSelectElement)=>{element.selectedIndex=-1;});
    await doc.getByRole('button',{name:'حسم أحدث فحص'}).press('Enter');
    await expect(status).toHaveAttribute('data-state','unavailable',{timeout:2000});
    await expect(status).toContainText('تعذّر فحص السياق الحالي');
    await expect(code).toHaveAttribute('aria-invalid','false');
    await expect(preview).toBeDisabled();
    await expect(check).toBeEnabled();
    const changed=source.replace('["accepted", "rejected"].includes(reply) ? reply : "unavailable"','reply === "accepted" ? "accepted" : "rejected"');
    expect(changed).not.toBe(source);
    const mutant=await context.newPage();
    await mutant.setContent(changed);
    await mutant.getByRole('button',{name:'ابدأ فحص السياق الحالي'}).press('Enter');
    await mutant.getByLabel('الرد التمثيلي القادم').selectOption('unavailable');
    await mutant.getByRole('button',{name:'حسم أحدث فحص'}).press('Enter');
    await expect(mutant.locator('#status')).toHaveAttribute('data-state','rejected');
    await expect(mutant.getByLabel('رمز المعدّة')).toHaveAttribute('aria-invalid','true');
  } finally { await context.close(); }
});
