import { expect,test } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import { LOCAL_LABS,LOCAL_LAB_LOG } from '../src/data/localLabs';
import { getAllTopics,getTopicBySlug } from '../src/lib/topicRegistry';
import { getTopicLearningContent } from '../src/lib/learningContent';
import { rubricEvidenceWorksheet } from '../src/lib/rubricEvidenceWorksheet';

const sampleSlugs=['project-idea-mvp','nextjs-app-router'];
for(const javaScriptEnabled of [true,false]){
  test(`lab footer and same-lesson blank rubric have reciprocal navigation (scripts ${javaScriptEnabled})`,async({browser,baseURL},testInfo)=>{
    const context=await browser.newContext({baseURL,javaScriptEnabled,viewport:{width:320,height:800}});
    try{
      const page=await context.newPage();
      for(const slug of sampleSlugs){
        const lab=LOCAL_LABS.find(item=>item.slug===slug)!;
        const sheet=rubricEvidenceWorksheet(getTopicBySlug(slug)!,getTopicLearningContent(slug))!;
        const route='/learn/'+slug;
        await page.goto(route+'#'+lab.anchor);
        const footer=page.locator('#reader-lab-evidence');
        const forward=footer.getByRole('link',{name:'افتح معايير هذا الدرس وورقة الدليل الفارغة',exact:true});
        const before=await page.evaluate(()=>localStorage.getItem('ai-agents-practical-assessments-v1'));
        expect((await forward.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        await expect(footer).toContainText('لا تعطي نفسك حكمًا من نجاح المختبر وحده');
        let downloads=0;
        const countDownload=()=>downloads++;
        page.on('download',countDownload);
        const log=footer.getByRole('link',{name:'نزّل سجل المختبر الفارغ',exact:true});
        const [localLog]=await Promise.all([page.waitForEvent('download'),log.press('Enter')]);
        expect(readFileSync(await localLog.path(),'utf8')).toBe(LOCAL_LAB_LOG);
        await forward.press('Enter');
        await expect(page).toHaveURL(route+'#reader-rubric');
        await expect(page.locator('#reader-rubric')).toBeFocused();
        expect(downloads).toBe(1);
        const worksheet=page.getByRole('complementary',{name:'ورقة دليل التقييم الذاتي الفارغة'});
        const link=worksheet.getByRole('link',{name:'تنزيل ورقة دليل التقييم الذاتي: '+sheet.filename,exact:true});
        const [file]=await Promise.all([page.waitForEvent('download'),link.press('Enter')]);
        expect(readFileSync(await file.path(),'utf8')).toBe(sheet.text);
        const back=worksheet.getByRole('link',{name:'ارجع لسجل المختبر وخطوة مشروعك'});
        expect((await back.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        await worksheet.screenshot({path:testInfo.outputPath(slug+'-worksheet.png')});
        await back.press('Enter');
        await expect(page).toHaveURL(route+'#reader-lab-evidence');
        await expect(footer).toBeFocused();
        await expect(footer).toBeInViewport();
        await page.screenshot({path:testInfo.outputPath(slug+'-lab-return.png')});
        expect(downloads).toBe(2);
        expect(await page.evaluate(()=>localStorage.getItem('ai-agents-practical-assessments-v1'))).toBe(before);
        expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
        page.off('download',countDownload);
      }
      const noLab=getAllTopics().find(topic=>!LOCAL_LABS.some(lab=>lab.slug===topic.slug))!;
      await page.goto('/learn/'+noLab.slug+'#reader-rubric');
      await expect(page.getByRole('link',{name:'ارجع لسجل المختبر وخطوة مشروعك'})).toHaveCount(0);
      await expect(page.locator('#reader-lab-evidence')).toHaveCount(0);
    }finally{await context.close();}
  });
}

test('all 56 authored lab links round-trip in the two real extracted ZIPs without network',async({page,browser},testInfo)=>{
  await page.goto('/dashboard');
  await expect(page.getByTestId('archive-readiness')).toContainText('الحزمتان جاهزتان للتجهيز',{timeout:30000});
  const context=await browser.newContext({offline:true,javaScriptEnabled:false,viewport:{width:320,height:800}});
  try{
    const reader=await context.newPage();
    const requests:string[]=[];
    reader.on('request',request=>{if(/^https?:/.test(request.url()))requests.push(request.url());});
    for(const [label,kind] of [['تنزيل مواد المسار فقط','materials'],['تنزيل الحزمة مع سجلاتي','personal']] as const){
      const [file]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:label,exact:true}).press('Enter')]);
      const root=testInfo.outputPath(kind);
      const extracted=spawnSync('python3',['-m','zipfile','-e',await file.path(),root],{encoding:'utf8'});
      expect(extracted.status,extracted.stderr).toBe(0);
      for(const lab of LOCAL_LABS){
        const path=root+'/course/topics/'+lab.slug+'/lesson.html';
        const html=readFileSync(path,'utf8');
        expect(html).toContain('href="#archive-rubric-worksheet">افتح ورقة دليل هذا الدرس');
        expect(html).toContain('href="#archive-lab-evidence">ارجع لسجل المختبر وخطوة مشروعك');
        expect(html).toContain('id="archive-lab-evidence" tabindex="-1"');
        expect(html).toContain('id="archive-rubric-worksheet" tabindex="-1"');
      }
      for(const slug of sampleSlugs){
        const url=pathToFileURL(root+'/course/topics/'+slug+'/lesson.html').href;
        await reader.goto(url+'#archive-lab-evidence');
        const footer=reader.locator('#archive-lab-evidence');
        const forward=footer.getByRole('link',{name:'افتح ورقة دليل هذا الدرس',exact:true});
        expect((await forward.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        await forward.press('Enter');
        await expect(reader).toHaveURL(url+'#archive-rubric-worksheet');
        const sheet=reader.locator('#archive-rubric-worksheet');
        await expect(sheet).toBeFocused();
        const expected=rubricEvidenceWorksheet(getTopicBySlug(slug)!,getTopicLearningContent(slug))!;
        expect(readFileSync(root+'/'+expected.path,'utf8')).toBe(expected.text);
        const worksheetFile=sheet.getByRole('link',{name:/افتح ورقة دليل التقييم الذاتي/});
        await expect(worksheetFile).toHaveAttribute('href','./'+expected.filename);
        expect((await worksheetFile.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        const back=sheet.getByRole('link',{name:'ارجع لسجل المختبر وخطوة مشروعك'});
        expect((await back.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        await back.press('Enter');
        await expect(reader).toHaveURL(url+'#archive-lab-evidence');
        await expect(footer).toBeFocused();
        expect(await reader.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
      }
      expect(requests).toEqual([]);
    }
  }finally{await context.close();}
});
