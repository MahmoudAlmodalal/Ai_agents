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
    const link=page.getByRole('link',{name:'فهرس أوراق دليل التقييم',exact:true});
    await link.press('Enter');
    await expect(page).toHaveURL('/learn/rubric-worksheets');
    await expect(page.locator('[data-rubric-topic]')).toHaveCount(58);
  }finally{await context.close();}
});
