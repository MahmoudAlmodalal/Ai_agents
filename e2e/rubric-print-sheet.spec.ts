import { expect,test,type Page } from '@playwright/test';
import { readFileSync,copyFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import { getAllTopics,getTopicBySlug } from '../src/lib/topicRegistry';
import { getTopicLearningContent } from '../src/lib/learningContent';
import { rubricPrintSheet } from '../src/lib/rubricPrintSheet';

const slug='python-backend-foundation';
const topic=getTopicBySlug(slug)!;
const content=getTopicLearningContent(slug)!;
const sample=rubricPrintSheet(topic,content)!;
async function checkPrint(reader:Page,path:string,pdfPath:string,topicSlug:string){
  const content=getTopicLearningContent(topicSlug)!;
  await reader.goto(pathToFileURL(path).href);
  await expect(reader.locator('html')).toHaveAttribute('dir','rtl');
  const criteria=reader.locator('[data-print-criterion]');
  await expect(criteria).toHaveCount(content.practicalAssessment.criteria.length);
  for(const [index,criterion] of content.practicalAssessment.criteria.entries()){
    const panel=criteria.nth(index);
    await expect(panel).toContainText(criterion.name);
    await expect(panel).toContainText(criterion.evidencePrompt);
    await expect(panel.locator('.writing-line')).toHaveCount(11);
    expect(await panel.locator('.writing-line').allTextContents()).toEqual(Array(11).fill(''));
  }
  await expect(reader.locator('.round').first().locator('.writing-line')).toHaveCount(6);
  await expect(reader.locator('script,form,input,iframe')).toHaveCount(0);
  expect(await reader.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
  await reader.emulateMedia({media:'print'});
  await expect(reader.locator('.screen-help')).toBeHidden();
  const bytes=await reader.pdf({path:pdfPath,preferCSSPageSize:true,printBackground:false});
  expect(bytes.subarray(0,5).toString()).toBe('%PDF-');
  const info=spawnSync('pdfinfo',[pdfPath],{encoding:'utf8'});
  expect(info.status,info.stderr).toBe(0);
  expect(info.stdout,topicSlug).toMatch(new RegExp('Pages:\\s+'+(content.practicalAssessment.criteria.length+1)+'\\b'));
  expect(info.stdout).toMatch(/Page size:.*\(A4\)/);
  for(const [index,criterion] of content.practicalAssessment.criteria.entries()){
    const pageNumber=String(index+2);
    const text=spawnSync('pdftotext',['-f',pageNumber,'-l',pageNumber,pdfPath,'-'],{encoding:'utf8'});
    expect(text.status,text.stderr).toBe(0);
    expect(text.stdout,topicSlug+' page '+pageNumber).toContain(criterion.id);
  }
  await reader.emulateMedia({media:'screen'});
}

for(const javaScriptEnabled of [true,false]){
  test(`native rubric print download stays blank and fits A4 without scripts (scripts ${javaScriptEnabled})`,async({browser,baseURL},testInfo)=>{
    const context=await browser.newContext({baseURL,javaScriptEnabled,viewport:{width:320,height:800}});
    try{
      const page=await context.newPage();
      let downloads=0;
      page.on('download',()=>downloads++);
      await page.goto('/learn/'+slug+'#reader-rubric');
      const print=page.getByRole('link',{name:'تنزيل ورقة دليل التقييم للطباعة: '+sample.filename,exact:true});
      if(javaScriptEnabled){
        const rubric=page.locator('#reader-rubric').locator('xpath=ancestor::section[1]');
        await rubric.getByRole('combobox',{name:'اختيارك للتقييم الذاتي'}).first().selectOption(content.practicalAssessment.scale.levels.at(-1)!.id);
      }
      const before=await page.evaluate(()=>localStorage.getItem('ai-agents-practical-assessments-v1'));
      if(javaScriptEnabled)expect(before).not.toBeNull();
      expect((await print.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await expect(print).toHaveAccessibleDescription(/معاينة طباعة A4.*لا تُرفق اختياراتك/);
      expect(downloads).toBe(0);
      await context.setOffline(true);
      const [download]=await Promise.all([page.waitForEvent('download'),print.press('Enter')]);
      expect(download.suggestedFilename()).toBe(sample.filename);
      expect(readFileSync(await download.path(),'utf8')).toBe(sample.html);
      const path=testInfo.outputPath(sample.filename);
      copyFileSync(await download.path(),path);
      const reader=await context.newPage();
      const remote:string[]=[];
      reader.on('request',request=>{if(/^https?:/.test(request.url()))remote.push(request.url());});
      await checkPrint(reader,path,testInfo.outputPath('sample.pdf'),slug);
      expect(remote).toEqual([]);
      expect(downloads).toBe(1);
      expect(await page.evaluate(()=>localStorage.getItem('ai-agents-practical-assessments-v1'))).toBe(before);
    }finally{await context.close();}
  });
}

test('both real ZIPs include every exact blank print file; all 58 materials PDFs are checked locally',async({page,browser},testInfo)=>{
  await page.goto('/learn/'+slug+'#reader-rubric');
  await page.locator('#reader-rubric').locator('xpath=ancestor::section[1]').getByRole('combobox',{name:'اختيارك للتقييم الذاتي'}).first().selectOption(content.practicalAssessment.scale.levels.at(-1)!.id);
  await page.goto('/dashboard');
  await expect(page.getByTestId('archive-readiness')).toContainText('الحزمتان جاهزتان للتجهيز',{timeout:30000});
  const context=await browser.newContext({offline:true,javaScriptEnabled:false,viewport:{width:320,height:800}});
  try{
    const reader=await context.newPage();
    const remote:string[]=[];
    reader.on('request',request=>{if(/^https?:/.test(request.url()))remote.push(request.url());});
    for(const [label,kind] of [['تنزيل مواد المسار فقط','materials'],['تنزيل الحزمة مع سجلاتي','personal']] as const){
      const [download]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:label,exact:true}).press('Enter')]);
      const root=testInfo.outputPath(kind);
      const extract=spawnSync('python3',['-m','zipfile','-e',await download.path(),root],{encoding:'utf8'});
      expect(extract.status,extract.stderr).toBe(0);
      const manifest=JSON.parse(readFileSync(root+'/resources/availability-manifest.json','utf8'));
      expect(manifest.includedRubricPrintWorksheets).toHaveLength(58);
      expect(manifest.includedRubricEvidenceWorksheets).toHaveLength(58);
      expect(manifest.trainingFileIndex.entries).toBe(77);
      const indexUrl=pathToFileURL(root+'/resources/rubric-worksheets.html').href;
      await reader.goto(indexUrl);
      const rows=reader.locator('[data-rubric-topic]');
      await expect(rows).toHaveCount(58);
      for(const topic of getAllTopics()){
        const form=rubricPrintSheet(topic,getTopicLearningContent(topic.slug))!;
        const path=root+'/'+form.path;
        expect(readFileSync(path,'utf8')).toBe(form.html);
        const row=reader.locator('[data-rubric-topic="'+topic.slug+'"]');
        await expect(row.locator('bdi.filename')).toHaveText(['rubric-evidence-'+topic.slug+'.md',form.filename]);
        await expect(row.getByRole('link',{name:'افتح ورقة دليل التقييم للطباعة: '+form.filename,exact:true})).toHaveAttribute('href','../'+form.path);
      }
      const printLink=reader.locator('[data-rubric-topic="'+slug+'"]').getByRole('link',{name:'افتح ورقة دليل التقييم للطباعة: '+sample.filename,exact:true});
      expect((await printLink.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await printLink.press('Enter');
      await expect(reader).toHaveURL(pathToFileURL(root+'/'+sample.path).href);
      for(const topic of kind==='materials'?getAllTopics():[getTopicBySlug(slug)!]){
        const form=rubricPrintSheet(topic,getTopicLearningContent(topic.slug))!;
        await checkPrint(reader,root+'/'+form.path,testInfo.outputPath(kind+'-'+topic.slug+'.pdf'),topic.slug);
      }
      expect(remote).toEqual([]);
    }
  }finally{await context.close();}
});
