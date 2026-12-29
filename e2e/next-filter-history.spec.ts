import {expect,test,type Browser,type Page} from '@playwright/test';
import {spawnSync} from 'node:child_process';
import {mkdirSync,writeFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {getTopicLearningContent} from '../src/lib/learningContent';

const slug='nextjs-app-router',route='/learn/'+slug,id='next-filter-history-proof';
const title='مختبر تاريخ المتصفح: هل رجع الفلتر والصفحة معًا؟';
async function state(page:Page,query:string,result:string,rows:string[]){
  await expect.poll(()=>new URL(page.url()).search).toBe(query);
  await expect(page.locator('#result')).toHaveText(result);
  await expect(page.locator('#rows li')).toHaveText(rows);
}
async function run(browser:Browser,source:string,folder:string){
  mkdirSync(folder,{recursive:true});
  const file=folder+'/filter_history_lab.html';
  writeFileSync(file,source,'utf8');
  const base=pathToFileURL(file).href;
  const context=await browser.newContext({offline:true,viewport:{width:320,height:800}});
  try{
    const page=await context.newPage(),network:string[]=[];
    page.on('request',r=>{if(/^https?:/.test(r.url()))network.push(r.url());});
    await page.goto(base);
    await page.getByRole('link',{name:'ابدأ من صفحة 3'}).press('Enter');
    await state(page,'?status=available&sort=name&page=3','الصفحة 3 · available',['C']);
    const initial='?sort=name&page=3&status=available&note=TRAINING';
    await page.goto(base+initial);
    await state(page,initial,'الصفحة 3 · available',['C']);
    await page.getByRole('link',{name:'صيانة',exact:true}).press('Enter');
    await state(page,'?sort=name&status=maintenance','الصفحة 1 · maintenance',['D']);
    await page.reload();
    await state(page,'?sort=name&status=maintenance','الصفحة 1 · maintenance',['D']);
    await page.goBack();
    await state(page,initial,'الصفحة 3 · available',['C']);
    await page.goForward();
    await state(page,'?sort=name&status=maintenance','الصفحة 1 · maintenance',['D']);
    await page.getByRole('link',{name:'امسح الفلتر'}).press('Enter');
    await state(page,'?sort=name','الصفحة 1 · all',['A']);
    for(const query of ['?status=available&status=maintenance','?status=available&status=available','?status=','?status=retired']){
      await page.goto(base+query);
      await state(page,query,'فلتر غير صالح؛ اختر حالة أو امسح الفلتر.',[]);
      await page.getByRole('link',{name:'امسح الفلتر'}).press('Enter');
      await state(page,'','الصفحة 1 · all',['C']);
    }
    await page.goto(base+'?status=maintenance&page=3');
    await state(page,'?status=maintenance&page=3','لا سجل في هذه الصفحة الصالحة من العينة.',[]);
    await page.goto(base+'?status=maintenance&page=0');
    await state(page,'?status=maintenance&page=0','صفحة غير صالحة؛ اختر فلترًا للبدء من جديد.',[]);
    for(const width of [320,1280]){
      await page.setViewportSize({width,height:800});
      await page.evaluate(()=>document.documentElement.style.fontSize='32px');
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(width);
      for(const box of await page.getByRole('navigation').getByRole('link').all())expect((await box.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    }
    // Fault injection: copying the old search instead of rebuilding it keeps page 3.
    const variant=source.replace('next.search = "";','// wrong: keep previous params');
    expect(variant).not.toBe(source);
    const wrong=folder+'/wrong.html';writeFileSync(wrong,variant,'utf8');
    await page.goto(pathToFileURL(wrong).href+initial);
    await page.getByRole('link',{name:'صيانة',exact:true}).press('Enter');
    await expect(page.locator('#result')).toHaveText('لا سجل في هذه الصفحة الصالحة من العينة.');
    expect(new URL(page.url()).searchParams.get('page')).toBe('3');
    expect(new URL(page.url()).searchParams.get('note')).toBe('TRAINING');
    expect(network).toEqual([]);
  }finally{await context.close();}
}
for(const javaScriptEnabled of [true,false]){
  test('the history sample and explanation are available with lesson scripts '+javaScriptEnabled,async({browser,baseURL},testInfo)=>{
    const context=await browser.newContext({baseURL,javaScriptEnabled,viewport:{width:320,height:800}});
    try{
      const page=await context.newPage();await page.goto(route+'#'+id);
      const lab=page.getByRole('region',{name:title,exact:true});
      await expect(lab.getByRole('heading',{name:title,exact:true})).toBeFocused();
      const source=(await lab.locator('pre code').textContent())!;
      await run(browser,source,testInfo.outputPath('local'));
      await lab.locator(':scope > details > summary').press('Enter');
      await expect(lab).toContainText('الرجوع يعيد الرابط السابق والسجل C في الصفحة 3');
      if(javaScriptEnabled){
        await context.grantPermissions(['clipboard-read','clipboard-write']);
        await lab.getByRole('button',{name:'نسخ مختبر تاريخ الفلتر'}).press('Enter');
        await expect.poll(()=>page.evaluate(()=>navigator.clipboard.readText())).toBe(source);
      }
      await page.evaluate(()=>document.documentElement.style.fontSize='32px');
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس الدرس'}).press('Enter');
      await expect(page.locator('#reader-example-index-link-'+id)).toBeFocused();
    }finally{await context.close();}
  });
}
test('new saved Next.js lesson keeps the precise example after disconnecting',async({page,context})=>{
  await page.goto(route+'#'+id);
  const source=(await page.getByRole('region',{name:title,exact:true}).locator('pre code').textContent())!;
  await expect.poll(()=>page.evaluate(()=>Boolean(navigator.serviceWorker?.controller)),{timeout:20000}).toBe(true);
  await page.getByRole('button',{name:'حفظ للمطالعة بدون إنترنت',exact:true}).press('Enter');
  const saved=page.getByRole('button',{name:'إزالة النسخة المحفوظة بدون إنترنت',exact:true});
  const error=page.getByRole('group',{name:'أدوات قراءة الموضوع'}).getByRole('alert');
  await expect(saved.or(error)).toBeVisible({timeout:90000});
  if(await error.isVisible())throw Error(await error.innerText());
  const fresh=await context.newPage();await fresh.setViewportSize({width:320,height:800});
  const cdp=await context.newCDPSession(fresh);await cdp.send('Network.enable');await cdp.send('Network.setCacheDisabled',{cacheDisabled:true});
  await context.setOffline(true);await page.close();
  expect((await fresh.goto(route+'#'+id))?.fromServiceWorker()).toBe(true);
  const lab=fresh.getByRole('region',{name:title,exact:true});
  await expect(lab.getByRole('heading',{name:title,exact:true})).toBeFocused();
  expect(await lab.locator('pre code').textContent()).toBe(source);
  await expect(fresh.locator('[data-offline-content-version]')).toHaveAttribute('data-offline-content-version',String(getTopicLearningContent(slug)!.contentVersion));
});
test('both extracted archives provide the same executable browser sample',async({page,browser},testInfo)=>{
  await page.goto(route+'#'+id);
  const source=(await page.getByRole('region',{name:title,exact:true}).locator('pre code').textContent())!;
  await page.goto('/dashboard');
  await expect(page.getByTestId('archive-readiness')).toContainText('الحزمتان جاهزتان للتجهيز',{timeout:30000});
  const context=await browser.newContext({offline:true,javaScriptEnabled:false,viewport:{width:320,height:800}});
  try{
    const reader=await context.newPage();
    for(const [label,kind] of [['تنزيل مواد المسار فقط','materials'],['تنزيل الحزمة مع سجلاتي','personal']] as const){
      const [download]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:label,exact:true}).press('Enter')]);
      const root=testInfo.outputPath(kind);
      const unzip=spawnSync('python3',['-m','zipfile','-e',await download.path(),root],{encoding:'utf8'});
      expect(unzip.status,unzip.stderr).toBe(0);
      await reader.goto(pathToFileURL(root+'/course/topics/'+slug+'/lesson.html').href);
      const entry=reader.locator('#archive-example-link-'+id);
      await entry.press('Enter');
      const lab=reader.getByRole('region',{name:title,exact:true});
      await expect(lab.getByRole('heading',{name:title,exact:true})).toBeFocused();
      const recovered=(await lab.locator('pre code').textContent())!;
      expect(recovered).toBe(source);
      await run(browser,recovered,root+'/training');
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس هذا الملف'}).press('Enter');
      await expect(entry).toBeFocused();
    }
  }finally{await context.close();}
});
