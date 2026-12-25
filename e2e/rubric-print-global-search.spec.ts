import { expect,test } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { getAllTopics } from '../src/lib/topicRegistry';
import { getTopicLearningContent } from '../src/lib/learningContent';
import { rubricPrintSheet } from '../src/lib/rubricPrintSheet';

const topics=getAllTopics();
const examples=[topics[0],topics[57]].map(topic=>({topic,form:rubricPrintSheet(topic,getTopicLearningContent(topic.slug))!}));
const first=examples[0];
test('home print file lookup bypasses full-body search and keeps the filter and exact result on Back',async({page},testInfo)=>{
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
  for(const {topic,form} of examples){
    await field.fill('«'+form.filename.toUpperCase()+'»،');
    await expect(result).toHaveAttribute('href','/learn/'+topic.slug+'#reader-rubric-print');
    await expect(result).toHaveAccessibleName('افتح نسخة الطباعة للموضوع '+topic.number+': '+form.filename);
    await expect(page.locator('.filter-toolbar [aria-live=polite]')).toContainText('نسخة HTML فارغة للطباعة');
    await expect(page.locator('#topics article.topic-card')).toHaveCount(0);
    await expect(page.locator('#catalog-full-search-title')).toHaveCount(0);
    await field.fill(form.path);
    await expect(result).toHaveAttribute('href','/learn/'+topic.slug+'#reader-rubric-print');
    await field.press('Enter');
    await expect(result).toBeFocused();
    expect((await result.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await result.locator('..').screenshot({path:testInfo.outputPath(topic.slug+'-home-print.png')});
    await result.press('Enter');
    await expect(page).toHaveURL('/learn/'+topic.slug+'#reader-rubric-print');
    await expect(page.locator('#reader-rubric-print')).toBeFocused();
    expect(downloads).toBe(0);
    await page.goBack();
    await expect(result).toBeFocused();
    await page.getByRole('button',{name:'ارجع لتعديل البحث',exact:true}).press('Enter');
    await expect(field).toHaveValue(form.path);
  }
  await favorite.press('Enter');
  await expect(favorite).toHaveAttribute('aria-pressed','true');
  await expect(result).toBeVisible();
  await field.press('Enter');
  await result.press('Enter');
  await expect(page).toHaveURL('/learn/'+examples[1].topic.slug+'#reader-rubric-print');
  await page.goBack();
  await expect(result).toBeFocused();
  await expect(favorite).toHaveAttribute('aria-pressed','true');
  await page.getByRole('button',{name:'ارجع لتعديل البحث',exact:true}).press('Enter');
  await expect(field).toHaveValue(examples[1].form.path);
  for(const invalid of ['/tmp/'+first.form.filename,'rubric-evidence-not-a-topic-print.html',first.form.filename+'.bak']){
    await field.fill(invalid);
    await expect(result).toHaveCount(0);
  }
  expect(downloads).toBe(0);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
});

test('404 recovery opens the exact print control and downloads only on explicit action',async({page},testInfo)=>{
  await page.setViewportSize({width:320,height:800});
  let downloads=0;
  page.on('download',()=>downloads++);
  await page.goto('/learn/missing-print-worksheet');
  const region=page.getByRole('region',{name:'دور على الدرس اللي كنت بدك تفتحه'});
  const field=page.getByRole('searchbox',{name:'اسم الدرس أو رقمه'});
  for(const {topic,form} of examples){
    await field.fill(form.path);
    const link=region.getByRole('link',{name:'افتح نسخة الطباعة للموضوع '+topic.number+': '+form.filename,exact:true});
    await expect(link).toHaveAttribute('href','/learn/'+topic.slug+'#reader-rubric-print');
    await expect(region.getByRole('status')).toContainText('نسخة HTML فارغة للطباعة');
    await expect(region.getByRole('status')).toContainText('بدون تنزيل تلقائي');
    await field.press('Enter');
    await expect(link).toBeFocused();
    await link.press('Enter');
    await expect(page).toHaveURL('/learn/'+topic.slug+'#reader-rubric-print');
    await expect(page.locator('#reader-rubric-print')).toBeFocused();
    const n=downloads;
    const [file]=await Promise.all([page.waitForEvent('download'),page.getByRole('link',{name:'تنزيل ورقة دليل التقييم للطباعة: '+form.filename,exact:true}).press('Enter')]);
    expect(downloads).toBe(n+1);
    expect(readFileSync(await file.path(),'utf8')).toBe(form.html);
    await page.goBack();
    await expect(field).toHaveValue(form.path);
    await expect(link).toBeFocused();
  }
  await field.fill('/tmp/'+first.form.filename);
  await expect(region.getByRole('link',{name:/افتح نسخة الطباعة للموضوع/})).toHaveCount(0);
  expect(downloads).toBe(2);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
});

test('template finder distinguishes print from Markdown, and suggestion undo and Back keep query private',async({page},testInfo)=>{
  await page.setViewportSize({width:320,height:800});
  let downloads=0;
  page.on('download',()=>downloads++);
  await page.goto('/templates');
  const finder=page.getByRole('search',{name:'بحث القوالب المرجعية'});
  const field=finder.getByRole('searchbox');
  const marker='private-print-search-test-ZZ';
  await field.fill(marker);
  await finder.getByRole('button',{name:'نسخة الطباعة: '+first.form.filename,exact:true}).press('Enter');
  await expect(field).toHaveValue(first.form.filename);
  const result=finder.getByRole('link',{name:'افتح نسخة الطباعة للموضوع '+first.topic.number+': '+first.form.filename,exact:true});
  await expect(result).toHaveAttribute('href','/learn/'+first.topic.slug+'#reader-rubric-print');
  await expect(finder.getByRole('status')).toContainText('نسخة HTML فارغة للطباعة');
  await expect(finder.getByRole('list',{name:'نتائج بحث القوالب'})).toHaveCount(0);
  await field.press('Enter');
  await expect(result).toBeFocused();
  expect((await result.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await result.screenshot({path:testInfo.outputPath('template-print-result.png')});
  await result.press('Enter');
  await expect(page).toHaveURL('/learn/'+first.topic.slug+'#reader-rubric-print');
  await expect(page.locator('#reader-rubric-print')).toBeFocused();
  expect(downloads).toBe(0);
  await page.goBack();
  await expect(field).toHaveValue(first.form.filename);
  await expect(result).toBeFocused();
  await finder.getByRole('button',{name:'استرجع بحثك قبل الاقتراح',exact:true}).press('Enter');
  await expect(field).toHaveValue(marker);
  expect(await page.evaluate(()=>JSON.stringify([localStorage,sessionStorage]))).not.toContain(marker);
  for(const {topic,form} of examples){
    await field.fill(form.path);
    const link=finder.getByRole('link',{name:'افتح نسخة الطباعة للموضوع '+topic.number+': '+form.filename,exact:true});
    await expect(link).toHaveAttribute('href','/learn/'+topic.slug+'#reader-rubric-print');
    await expect(link).not.toHaveAttribute('download');
  }
  await field.fill('/tmp/'+first.form.filename);
  await expect(finder.getByRole('link',{name:/افتح نسخة الطباعة للموضوع/})).toHaveCount(0);
  await field.fill('DESIGN.md');
  await expect(finder.getByRole('list',{name:'نتائج بحث القوالب'})).toContainText('DESIGN.md');
  expect(downloads).toBe(0);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
});
