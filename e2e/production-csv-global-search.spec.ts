import {expect,test} from '@playwright/test';
import {readFileSync} from 'node:fs';
import {PRODUCTION_CSV_SAMPLES,productionCsvSampleAnchor} from '../src/data/productionCsvSamples';

const samples=PRODUCTION_CSV_SAMPLES.map(sample=>({...sample,href:'/learn/production/18#'+productionCsvSampleAnchor(sample.filename)}));
const quoted=(filename:string)=>'«'+filename.toUpperCase()+'»،';

test('home resolves all three exact CSV sample names, keeps filters and opens only the download control',async({page})=>{
  await page.setViewportSize({width:320,height:800});
  let downloads=0;page.on('download',()=>downloads++);
  const indexRequests:string[]=[];
  page.on('request',request=>{if(request.url().endsWith('/course-code-index.json'))indexRequests.push(request.url());});
  await page.goto('/');
  const open=page.getByRole('button',{name:'البحث',exact:true});
  await expect(open).toHaveAttribute('aria-keyshortcuts','Alt+/');
  await open.press('Enter');
  const field=page.getByRole('searchbox',{name:'ابحث في المواضيع',exact:true});
  const result=page.locator('#shared-resource-search-result');
  const region=page.getByRole('region',{name:'عينة بيانات CSV للمحاضرة 18'});
  for(const [i,sample] of samples.entries()){
    if(i>0)await page.getByRole('button',{name:'ارجع لتعديل البحث',exact:true}).press('Enter');
    await field.fill(quoted(sample.filename));
    await expect(region).toContainText('عينة بيانات اصطناعية');
    await expect(region).toContainText('مش قالبًا فارغًا أو مخرج مشروع أو نتيجة اختبار');
    await expect(result).toHaveAttribute('href',sample.href);
    await expect(result).toHaveAccessibleName('افتح '+sample.title+': '+sample.filename);
    await expect(page.locator('.filter-toolbar [aria-live=polite]')).toContainText('عينة بيانات CSV اصطناعية للمحاضرة 18');
    await expect(page.locator('#topics article.topic-card')).toHaveCount(0);
    await expect(page.locator('#catalog-full-search-title')).toHaveCount(0);
    await field.press('Enter');await expect(result).toBeFocused();
  }
  const sample=samples[2];
  const favorite=page.locator('.filter-toolbar').getByRole('button',{name:'المفضلة',exact:true,includeHidden:true});
  await favorite.press('Enter');await expect(favorite).toHaveAttribute('aria-pressed','true');
  await page.getByRole('button',{name:'ارجع لتعديل البحث',exact:true}).press('Enter');
  await field.fill(sample.path);
  await field.press('Enter');await expect(result).toBeFocused();
  await result.press('Enter');await expect(page).toHaveURL(sample.href);
  const control=page.locator('#'+productionCsvSampleAnchor(sample.filename));
  await expect(control).toBeFocused();
  expect(downloads).toBe(0);
  const [file]=await Promise.all([page.waitForEvent('download'),control.press('Enter')]);
  expect(file.suggestedFilename()).toBe(sample.filename);
  expect(readFileSync(await file.path(),'utf8')).toBe(sample.contents);
  await page.goBack();await expect(result).toBeFocused();
  await expect(favorite).toHaveAttribute('aria-pressed','true');
  await page.getByRole('button',{name:'ارجع لتعديل البحث',exact:true}).press('Enter');
  await expect(field).toHaveValue(sample.path);
  expect(indexRequests).toEqual([]);
  await field.fill('/tmp/'+sample.filename);await expect(result).toHaveCount(0);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
  expect(downloads).toBe(1);
});

for(const [route,label,role,name] of [
  ['/learn/missing-csv-sample','اسم الدرس أو رقمه','region','دور على الدرس اللي كنت بدك تفتحه'],
  ['/templates','ابحث باسم المرجع أو اختصاره أو اسم الملف','search','بحث القوالب المرجعية'],
] as const){
  test('exact CSV samples are distinct from templates or project outputs on '+route,async({page})=>{
    await page.setViewportSize({width:320,height:800});
    let downloads=0;page.on('download',()=>downloads++);
    await page.goto(route);
    const field=page.getByRole('searchbox',{name:label});
    const region=page.getByRole(role,{name,exact:true});
    for(const sample of samples){
      const result=region.getByRole('link',{name:'افتح '+sample.title+': '+sample.filename,exact:true});
      await field.fill(sample.path);
      await expect(result).toHaveAttribute('href',sample.href);
      await expect(region.getByRole('status')).toContainText('عينة بيانات CSV اصطناعية للمحاضرة 18');
      await expect(region.getByRole('status')).toContainText('بدون تنزيل تلقائي');
      await field.press('Enter');await expect(result).toBeFocused();
      await result.press('Enter');await expect(page).toHaveURL(sample.href);
      await expect(page.locator('#'+productionCsvSampleAnchor(sample.filename))).toBeFocused();
      await page.goBack();await expect(field).toHaveValue(sample.path);
      await expect(result).toBeFocused();
      await field.fill(sample.filename+'.bak');await expect(result).toHaveCount(0);
    }
    expect(downloads).toBe(0);
    await page.evaluate(()=>document.documentElement.style.setProperty('font-size','32px','important'));
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
  });
}

test('saved search gives exact archive paths for synthetic CSV without treating them as cached files or linking off-network',async({page,context})=>{
  await page.setViewportSize({width:320,height:800});
  await page.goto('/learn/screen-inventory');
  await expect.poll(()=>page.evaluate(()=>Boolean(navigator.serviceWorker?.controller)),{timeout:20000}).toBe(true);
  await page.getByRole('button',{name:'حفظ للمطالعة بدون إنترنت',exact:true}).press('Enter');
  await expect(page.getByRole('button',{name:'إزالة النسخة المحفوظة بدون إنترنت',exact:true})).toBeVisible({timeout:60000});
  await page.goto('/saved');
  const field=page.getByRole('searchbox',{name:'ابحث في الدروس المحفوظة'});
  const guide=page.getByRole('complementary',{name:'عينة CSV من فهرس المواد، مش نتيجة محفوظة'});
  const cards=page.getByRole('region',{name:'المحفوظات المحلية'}).getByRole('article');
  for(const sample of samples){
    await field.fill(quoted(sample.filename));
    await expect(cards).toHaveCount(0);
    await expect(guide).toContainText(sample.path);
    await expect(guide).toContainText('مش فحص لوجودها على جهازك');
    const link=guide.getByRole('link',{name:'افتح '+sample.title+' على الموقع'});
    await expect(link).toHaveAttribute('href',sample.href);
    await field.press('Enter');await expect(link).toBeFocused();
    await field.fill(sample.path);await field.press('Enter');await expect(link).toBeFocused();
  }
  const sample=samples[2],link=guide.getByRole('link',{name:'افتح '+sample.title+' على الموقع'});
  await context.setOffline(true);
  await expect(link).toHaveCount(0);
  await expect(guide).toContainText(sample.path);
  await expect(guide).toContainText('تحتاج اتصالًا');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
  await context.setOffline(false);await expect(link).toBeFocused();
  await link.press('Enter');await expect(page).toHaveURL(sample.href);
  await expect(page.locator('#'+productionCsvSampleAnchor(sample.filename))).toBeFocused();
  await page.goBack();await expect(field).toHaveValue(sample.path);
  await expect(guide).toBeVisible();
  await field.fill('درس ٢٠');await expect(cards).toHaveCount(1);
});

test('scriptless 404 provides the native training-file index and exact CSV download option',async({browser,baseURL})=>{
  const context=await browser.newContext({baseURL,javaScriptEnabled:false,viewport:{width:320,height:800}});
  try{
    const page=await context.newPage();let downloads=0;page.on('download',()=>downloads++);
    expect((await page.goto('/learn/missing-csv-without-scripts'))?.status()).toBe(404);
    const link=page.getByRole('list',{name:'فهارس استعادة روابط الدورة'}).getByRole('link',{name:'فهرس أسماء ملفات التدريب',exact:true});
    expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await link.press('Enter');await expect(page).toHaveURL('/learn/training-files');
    const sample=samples[0];
    await page.getByRole('link',{name:'افتح خيار تنزيل عينة البيانات: '+sample.filename,exact:true}).press('Enter');
    await expect(page).toHaveURL(sample.href);
    const control=page.locator('#'+productionCsvSampleAnchor(sample.filename));
    await expect(control).toBeFocused();await expect(control).toHaveAttribute('download',sample.filename);
    expect(downloads).toBe(0);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
  }finally{await context.close();}
});
