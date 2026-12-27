import { expect,test } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { getTopicBySlug } from '../src/lib/topicRegistry';
import { getTopicLearningContent } from '../src/lib/learningContent';
import { rubricPrintSheet } from '../src/lib/rubricPrintSheet';

const route='/learn/rubric-worksheets';
const slug='python-backend-foundation';
const form=rubricPrintSheet(getTopicBySlug(slug)!,getTopicLearningContent(slug))!;

test('exact print name or extracted path targets the print option, not the Markdown download',async({page},testInfo)=>{
  await page.setViewportSize({width:320,height:800});
  let downloads=0;
  page.on('download',()=>downloads++);
  await page.goto(route);
  const search=page.getByRole('search',{name:'بحث أوراق دليل التقييم'});
  const field=search.getByRole('searchbox',{name:'ابحث عن ورقة دليل التقييم'});
  const results=search.getByRole('list',{name:'نتائج بحث أوراق التقييم'});
  const first=results.locator('a[data-rubric-result]');
  await field.fill('«'+form.filename.toUpperCase()+'»،');
  await expect(search.getByRole('status')).toHaveText('مطابقة اسم نسخة الطباعة: 1');
  await expect(first).toHaveAttribute('href','/learn/'+slug+'#reader-rubric-print');
  await field.fill(form.path);
  await expect(search.getByRole('status')).toHaveText('مطابقة مسار نسخة الطباعة: 1');
  await expect(results.locator('[data-rubric-extracted-path="print"]')).toHaveText(form.path);
  await expect(results.locator('[data-rubric-extracted-path="print"]')).toBeVisible();
  await expect(results.locator('[data-rubric-extracted-path="markdown"]')).toHaveCount(0);
  await expect(results.getByRole('link')).toHaveCount(2);
  await expect(results.locator('a[data-rubric-saved-result]')).toHaveAttribute('href','/saved#saved-lesson-'+slug);
  await expect(results.locator('a[data-rubric-print-result]')).toHaveCount(0);
  await results.screenshot({path:testInfo.outputPath('print-path-320.png')});
  await field.press('Enter');
  await expect(first).toBeFocused();
  await expect(page).toHaveURL(route);
  await first.press('Enter');
  await expect(page).toHaveURL('/learn/'+slug+'#reader-rubric-print');
  const target=page.locator('#reader-rubric-print');
  await expect(target).toBeFocused();
  expect(downloads).toBe(0);
  const link=target.getByRole('link',{name:'تنزيل ورقة دليل التقييم للطباعة: '+form.filename,exact:true});
  expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  const [file]=await Promise.all([page.waitForEvent('download'),link.press('Enter')]);
  expect(file.suggestedFilename()).toBe(form.filename);
  expect(readFileSync(await file.path(),'utf8')).toBe(form.html);
  await page.goBack();
  await expect(page).toHaveURL(route);
  await expect(field).toHaveValue(form.path);
  await expect(first).toBeFocused();
  await field.fill('موضوع ٣٨');
  const markdown=results.locator('a[data-rubric-result]');
  const print=results.locator('a[data-rubric-print-result]');
  await expect(markdown).toHaveAttribute('href','/learn/'+slug+'#reader-rubric');
  await expect(print).toHaveAttribute('href','/learn/'+slug+'#reader-rubric-print');
  await expect(search.getByRole('status')).toHaveText('مطابقة رقم الموضوع: 1');
  const pathSummary=results.locator('summary');
  await expect(results.locator('[data-rubric-extracted-path="print"]')).toBeHidden();
  await pathSummary.press('Enter');
  await expect(pathSummary).toBeFocused();
  await expect(results.locator('[data-rubric-extracted-path="print"]')).toHaveText(form.path);
  await expect(results.locator('[data-rubric-extracted-path="markdown"]')).toHaveText('course/topics/'+slug+'/rubric-evidence-'+slug+'.md');
  await expect(results.locator('[data-rubric-extracted-path="print"]')).toBeVisible();

  await print.press('Enter');
  await expect(page).toHaveURL('/learn/'+slug+'#reader-rubric-print');
  await expect(target).toBeFocused();
  expect(downloads).toBe(1);
  await page.goBack();
  await expect(page).toHaveURL(route);
  await expect(field).toHaveValue('موضوع ٣٨');
  await expect(print).toBeFocused();
  await expect(results.locator('[data-rubric-extracted-path="print"]')).toBeVisible();
  await expect(results.locator('[data-rubric-extracted-path="markdown"]')).toBeVisible();
  for(const invalid of ['/tmp/'+form.filename,'https://example.test/'+form.path,'wrong/'+form.path,form.filename+'.bak']){
    await field.fill(invalid);
    await expect(search.getByRole('status')).toHaveText('ما لقينا ورقة مطابقة بالفهرس.');
    await expect(results).toHaveCount(0);
  }
  await expect(page.locator('[data-rubric-topic]')).toHaveCount(58);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
  expect(downloads).toBe(1);
});

test('scriptless rubric directory shows both formats for the topic with explicit native print navigation',async({browser,baseURL})=>{
  const context=await browser.newContext({baseURL,javaScriptEnabled:false,viewport:{width:320,height:800}});
  try{
    const page=await context.newPage();
    await page.goto(route);
    const row=page.locator('[data-rubric-topic="'+slug+'"]');
    await expect(row).toContainText(form.filename);
    const print=row.locator('[data-rubric-directory-format="print"]');
    expect((await print.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await print.press('Enter');
    await expect(page).toHaveURL('/learn/'+slug+'#reader-rubric-print');
    await expect(page.locator('#reader-rubric-print')).toBeFocused();
    const link=page.getByRole('link',{name:'تنزيل ورقة دليل التقييم للطباعة: '+form.filename,exact:true});
    const [file]=await Promise.all([page.waitForEvent('download'),link.press('Enter')]);
    expect(file.suggestedFilename()).toBe(form.filename);
    expect(readFileSync(await file.path(),'utf8')).toBe(form.html);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
  }finally{await context.close();}
});
