import {expect,test} from '@playwright/test';
import {PRODUCTION_WORKSHEETS,productionWorksheetPath} from '../src/lib/productionAnchors';
import {getAllTopics} from '../src/lib/topicRegistry';
import {getTopicLearningContent} from '../src/lib/learningContent';
import {rubricEvidenceWorksheet} from '../src/lib/rubricEvidenceWorksheet';

const arabic=(number:number)=>String(number).replace(/\d/g,digit=>'٠١٢٣٤٥٦٧٨٩'[Number(digit)]);
const persian=(number:number)=>String(number).replace(/\d/g,digit=>'۰۱۲۳۴۵۶۷۸۹'[Number(digit)]);
const finderName='بحث القوالب المرجعية';

test('explicit production lecture numbers resolve the exact blank worksheet without conflating core topics',async({page})=>{
  await page.setViewportSize({width:320,height:800});
  let downloads=0;page.on('download',()=>downloads++);
  await page.goto('/templates');
  const finder=page.getByRole('search',{name:finderName});
  const field=finder.getByRole('searchbox'),status=finder.getByRole('status');
  for(const [index,item] of PRODUCTION_WORKSHEETS.entries()){
    const query=index%3===0?'محاضرة '+arabic(item.lesson):index%3===1?'محاضرة رقم '+persian(item.lesson):'Lecture #'+item.lesson;
    await field.fill(query);
    const result=finder.getByRole('link',{name:'افتح قالب المحاضرة '+item.artifact,exact:true});
    await expect(result).toHaveAttribute('href',productionWorksheetPath(item.lesson,item.id));
    await expect(result).not.toHaveAttribute('download');
    await expect(status).toContainText('رقم محاضرة إنتاج، مش رقم موضوع أساسي');
    await expect(status).toContainText('قالب محاضرة إنتاج فارغ');
    await expect(finder.getByRole('list',{name:'نتائج بحث القوالب'})).toHaveCount(0);
    await field.press('Enter');
    await expect(result).toBeFocused();
    await expect(page).toHaveURL('/templates');
    if(item.lesson===16||item.lesson===20){
      await page.evaluate(()=>document.documentElement.style.setProperty('font-size','32px','important'));
      const box=(await result.boundingBox())!;
      expect(box.height).toBeGreaterThanOrEqual(44);
      expect(box.x).toBeGreaterThanOrEqual(0);
      expect(box.x+box.width).toBeLessThanOrEqual(320.1);
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
      await page.evaluate(()=>document.documentElement.style.removeProperty('font-size'));
      await result.press('Enter');
      await expect(page).toHaveURL(productionWorksheetPath(item.lesson,item.id));
      const target=page.locator('#'+item.id);
      await expect(target).toBeFocused();
      await expect(target.locator('..').locator('textarea')).toBeVisible();
      await expect(target.locator('..').locator('a[download="'+item.artifact+'"]')).toHaveCount(1);
      await page.goBack();
      await expect(field).toHaveValue(query);
      await expect(result).toBeFocused();
    }
  }
  for(const query of ['محاضرة ۱۳','Lecture #21','محاضرة 999']){
    await field.fill(query);
    await expect(status).toContainText('ما في قالب محاضرة إنتاج بهذا الرقم');
    const result=finder.getByRole('link',{name:/افتح فهرس قوالب محاضرات الإنتاج/});
    await expect(result).toHaveAttribute('href','#production-worksheets');
    await expect(result).not.toHaveAttribute('download');
    await field.press('Enter');
    await expect(result).toBeFocused();
  }
  await finder.getByRole('link',{name:/افتح فهرس قوالب محاضرات الإنتاج/}).press('Enter');
  await expect(page).toHaveURL('/templates#production-worksheets');
  await expect(page.locator('#production-worksheets')).toBeFocused();
  expect(downloads).toBe(0);
});

test('explicit core topic numbers find the blank evidence worksheet, not production lecture or reference cards',async({page})=>{
  await page.setViewportSize({width:320,height:800});
  let downloads=0;page.on('download',()=>downloads++);
  await page.goto('/templates');
  const finder=page.getByRole('search',{name:finderName});
  const field=finder.getByRole('searchbox'),status=finder.getByRole('status');
  for(const [number,query] of [[16,'درس ١٦'],[20,'موضوع ۲۰'],[16,'Lesson 16'],[20,'Topic 20']] as const){
    const topic=getAllTopics().find(t=>Number(t.number)===number)!;
    const sheet=rubricEvidenceWorksheet(topic,getTopicLearningContent(topic.slug))!;
    await field.fill(query);
    const result=finder.getByRole('link',{name:'افتح ورقة دليل التقييم للموضوع '+topic.number+': '+sheet.filename,exact:true});
    await expect(result).toHaveAttribute('href','/learn/'+topic.slug+'#reader-rubric');
    await expect(status).toContainText('رقم موضوع أساسي، مش رقم محاضرة إنتاج');
    await expect(status).toContainText('ورقة دليل تقييم ذاتي فارغة');
    await expect(finder.getByRole('list',{name:'نتائج بحث القوالب'})).toHaveCount(0);
    await field.press('Enter');await expect(result).toBeFocused();
    if(query==='درس ١٦'){
      await result.press('Enter');
      await expect(page).toHaveURL('/learn/'+topic.slug+'#reader-rubric');
      await expect(page.locator('#reader-rubric')).toBeFocused();
      await page.goBack();
      await expect(field).toHaveValue(query);
      await expect(result).toBeFocused();
    }
  }
  for(const query of ['موضوع ٩٩','Lesson 0']){
    await field.fill(query);
    await expect(status).toContainText('ما في ورقة دليل تقييم للموضوع بهذا الرقم');
    const result=finder.getByRole('link',{name:/افتح فهرس أوراق دليل التقييم/});
    await expect(result).toHaveAttribute('href','/learn/rubric-worksheets');
    await field.press('Enter');await expect(result).toBeFocused();
  }
  const recovery=finder.getByRole('link',{name:'افتح فهرس أوراق دليل التقييم',exact:true});
  await recovery.press('Enter');
  await expect(page).toHaveURL('/learn/rubric-worksheets');
  await page.goBack();
  await expect(field).toHaveValue('Lesson 0');
  await expect(recovery).toBeFocused();
  await field.fill('16');
  await expect(finder.getByRole('link',{name:/افتح قالب المحاضرة|افتح ورقة دليل التقييم للموضوع/})).toHaveCount(0);
  await field.fill('محاضرة 20 extra');
  await expect(finder.getByRole('link',{name:/افتح قالب المحاضرة|افتح ورقة دليل التقييم للموضوع/})).toHaveCount(0);
  expect(downloads).toBe(0);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
});

test('all 58 core topic numbers resolve the exact current blank rubric without opening it',async({page})=>{
  await page.setViewportSize({width:320,height:800});
  const topics=getAllTopics();
  expect(topics).toHaveLength(58);
  let downloads=0;page.on('download',()=>downloads++);
  await page.goto('/templates');
  const finder=page.getByRole('search',{name:finderName});
  const field=finder.getByRole('searchbox');
  for(const topic of topics){
    const sheet=rubricEvidenceWorksheet(topic,getTopicLearningContent(topic.slug))!;
    const query='درس '+arabic(Number(topic.number));
    await field.fill(query);
    const result=finder.getByRole('link',{name:'افتح ورقة دليل التقييم للموضوع '+topic.number+': '+sheet.filename,exact:true});
    await expect(result).toHaveAttribute('href','/learn/'+topic.slug+'#reader-rubric');
    await expect(result).not.toHaveAttribute('download');
    await expect(finder.getByRole('link',{name:/افتح قالب المحاضرة/})).toHaveCount(0);
  }
  await field.press('Enter');
  await expect(finder.getByRole('link',{name:/افتح ورقة دليل التقييم للموضوع/})).toBeFocused();
  await expect(page).toHaveURL('/templates');
  expect(downloads).toBe(0);
});

test('without scripts the distinct numbered routes remain available from native lists',async({browser,baseURL})=>{
  const context=await browser.newContext({baseURL,javaScriptEnabled:false,viewport:{width:320,height:800}});
  try{
    const page=await context.newPage();
    await page.goto('/templates');
    const chooser=page.getByRole('navigation',{name:'شو بدك تستخدم؟'});
    await expect(chooser.getByRole('link',{name:'اختَر ورقة حسب الموضوع'})).toHaveAttribute('href','/learn/rubric-worksheets');
    await chooser.getByRole('link',{name:'قوالب مسار الإنتاج ↓'}).press('Enter');
    await expect(page).toHaveURL('/templates#production-worksheets');
    await expect(page.getByRole('navigation',{name:'انتقل لبطاقة القالب حسب رقم المحاضرة'}).getByRole('link')).toHaveCount(7);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
  }finally{await context.close();}
});
