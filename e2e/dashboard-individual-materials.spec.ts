import { expect,test } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { getAllTopics } from '../src/lib/topicRegistry';
import { getTopicLearningContent } from '../src/lib/learningContent';
import { rubricEvidenceWorksheet } from '../src/lib/rubricEvidenceWorksheet';
import { MODEL_COMPARISON_MATERIALS } from '../src/data/modelComparisonMaterials';

for(const javaScriptEnabled of [true,false]){
  test(`dashboard single-file choices open only public sources (scripts ${javaScriptEnabled})`,async({browser,baseURL},testInfo)=>{
    const context=await browser.newContext({baseURL,javaScriptEnabled,viewport:{width:320,height:800}});
    try{
      const page=await context.newPage();
      const marker='private-bookmark-not-in-public-source';
      const downloads:string[]=[];
      page.on('download',file=>downloads.push(file.suggestedFilename()));
      await page.goto('/dashboard#course-materials-download');
      if(javaScriptEnabled){
        await page.evaluate(value=>localStorage.setItem('engineering_guide_bookmarks',JSON.stringify([value])),marker);
        await page.reload();
      }
      const choices=page.getByRole('navigation',{name:'بدك ملف واحد بدل الحزمة؟'});
      await expect(choices).toContainText('وما بينقل سجلاتك');
      const training=choices.getByRole('link',{name:'ابحث باسم ملف التدريب',exact:true});
      const rubric=choices.getByRole('link',{name:'اختَر ورقة دليل التقييم',exact:true});
      await expect(training).toHaveAccessibleDescription(/افتح شرح الاسم المطابق أولًا/);
      await expect(rubric).toHaveAccessibleDescription(/ورقة فارغة.*ليست تقييمك المحفوظ/);
      for(const link of [training,rubric]){
        expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        await expect(link).not.toHaveAttribute('download');
      }
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
      if(!javaScriptEnabled){
        await expect(page.getByTestId('course-materials-export')).toBeDisabled();
        await expect(page.getByTestId('archive-readiness')).toContainText('أوراق دليل التقييم');
      }
      await choices.screenshot({path:testInfo.outputPath('individual-materials-320.png')});
      await training.press('Enter');
      await expect(page).toHaveURL('/learn/training-files');
      await expect(page.locator('[data-training-kind]')).toHaveCount(77);
      await page.locator('[data-training-kind]').getByRole('link',{name:'افتح شرح الملف: quantity_lab.py',exact:true}).press('Enter');
      await expect(page).toHaveURL('/learn/python-backend-foundation#python-type-hints-lab');
      expect(downloads).toEqual([]);
      const file=page.locator('a[download="quantity_lab.py"]');
      const [lab]=await Promise.all([page.waitForEvent('download'),file.press('Enter')]);
      expect(lab.suggestedFilename()).toBe('quantity_lab.py');
      expect(readFileSync(await lab.path(),'utf8')).toBe(await page.locator('section[aria-labelledby="python-type-hints-lab"] pre code').textContent());
      await page.goBack();
      await expect(page).toHaveURL('/learn/training-files');
      await page.goBack();
      await expect(page).toHaveURL('/dashboard#course-materials-download');
      await rubric.press('Enter');
      await expect(page).toHaveURL('/learn/rubric-worksheets');
      await expect(page.locator('[data-rubric-topic]')).toHaveCount(58);
      const topic=getAllTopics()[0];
      const sheet=rubricEvidenceWorksheet(topic,getTopicLearningContent(topic.slug))!;
      await page.locator('[data-rubric-topic="'+topic.slug+'"] [data-rubric-directory-format="markdown"]').press('Enter');
      await expect(page).toHaveURL('/learn/'+topic.slug+'#reader-rubric');
      expect(downloads).toEqual(['quantity_lab.py']);
      const worksheet=page.getByRole('link',{name:'تنزيل ورقة دليل التقييم الذاتي: '+sheet.filename,exact:true});
      const [download]=await Promise.all([page.waitForEvent('download'),worksheet.press('Enter')]);
      expect(download.suggestedFilename()).toBe(sheet.filename);
      const bytes=readFileSync(await download.path(),'utf8');
      expect(bytes).toBe(sheet.text);
      expect(bytes).not.toContain(marker);
      expect(downloads).toEqual(['quantity_lab.py',sheet.filename]);
      if(javaScriptEnabled)expect(await page.evaluate(()=>localStorage.getItem('engineering_guide_bookmarks'))).toBe(JSON.stringify([marker]));
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }finally{await context.close();}
  });
}

const readme=readFileSync('README.md','utf8');
const comparisonGuide=readme.split('### جرّب مقارنة موديلين بدون بيانات مشروعك')[1]?.split('### اختَر طريقة الاحتفاظ بالمحتوى')[0]??'';
const comparisonRows=[...comparisonGuide.matchAll(/^\| `([\w.-]+)` \| `(\/[\w/-]+#[\w-]+)` \|/gm)].map(([,filename,href])=>({filename,href}));

for(const javaScriptEnabled of [true,false]){
  test(`dashboard and README lead to each exact public model-comparison file (scripts ${javaScriptEnabled})`,async({browser,baseURL})=>{
    expect(comparisonRows).toEqual(MODEL_COMPARISON_MATERIALS.map(({filename,href})=>({filename,href})));
    const context=await browser.newContext({baseURL,javaScriptEnabled,viewport:{width:320,height:800}});
    try{
      const page=await context.newPage();
      const marker='PRIVATE-SYNTHETIC-BOOKMARK';
      const downloads:string[]=[];
      page.on('download',file=>downloads.push(file.suggestedFilename()));
      await page.goto('/dashboard#course-materials-download');
      if(javaScriptEnabled)await page.evaluate(value=>localStorage.setItem('engineering_guide_bookmarks',JSON.stringify([value])),marker);
      const choices=page.getByRole('navigation',{name:'بدك ملف واحد بدل الحزمة؟'});
      const link=choices.getByRole('link',{name:'افتح مواد مقارنة الموديلات',exact:true});
      await expect(link).toHaveAccessibleDescription(/ملف أسئلة اصطناعي موحّد وقالب مقارنة فارغ.*ما فيها نتائج موديل أو بياناتك/);
      await expect(link).not.toHaveAttribute('download');
      expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await link.press('Enter');
      await expect(page).toHaveURL('/learn/training-files#model-comparison-materials');
      const heading=page.locator('#model-comparison-materials');
      await expect(heading).toBeFocused();
      await expect(heading).toBeInViewport();
      const directory=page.getByRole('region',{name:'مواد مقارنة الموديلات (2)',exact:true});
      await expect(directory.locator('[data-model-comparison-path]')).toHaveCount(2);
      expect(downloads).toEqual([]);
      for(const [index,material] of MODEL_COMPARISON_MATERIALS.entries()){
        const source=directory.getByRole('link',{name:'افتح شرح مادة المقارنة: '+material.filename,exact:true});
        await expect(source).toHaveAttribute('href',comparisonRows[index].href);
        await source.press('Enter');
        await expect(page).toHaveURL(material.href);
        const target=page.locator('#'+material.href.split('#')[1]);
        if(javaScriptEnabled)await expect(target.locator('..')).toHaveAttribute('open','');
        else if(await target.locator('..').getAttribute('open')===null)await target.press('Enter');
        const download=page.locator('a[download="'+material.filename+'"]');
        await expect(download).toBeVisible();
        expect(downloads).toEqual(MODEL_COMPARISON_MATERIALS.slice(0,index).map(item=>item.filename));
        const [file]=await Promise.all([page.waitForEvent('download'),download.press('Enter')]);
        expect(file.suggestedFilename()).toBe(material.filename);
        const bytes=readFileSync(await file.path(),'utf8');
        expect(bytes).toBe(material.contents);
        expect(bytes).not.toContain(marker);
        expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
        await page.goBack();
        await expect(page).toHaveURL('/learn/training-files#model-comparison-materials');
      }
      if(javaScriptEnabled)expect(await page.evaluate(()=>localStorage.getItem('engineering_guide_bookmarks'))).toBe(JSON.stringify([marker]));
      expect(downloads).toEqual(MODEL_COMPARISON_MATERIALS.map(item=>item.filename));
    }finally{await context.close();}
  });
}
