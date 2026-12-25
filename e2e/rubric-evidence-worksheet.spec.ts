import { expect,test } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import { getAllTopics } from '../src/lib/topicRegistry';
import { getTopicLearningContent } from '../src/lib/learningContent';
import { rubricEvidenceWorksheet } from '../src/lib/rubricEvidenceWorksheet';

const topics=getAllTopics();
const key='ai-agents-practical-assessments-v1';
for(const javaScriptEnabled of [true,false]){
  test(`the rubric worksheet downloads the actual blank criteria without changing ratings (scripts ${javaScriptEnabled})`,async({browser,baseURL},testInfo)=>{
    const context=await browser.newContext({baseURL,viewport:{width:320,height:800},javaScriptEnabled});
    try{
      const page=await context.newPage();
      for(const slug of ['project-idea-mvp','frontend-architecture-planning']){
        const topic=topics.find(t=>t.slug===slug)!;
        const content=getTopicLearningContent(slug)!;
        const sheet=rubricEvidenceWorksheet(topic,content)!;
        await page.goto('/learn/'+slug+'#reader-rubric');
        const heading=page.locator('#reader-rubric');
        await expect(heading).toBeFocused();
        const rubric=heading.locator('xpath=ancestor::section[1]');
        const panel=rubric.getByRole('complementary',{name:'ورقة دليل التقييم الذاتي الفارغة'});
        await expect(panel).toContainText('ما فيها اختياراتك أو نتيجة مفترضة');
        const link=panel.getByRole('link',{name:'تنزيل ورقة دليل التقييم الذاتي: '+sheet.filename,exact:true});
        expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        expect((await panel.boundingBox())!.width).toBeGreaterThanOrEqual(195);
        expect(await panel.locator('bdi').filter({hasText:sheet.filename}).evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
        const ratings=rubric.getByRole('combobox',{name:'اختيارك للتقييم الذاتي',exact:true});
        if(javaScriptEnabled){
          await expect(ratings).toHaveCount(content.practicalAssessment.criteria.length);
          await ratings.first().selectOption(content.practicalAssessment.scale.levels.at(-1)!.id);
        }else await expect(ratings).toHaveCount(0);
        const snapshot=await page.evaluate(key=>localStorage.getItem(key),key);
        const [download]=await Promise.all([page.waitForEvent('download'),link.press('Enter')]);
        expect(download.suggestedFilename()).toBe(sheet.filename);
        expect(readFileSync(await download.path(),'utf8')).toBe(sheet.text);
        expect(await page.evaluate(key=>localStorage.getItem(key),key)).toBe(snapshot);
        await expect(link).toBeFocused();
        expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
        await panel.screenshot({path:testInfo.outputPath(slug+'-worksheet.png')});
      }
    }finally{await context.close();}
  });
}

test('both actual extracted archives include all 58 blank criterion worksheets, not learner ratings',async({page,browser},testInfo)=>{
  await page.goto('/learn/project-idea-mvp#reader-rubric');
  const content=getTopicLearningContent('project-idea-mvp')!;
  const rubric=page.locator('#reader-rubric').locator('xpath=ancestor::section[1]');
  await rubric.getByRole('combobox',{name:'اختيارك للتقييم الذاتي'}).first().selectOption(content.practicalAssessment.scale.levels.at(-1)!.id);
  await page.goto('/dashboard');
  await expect(page.getByTestId('archive-readiness')).toContainText('الحزمتان جاهزتان للتجهيز',{timeout:30000});
  const context=await browser.newContext({offline:true,javaScriptEnabled:false,viewport:{width:320,height:800}});
  try{
    const reader=await context.newPage();
    const requests:string[]=[];
    reader.on('request',request=>{if(/^https?:/.test(request.url()))requests.push(request.url());});
    for(const [label,kind] of [['تنزيل مواد المسار فقط','materials'],['تنزيل الحزمة مع سجلاتي','personal']] as const){
      const [zip]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:label,exact:true}).press('Enter')]);
      const root=testInfo.outputPath(kind);
      const extracted=spawnSync('python3',['-m','zipfile','-e',await zip.path(),root],{encoding:'utf8'});
      expect(extracted.status,extracted.stderr).toBe(0);
      const manifest=JSON.parse(readFileSync(root+'/resources/availability-manifest.json','utf8'));
      expect(manifest.includedRubricEvidenceWorksheets).toHaveLength(58);
      expect(manifest.includedRubricEvidenceWorksheets.reduce((sum:number,row:{criteria:number})=>sum+row.criteria,0)).toBe(116);
      expect(manifest.trainingFileIndex.entries).toBe(77);
      for(const topic of topics){
        const sheet=rubricEvidenceWorksheet(topic,getTopicLearningContent(topic.slug))!;
        expect(readFileSync(root+'/'+sheet.path,'utf8')).toBe(sheet.text);
      }
      const sheet=rubricEvidenceWorksheet(topics.find(t=>t.slug==='project-idea-mvp')!,content)!;
      await reader.goto(pathToFileURL(root+'/course/topics/project-idea-mvp/lesson.html').href);
      const panel=reader.getByRole('complementary',{name:'ورقة دليل التقييم الذاتي الفارغة'});
      const link=panel.getByRole('link',{name:'افتح ورقة دليل التقييم الذاتي: '+sheet.filename,exact:true});
      await expect(link).toHaveAttribute('href','./'+sheet.filename);
      expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      expect(await reader.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
      const expected=pathToFileURL(root+'/'+sheet.path).href;
      const opened=Promise.any([
        reader.waitForEvent('download',{timeout:6000}).then(file=>({file})),
        reader.waitForURL(expected,{timeout:6000}).then(()=>({file:null})),
      ]);
      await link.press('Enter');
      const {file}=await opened;
      if(file)expect(readFileSync(await file.path(),'utf8')).toBe(sheet.text);
      else await expect(reader).toHaveURL(expected);
      expect(requests).toEqual([]);
    }
  }finally{await context.close();}
});
