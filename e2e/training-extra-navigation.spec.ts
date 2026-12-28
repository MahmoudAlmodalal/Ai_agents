import {expect,test,type Page} from '@playwright/test';
import {spawnSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import { MODEL_COMPARISON_MATERIALS } from '../src/data/modelComparisonMaterials';
import {PRODUCTION_CSV_SAMPLES} from '../src/data/productionCsvSamples';
import {SUPPLEMENTAL_TRAINING_SECTION_ID,PRODUCTION_DATA_TRAINING_SECTION_ID,CASE_STUDY_TRAINING_SECTION_ID,MODEL_COMPARISON_TRAINING_SECTION_ID,trainingFileEntryId} from '../src/lib/trainingFileIndex';

const route='/learn/training-files';
const sections=[
  [SUPPLEMENTAL_TRAINING_SECTION_ID,'data-supplemental-training-path',3],
  [PRODUCTION_DATA_TRAINING_SECTION_ID,'data-production-data-path',3],
  [CASE_STUDY_TRAINING_SECTION_ID,'data-case-study-training-path',1],
  [MODEL_COMPARISON_TRAINING_SECTION_ID,'data-model-comparison-path',2],
] as const;
const navName='الأقسام الإضافية لملفات التدريب';
const returnName='ارجع لنفس القسم في فهرس الإضافات';

async function checkNavigation(page:Page){
  const nav=page.getByRole('navigation',{name:navName,exact:true});
  await expect(nav.getByRole('link')).toHaveCount(4);
  await expect(page.locator('[data-training-kind]')).toHaveCount(77);
  for(const [id,attribute,count] of sections){
    const jump=nav.locator('a[href="#'+id+'"]');
    const box=(await jump.boundingBox())!;
    expect(box.height).toBeGreaterThanOrEqual(44);
    expect(box.width).toBeGreaterThanOrEqual(44);
    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.x+box.width).toBeLessThanOrEqual(320);
    await jump.press('Enter');
    await expect(page.locator('#'+id)).toBeFocused();
    const section=page.locator('section[aria-labelledby="'+id+'"]');
    await expect(section.locator('['+attribute+']')).toHaveCount(count);
    await expect(section.locator('[data-training-kind]')).toHaveCount(0);
    const back=section.getByRole('link',{name:returnName,exact:true});
    await expect(back).toHaveAttribute('href','#'+await jump.getAttribute('id'));
    expect((await back.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await back.press('Enter');
    await expect(jump).toBeFocused();
    await expect(jump).toBeInViewport();
  }
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
}
for(const javaScriptEnabled of [true,false]){
  test('online extras keep independent counts and exact keyboard return scripts '+javaScriptEnabled,async({browser,baseURL})=>{
    const context=await browser.newContext({baseURL,javaScriptEnabled,viewport:{width:320,height:800}});
    try{
      const page=await context.newPage();let downloads=0;page.on('download',()=>downloads++);
      await page.goto(route);
      for(const size of [16,32]){
        await page.evaluate(size=>document.documentElement.style.fontSize=size+'px',size);
        await checkNavigation(page);
      }
      expect(downloads).toBe(0);
      const data=page.locator('section[aria-labelledby="'+PRODUCTION_DATA_TRAINING_SECTION_ID+'"]');
      for(const sample of PRODUCTION_CSV_SAMPLES){
        const link=data.locator('#'+trainingFileEntryId(sample.path));
        await expect(link).not.toHaveAttribute('download');
        await expect(link).toHaveAttribute('href',new RegExp('^/learn/production/18#release-csv-sample-'));
      }
    }finally{await context.close();}
  });
}

test('actual extracted materials and personal ZIPs expose all three CSV samples directly and return to the correct extra group',async({page,browser},testInfo)=>{
  await page.goto('/dashboard');
  await expect(page.getByTestId('archive-readiness')).toContainText('الحزمتان جاهزتان للتجهيز',{timeout:30000});
  const context=await browser.newContext({offline:true,javaScriptEnabled:false,viewport:{width:320,height:800}});
  try{
    const reader=await context.newPage(),network:string[]=[];
    reader.on('request',request=>{if(/^https?:/.test(request.url()))network.push(request.url());});
    for(const [label,kind] of [['تنزيل مواد المسار فقط','materials'],['تنزيل الحزمة مع سجلاتي','personal']] as const){
      const [download]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:label,exact:true}).press('Enter')]);
      const root=testInfo.outputPath(kind);
      const unpack=spawnSync('python3',['-m','zipfile','-e',await download.path(),root],{encoding:'utf8'});
      expect(unpack.status,unpack.stderr).toBe(0);
      const directory=pathToFileURL(root+'/resources/training-files.html').href;
      await reader.goto(directory);
      for(const size of [16,32]){
        await reader.evaluate(size=>document.documentElement.style.fontSize=size+'px',size);
        await checkNavigation(reader);
      }
      const data=reader.locator('section[aria-labelledby="'+PRODUCTION_DATA_TRAINING_SECTION_ID+'"]');
      await expect(data).toContainText('خارج عدد الفهرس الأساسي');
      for(const sample of PRODUCTION_CSV_SAMPLES){
        const card=data.locator('[data-production-data-path="'+sample.path+'"]');
        const link=card.locator('#'+trainingFileEntryId(sample.path));
        await expect(link).toHaveAttribute('href','../'+sample.path);
        await expect(link).toHaveAccessibleDescription(/عينات CSV اصطناعية.*خارج عدد الفهرس الأساسي/);
        await card.locator('summary').press('Enter');
        await expect(card.locator('[data-extracted-path]')).toHaveText(sample.path);
        const [file]=await Promise.all([reader.waitForEvent('download'),link.press('Enter')]);
        expect(file.suggestedFilename()).toBe(sample.filename);
        expect(readFileSync(await file.path(),'utf8')).toBe(sample.contents);
      }
      await data.getByRole('link',{name:'افتح عينات بيانات CSV للمحاضرة 18',exact:true}).press('Enter');
      await expect(reader).toHaveURL(pathToFileURL(root+'/resources/production-data/csv-comparison.html').href);
      await reader.getByRole('link',{name:'ارجع لعينات CSV في فهرس ملفات التدريب',exact:true}).press('Enter');
      await expect(reader).toHaveURL(directory+'#'+PRODUCTION_DATA_TRAINING_SECTION_ID);
      await expect(reader.locator('#'+PRODUCTION_DATA_TRAINING_SECTION_ID)).toBeFocused();
      const comparison=reader.locator('section[aria-labelledby="'+MODEL_COMPARISON_TRAINING_SECTION_ID+'"]');
      await expect(comparison).toContainText('خارج عدد الفهرس الأساسي');
      for(const material of MODEL_COMPARISON_MATERIALS){
        const card=comparison.locator('[data-model-comparison-path="'+material.path+'"]');
        const link=card.locator('#'+trainingFileEntryId(material.path));
        await expect(link).toHaveAttribute('href','../'+material.path);
        await expect(link).toHaveAccessibleDescription(/مدخل اصطناعي ثابت وقالب فارغ/);
        await card.locator('summary').press('Enter');
        await expect(card.locator('[data-extracted-path]')).toHaveText(material.path);
        await expect(link).not.toHaveAttribute('download');
        await link.press('Enter');
        await expect(reader).toHaveURL(pathToFileURL(root+'/'+material.path).href);
        await expect(reader.locator('body')).toHaveText(material.contents);
        expect(readFileSync(root+'/'+material.path,'utf8')).toBe(material.contents);
        await reader.goBack();
        await expect(reader).toHaveURL(directory+'#'+PRODUCTION_DATA_TRAINING_SECTION_ID);
      }
      expect(network).toEqual([]);
    }
  }finally{await context.close();}
});


test('online comparison file exact name and archive path search link to the actual authored download',async({page})=>{
  await page.setViewportSize({width:320,height:800});
  await page.goto(route);
  const search=page.getByRole('searchbox',{name:'ابحث باسم ملف التدريب'});
  for(const item of MODEL_COMPARISON_MATERIALS){
    for(const query of [item.filename,item.path]){
      await search.fill(query);
      await expect(page.getByRole('search').getByRole('status')).toContainText('من مواد مقارنة الموديلات');
      const result=page.getByRole('link',{name:'افتح شرح نتيجة البحث: '+item.filename,exact:true});
      await expect(result).toHaveAttribute('href',item.href);
      await expect(result).toHaveAccessibleDescription(/مادة مقارنة أصلية/);
      await expect(result).not.toHaveAttribute('download');
      expect((await result.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await search.press('Enter');
      await expect(result).toBeFocused();
    }
  }
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
});
