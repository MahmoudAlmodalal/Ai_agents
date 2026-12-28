import { expect,test } from '@playwright/test';
import { getAllTopics } from '../src/lib/topicRegistry';
import { getTopicLearningContent } from '../src/lib/learningContent';
import { rubricEvidenceWorksheet } from '../src/lib/rubricEvidenceWorksheet';
import { readFileSync } from 'node:fs';

const topics=getAllTopics();
const samples=[topics[0],topics[57]].map(topic=>({topic,sheet:rubricEvidenceWorksheet(topic,getTopicLearningContent(topic.slug))!}));

test('home lookup of a blank rubric worksheet bypasses full search and preserves favorites/query, never downloads automatically',async({page},testInfo)=>{
  await page.setViewportSize({width:320,height:800});
  let downloads=0;
  page.on('download',()=>downloads++);
  await page.goto('/');
  const opener=page.getByRole('button',{name:'البحث',exact:true});
  await expect(opener).toBeEnabled();
  await opener.press('Enter');
  const field=page.getByRole('searchbox',{name:'ابحث في المواضيع',exact:true});
  const result=page.locator('#shared-resource-search-result');
  const favorite=page.locator('.filter-toolbar').getByRole('button',{name:'المفضلة',exact:true,includeHidden:true});
  for(const {topic,sheet} of samples){
    const query='«'+sheet.filename.toUpperCase()+'»،';
    await field.fill(query);
    await expect(result).toHaveAttribute('href','/learn/'+topic.slug+'#reader-rubric');
    await expect(result).toHaveAccessibleName('افتح ورقة دليل التقييم للموضوع '+topic.number+': '+sheet.filename);
    await expect(page.locator('#topics article.topic-card')).toHaveCount(0);
    await expect(page.locator('.filter-toolbar [aria-live=polite]')).toContainText('ورقة دليل تقييم ذاتي فارغة');
    await expect(page.locator('#catalog-full-search-title')).toHaveCount(0);
    await field.fill(sheet.path);
    await expect(result).toHaveAttribute('href','/learn/'+topic.slug+'#reader-rubric');
    await field.press('Enter');
    await expect(result).toBeFocused();
    expect((await result.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    await result.locator('..').screenshot({path:testInfo.outputPath(topic.slug+'-result.png')});
    await result.press('Enter');
    await expect(page).toHaveURL('/learn/'+topic.slug+'#reader-rubric');
    await expect(page.locator('#reader-rubric')).toBeFocused();
    expect(downloads).toBe(0);
    await page.goBack();
    await expect(result).toBeFocused();
    await page.getByRole('button',{name:'ارجع لتعديل البحث',exact:true}).press('Enter');
    await expect(field).toHaveValue(sheet.path);
  }
  const {topic,sheet}=samples[1];
  await favorite.press('Enter');
  await expect(favorite).toHaveAttribute('aria-pressed','true');
  await expect(result).toBeVisible();
  await field.press('Enter');
  await result.press('Enter');
  await expect(page).toHaveURL('/learn/'+topic.slug+'#reader-rubric');
  await page.goBack();
  await expect(result).toBeFocused();
  await expect(favorite).toHaveAttribute('aria-pressed','true');
  await page.getByRole('button',{name:'ارجع لتعديل البحث',exact:true}).press('Enter');
  await expect(field).toHaveValue(sheet.path);
  await field.fill('/tmp/'+sheet.filename);
  await expect(result).toHaveCount(0);
  await field.fill('rubric-evidence-not-a-topic.md');
  await expect(result).toHaveCount(0);
  expect(downloads).toBe(0);
});

test('recovery looks up exact worksheet names, opens actual criterion file only on demand, and restores search',async({page})=>{
  await page.setViewportSize({width:320,height:800});
  let downloads=0;
  page.on('download',()=>downloads++);
  await page.goto('/learn/missing-rubric-worksheet');
  const field=page.getByRole('searchbox',{name:'اسم الدرس أو رقمه'});
  const region=page.getByRole('region',{name:'دور على الدرس اللي كنت بدك تفتحه'});
  for(const {topic,sheet} of samples){
    await field.fill(sheet.path);
    const result=region.getByRole('link',{name:'افتح ورقة دليل التقييم للموضوع '+topic.number+': '+sheet.filename});
    await expect(result).toHaveAttribute('href','/learn/'+topic.slug+'#reader-rubric');
    await expect(region.getByRole('status')).toContainText('ورقة دليل تقييم ذاتي فارغة');
    await expect(region.getByRole('status')).toContainText('بدون تنزيل تلقائي');
    await field.press('Enter');
    await expect(result).toBeFocused();
    expect((await result.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await result.press('Enter');
    await expect(page).toHaveURL('/learn/'+topic.slug+'#reader-rubric');
    await expect(page.locator('#reader-rubric')).toBeFocused();
    const count=downloads;
    const [file]=await Promise.all([page.waitForEvent('download'),page.getByRole('link',{name:'تنزيل ورقة دليل التقييم الذاتي: '+sheet.filename,exact:true}).press('Enter')]);
    expect(downloads).toBe(count+1);
    expect(file.suggestedFilename()).toBe(sheet.filename);
    expect(readFileSync(await file.path(),'utf8')).toBe(sheet.text);
    await page.goBack();
    await expect(field).toHaveValue(sheet.path);
    await expect(result).toBeFocused();
  }
  await field.fill('rubric-evidence-project-idea-mvp.md.bak');
  await expect(region.getByRole('link',{name:/افتح ورقة دليل التقييم للموضوع/})).toHaveCount(0);
  expect(downloads).toBe(2);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
});

test('recovery rubric directory works without scripts from a wrong address',async({browser,baseURL})=>{
  const context=await browser.newContext({baseURL,javaScriptEnabled:false,viewport:{width:320,height:800}});
  try{
    const page=await context.newPage();
    expect((await page.goto('/learn/missing-rubric-worksheet'))?.status()).toBe(404);
    const link=page.getByRole('list',{name:'فهارس استعادة روابط الدورة'}).getByRole('link',{name:'فهرس أوراق دليل التقييم',exact:true});
    await expect(link).toHaveAttribute('href','/learn/rubric-worksheets');
    await link.press('Enter');
    await expect(page).toHaveURL('/learn/rubric-worksheets');
    await expect(page.locator('[data-rubric-topic]')).toHaveCount(58);
  }finally{await context.close();}
});

test('template finder recognizes the published rubric worksheet separately from references and saves its prior search on Back',async({page},testInfo)=>{
  await page.setViewportSize({width:320,height:800});
  let downloads=0;
  page.on('download',()=>downloads++);
  await page.goto('/templates');
  const finder=page.getByRole('search',{name:'بحث القوالب المرجعية'});
  const field=finder.getByRole('searchbox');
  const {topic,sheet}=samples[0];
  const original='بحث تجريبي غير مطابق ZZ-271';
  await field.fill(original);
  const example=finder.getByRole('button',{name:'ورقة دليل التقييم: '+sheet.filename,exact:true});
  await example.press('Enter');
  await expect(field).toHaveValue(sheet.filename);
  await expect(field).toBeFocused();
  let result=finder.getByRole('link',{name:'افتح ورقة دليل التقييم للموضوع '+topic.number+': '+sheet.filename,exact:true});
  await expect(result).toHaveAttribute('href','/learn/'+topic.slug+'#reader-rubric');
  await expect(finder.getByRole('status')).toContainText('مش بطاقة مرجعية أو مسودة مشروع أو قالب محاضرة');
  await expect(finder.getByRole('list',{name:'نتائج بحث القوالب'})).toHaveCount(0);
  await field.press('Enter');
  await expect(result).toBeFocused();
  expect((await result.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
  await result.screenshot({path:testInfo.outputPath('template-rubric-320.png')});
  await result.press('Enter');
  await expect(page).toHaveURL('/learn/'+topic.slug+'#reader-rubric');
  await expect(page.locator('#reader-rubric')).toBeFocused();
  expect(downloads).toBe(0);
  await page.goBack();
  await expect(field).toHaveValue(sheet.filename);
  await expect(result).toBeFocused();
  await finder.getByRole('button',{name:'استرجع بحثك قبل الاقتراح',exact:true}).press('Enter');
  await expect(field).toHaveValue(original);
  await expect(field).toBeFocused();
  expect(await page.evaluate(()=>JSON.stringify([localStorage,sessionStorage]))).not.toContain('ZZ-271');
  for(const {topic,sheet} of samples){
    for(const query of ['«'+sheet.filename.toUpperCase()+'»،',sheet.path]){
      await field.fill(query);
      result=finder.getByRole('link',{name:'افتح ورقة دليل التقييم للموضوع '+topic.number+': '+sheet.filename,exact:true});
      await expect(result).toHaveAttribute('href','/learn/'+topic.slug+'#reader-rubric');
      await expect(result).not.toHaveAttribute('download');
      await expect(finder.getByRole('list',{name:'نتائج بحث القوالب'})).toHaveCount(0);
    }
  }
  await field.press('Enter');
  await result.press('Enter');
  await expect(page).toHaveURL('/learn/'+samples[1].topic.slug+'#reader-rubric');
  await expect(page.locator('#reader-rubric')).toBeFocused();
  const [file]=await Promise.all([page.waitForEvent('download'),page.getByRole('link',{name:'تنزيل ورقة دليل التقييم الذاتي: '+samples[1].sheet.filename,exact:true}).press('Enter')]);
  expect(file.suggestedFilename()).toBe(samples[1].sheet.filename);
  expect(readFileSync(await file.path(),'utf8')).toBe(samples[1].sheet.text);
  await page.goBack();
  await expect(field).toHaveValue(samples[1].sheet.path);
  await expect(result).toBeFocused();
  await field.fill('/tmp/'+sheet.filename);
  await expect(finder.getByRole('link',{name:/افتح ورقة دليل التقييم للموضوع/})).toHaveCount(0);
  await field.fill(sheet.filename.slice(0,-3));
  await expect(finder.getByRole('link',{name:/افتح ورقة دليل التقييم للموضوع/})).toHaveCount(0);
  await field.fill('DESIGN.md');
  await expect(finder.getByRole('list',{name:'نتائج بحث القوالب'})).toContainText('DESIGN.md');
  expect(downloads).toBe(1);
});

for(const javaScriptEnabled of [true,false]){
  test(`template page links to the separate rubric directory and keeps 14 reference cards (scripts ${javaScriptEnabled})`,async({browser,baseURL})=>{
    const context=await browser.newContext({baseURL,javaScriptEnabled,viewport:{width:320,height:800}});
    try{
      const page=await context.newPage();
      let downloads=0;
      page.on('download',()=>downloads++);
      await page.goto('/templates');
      await expect(page.getByRole('article')).toHaveCount(14);
      const chooser=page.getByRole('navigation',{name:'شو بدك تستخدم؟',exact:true});
      await expect(chooser.getByRole('link')).toHaveCount(4);
      const rubric=chooser.getByRole('link',{name:'اختَر ورقة حسب الموضوع'});
      await expect(rubric).toHaveAccessibleDescription(/58 ورقة فارغة.*مش نتيجة تقييم محفوظة/);
      const nav=page.getByRole('navigation',{name:'تصفّح الملفات المتاحة بدون بحث'});
      const link=nav.getByRole('link',{name:'فهرس أوراق دليل التقييم',exact:true});
      await expect(link).toHaveAttribute('href','/learn/rubric-worksheets');
      expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await link.press('Enter');
      await expect(page).toHaveURL('/learn/rubric-worksheets');
      await expect(page.locator('[data-rubric-topic]')).toHaveCount(58);
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
      expect(downloads).toBe(0);
    }finally{await context.close();}
  });
}
