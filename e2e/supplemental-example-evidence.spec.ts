import {expect,test} from '@playwright/test';
import {readFileSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import {pathToFileURL} from 'node:url';
import {getAllTopics,getTopicBySlug} from '../src/lib/topicRegistry';
import {getTopicLearningContent} from '../src/lib/learningContent';
import {rubricEvidenceWorksheet} from '../src/lib/rubricEvidenceWorksheet';
import {authoredHeadingSections,supplementaryExampleEvidenceIds} from '../src/lib/readerPlace';
import {LOCAL_LABS} from '../src/data/localLabs';

const samples=[
  ['auth-permissions','auth-response-fields-proof'],
  ['database-performance-engineering','db-null-exclusion-proof'],
] as const;
const forwardName='افتح معايير مشروعك وورقة الدليل الفارغة';
for(const javaScriptEnabled of [true,false]){
  test('supplemental example evidence bridge and native return, scripts '+javaScriptEnabled,async({browser,baseURL})=>{
    const context=await browser.newContext({baseURL,javaScriptEnabled,viewport:{width:320,height:800}});
    try{
      const page=await context.newPage();
      for(const [slug,id] of samples){
        const route='/learn/'+slug;
        await page.goto(route+'#'+id);
        const before=await page.evaluate(()=>JSON.stringify({...localStorage}));
        const bridge=page.locator('[data-supplemental-example-evidence="'+id+'"]');
        await expect(bridge).toContainText('ليست دليل تنفيذ ولا حكم تقييم');
        const forward=bridge.getByRole('link',{name:forwardName,exact:true});
        expect((await forward.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        await forward.press('Enter');
        await expect(page.locator('#reader-rubric')).toBeFocused();
        const sheet=page.getByRole('complementary',{name:'ورقة دليل التقييم الذاتي الفارغة'});
        const expected=rubricEvidenceWorksheet(getTopicBySlug(slug)!,getTopicLearningContent(slug))!;
        const download=sheet.getByRole('link',{name:'تنزيل ورقة دليل التقييم الذاتي: '+expected.filename,exact:true});
        const [file]=await Promise.all([page.waitForEvent('download'),download.press('Enter')]);
        expect(readFileSync(await file.path(),'utf8')).toBe(expected.text);
        const back=sheet.getByRole('link',{name:'ارجع لفهرس أمثلة الدرس من ورقة الدليل',exact:true});
        expect((await back.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        await back.press('Enter');
        await expect(page.locator('#reader-example-index-open')).toBeFocused();
        const entry=page.locator('#reader-example-index-link-'+id);
        await entry.press('Enter');
        await expect(page.locator('#'+id)).toBeFocused();
        const main=LOCAL_LABS.find(item=>item.slug===slug)!;
        await expect(page.locator('[data-supplemental-example-evidence="'+main.anchor+'"]')).toHaveCount(0);
        await expect(page.locator('#reader-lab-evidence').getByRole('link',{name:'افتح معايير هذا الدرس وورقة الدليل الفارغة'})).toBeVisible();
        expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
        const after=await page.evaluate(()=>JSON.stringify({...localStorage}));
        for (const key of ['ai-agents-reader-place-v1:'+slug,'ai-agents-practical-assessments-v1']) {
          expect(JSON.parse(after)[key]).toEqual(JSON.parse(before)[key]);
        }
        await page.emulateMedia({media:'print'});
        await expect(bridge).toBeHidden();
        await expect(page.locator('#'+id)).toBeVisible();
        await page.emulateMedia({media:'screen'});
      }
      const without=getAllTopics().find(topic=>supplementaryExampleEvidenceIds(topic.htmlContent,authoredHeadingSections(topic.htmlContent),LOCAL_LABS.find(lab=>lab.slug===topic.slug)?.anchor).length===0)!;
      await page.goto('/learn/'+without.slug+'#reader-rubric');
      await expect(page.getByRole('link',{name:'ارجع لفهرس أمثلة الدرس من ورقة الدليل',exact:true})).toHaveCount(0);
    }finally{await context.close();}
  });
}
test('both extracted ZIPs have local supplemental evidence bridges and correct blank worksheet',async({page,browser},testInfo)=>{
  await page.goto('/dashboard');
  await expect(page.getByTestId('archive-readiness')).toContainText('الحزمتان جاهزتان للتجهيز',{timeout:30000});
  const context=await browser.newContext({offline:true,javaScriptEnabled:false,viewport:{width:320,height:800}});
  try{
    const reader=await context.newPage();
    const external:string[]=[];
    reader.on('request',request=>{if(/^https?:/.test(request.url()))external.push(request.url());});
    for(const [label,kind] of [['تنزيل مواد المسار فقط','materials'],['تنزيل الحزمة مع سجلاتي','personal']] as const){
      const [file]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:label,exact:true}).press('Enter')]);
      const root=testInfo.outputPath(kind);
      const extract=spawnSync('python3',['-m','zipfile','-e',await file.path(),root],{encoding:'utf8'});
      expect(extract.status,extract.stderr).toBe(0);
      for(const topic of getAllTopics()){
        const markup=readFileSync(root+'/course/topics/'+topic.slug+'/lesson.html','utf8');
        const expected=supplementaryExampleEvidenceIds(topic.htmlContent,authoredHeadingSections(topic.htmlContent),LOCAL_LABS.find(lab=>lab.slug===topic.slug)?.anchor);
        expect([...markup.matchAll(/data-supplemental-example-evidence="([^"]+)"/g)].map(m=>m[1]).sort()).toEqual([...expected].sort());
      }
      for(const [slug,id] of samples){
        const url=pathToFileURL(root+'/course/topics/'+slug+'/lesson.html').href;
        await reader.goto(url+'#'+id);
        const bridge=reader.locator('[data-supplemental-example-evidence="'+id+'"]');
        const forward=bridge.getByRole('link',{name:forwardName,exact:true});
        expect((await forward.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        await forward.press('Enter');
        const sheet=reader.locator('#archive-rubric-worksheet');
        await expect(sheet).toBeFocused();
        const expected=rubricEvidenceWorksheet(getTopicBySlug(slug)!,getTopicLearningContent(slug))!;
        expect(readFileSync(root+'/'+expected.path,'utf8')).toBe(expected.text);
        await expect(sheet.getByRole('link',{name:/افتح ورقة دليل التقييم الذاتي/})).toHaveAttribute('href','./'+expected.filename);
        const back=sheet.getByRole('link',{name:'ارجع لفهرس أمثلة هذا الملف من ورقة الدليل'});
        expect((await back.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        await back.press('Enter');
        await expect(reader.locator('#archive-example-index')).toBeFocused();
        await reader.locator('#archive-example-link-'+id).press('Enter');
        await expect(reader.locator('#'+id)).toBeFocused();
        expect(await reader.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
        await reader.emulateMedia({media:'print'});
        await expect(bridge).toBeHidden();
        await expect(reader.locator('#'+id)).toBeVisible();
        await reader.emulateMedia({media:'screen'});
      }
    }
    expect(external).toEqual([]);
  }finally{await context.close();}
});
