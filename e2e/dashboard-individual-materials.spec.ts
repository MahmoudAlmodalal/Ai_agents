import { expect,test } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { getAllTopics } from '../src/lib/topicRegistry';
import { getTopicLearningContent } from '../src/lib/learningContent';
import { rubricEvidenceWorksheet } from '../src/lib/rubricEvidenceWorksheet';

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
