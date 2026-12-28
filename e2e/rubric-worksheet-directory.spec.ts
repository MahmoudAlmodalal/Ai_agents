import { rubricPrintSheet } from '../src/lib/rubricPrintSheet';
import { expect,test,type Locator } from '@playwright/test';
import {rubricWorksheetEntryId} from '../src/lib/rubricWorksheetDirectoryPaths';
import { getAllTopics } from '../src/lib/topicRegistry';
import { getTopicLearningContent } from '../src/lib/learningContent';
import { rubricEvidenceWorksheet } from '../src/lib/rubricEvidenceWorksheet';
import { readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';

const topics=getAllTopics();
for(const javaScriptEnabled of [true,false]){
  test(`rubric directory routes to the exact blank worksheet by topic and filename (scripts ${javaScriptEnabled})`,async({browser,baseURL},testInfo)=>{
    const context=await browser.newContext({baseURL,viewport:{width:320,height:800},javaScriptEnabled});
    try{
      const page=await context.newPage();
      await page.goto('/learn');
      const link=page.locator('#learn-rubric-worksheets');
      await link.press('Enter');
      await expect(page).toHaveURL('/learn/rubric-worksheets');
      await expect(page.getByRole('main')).toHaveCount(1);
      await expect(page.locator('[data-rubric-topic]')).toHaveCount(58);
      await expect(page.locator('header').filter({has:page.getByRole('heading',{name:'فهرس أوراق دليل التقييم',exact:true})})).toContainText('116 معيارًا');
      for(const topic of topics){
        const sheet=rubricEvidenceWorksheet(topic,getTopicLearningContent(topic.slug))!;
        const row=page.locator('[data-rubric-topic="'+topic.slug+'"]');
        await expect(row).toContainText(sheet.filename);
        const target=row.locator('[data-rubric-directory-format="markdown"]');
        await expect(target).toHaveAttribute('href','/learn/'+topic.slug+'#reader-rubric');
        expect((await target.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        const print=rubricPrintSheet(topic,getTopicLearningContent(topic.slug))!;
        await expect(row).toContainText(print.filename);
        const printLink=row.locator('[data-rubric-directory-format="print"]');
        await expect(printLink).toHaveAttribute('href','/learn/'+topic.slug+'#reader-rubric-print');
        expect((await printLink.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        await expect(row.locator('[data-rubric-extracted-path="markdown"]')).toHaveText(sheet.path);
        await expect(row.locator('[data-rubric-extracted-path="print"]')).toHaveText(print.path);
        await expect(row).toHaveAttribute('id','rubric-worksheet-'+topic.slug);

      }
      for(const [index,range] of [[0,'1–10'],[57,'51–58']] as const){
        const topic=topics[index];
        const sheet=rubricEvidenceWorksheet(topic,getTopicLearningContent(topic.slug))!;
        const nav=page.getByRole('navigation',{name:'نطاقات أرقام المواضيع'});
        await nav.getByRole('link',{name:range,exact:true}).press('Enter');
        const target=page.locator('#rubric-range-'+(index===0?1:51));
        await expect(target).toBeFocused();
        await expect(target).toBeInViewport();
        expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
        const row=page.locator('[data-rubric-topic="'+topic.slug+'"]');
        const summary=row.locator('details summary');
        const md=row.locator('[data-rubric-extracted-path="markdown"]');
        const printed=row.locator('[data-rubric-extracted-path="print"]');
        await expect(md).toBeHidden();
        expect((await summary.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        await summary.press('Enter');
        await expect(summary).toBeFocused();
        await expect(md).toBeVisible();
        await expect(printed).toBeVisible();
        expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
        if(index===0)await row.screenshot({path:testInfo.outputPath('mobile-directory.png')});
        await summary.press('Enter');
        await page.locator('[data-rubric-topic="'+topic.slug+'"] [data-rubric-directory-format="markdown"]').press('Enter');
        await expect(page).toHaveURL('/learn/'+topic.slug+'#reader-rubric');
        await expect(page.locator('#reader-rubric')).toBeFocused();
        const worksheet=page.getByRole('link',{name:'تنزيل ورقة دليل التقييم الذاتي: '+sheet.filename,exact:true});
        const [download]=await Promise.all([page.waitForEvent('download'),worksheet.press('Enter')]);
        expect(download.suggestedFilename()).toBe(sheet.filename);
        expect(readFileSync(await download.path(),'utf8')).toBe(sheet.text);
        const directoryLink=page.getByRole('link',{name:'افتح مدخل هذه الورقة في الفهرس العام',exact:true});
        await expect(directoryLink).toHaveAttribute('href','/learn/rubric-worksheets#rubric-worksheet-'+topic.slug);
        await directoryLink.press('Enter');
        await expect(page).toHaveURL('/learn/rubric-worksheets#rubric-worksheet-'+topic.slug);
        await expect(row).toBeFocused();
        await expect(row).toBeInViewport();
        await expectRubricLanding(row,true,false);
      }
      await page.getByRole('link',{name:'ارجع لمسار التعلم',exact:true}).press('Enter');
      await expect(page).toHaveURL('/learn#learn-rubric-worksheets');
      await expect(link).toBeFocused();
    }finally{await context.close();}
  });
}

test('actual ZIP directories have 58 real paths and exact reciprocal links without the network',async({page,browser},testInfo)=>{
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
      expect(manifest.rubricWorksheetIndex).toEqual({path:'resources/rubric-worksheets.html',entries:58,scope:'blank-authored-rubric-evidence'});
      expect(manifest.trainingFileIndex.entries).toBe(77);
      const directory=pathToFileURL(root+'/resources/rubric-worksheets.html').href;
      await reader.goto(pathToFileURL(root+(kind==='materials'?'/index.html':'/resources/training-files.html')).href);
      await reader.getByRole('link',{name:'افتح فهرس أوراق دليل التقييم المرفقة',exact:true}).press('Enter');
      await expect(reader).toHaveURL(directory);
      const rows=reader.locator('[data-rubric-topic]');
      await expect(rows).toHaveCount(58);
      expect(await reader.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
      for(const topic of topics){
        const sheet=rubricEvidenceWorksheet(topic,getTopicLearningContent(topic.slug))!;
        const row=rows.filter({has:reader.getByRole('link',{name:'افتح ورقة دليل التقييم: '+sheet.filename,exact:true})});
        await expect(row).toHaveCount(1);
        await expect(row.getByRole('link',{name:'افتح ورقة دليل التقييم: '+sheet.filename,exact:true})).toHaveAttribute('href','../'+sheet.path);
        await expect(row.getByRole('link',{name:'افتح شرح ورقة الموضوع '+topic.number,exact:true})).toHaveAttribute('href','../course/topics/'+topic.slug+'/lesson.html#archive-rubric-worksheet');
        expect(readFileSync(root+'/'+sheet.path,'utf8')).toBe(sheet.text);
        const print=rubricPrintSheet(topic,getTopicLearningContent(topic.slug))!;
        await expect(row.locator('[data-rubric-extracted-path="markdown"]')).toHaveText(sheet.path);
        await expect(row.locator('[data-rubric-extracted-path="print"]')).toHaveText(print.path);
        await expect(row.getByRole('link',{name:'افتح ورقة دليل التقييم للطباعة: '+print.filename,exact:true})).toHaveAttribute('href','../'+print.path);
        expect(readFileSync(root+'/'+print.path,'utf8')).toBe(print.html);

        expect(readFileSync(root+'/course/topics/'+topic.slug+'/lesson.html','utf8')).toContain('resources/rubric-worksheets.html#rubric-worksheet-'+topic.slug);
      }
      const topic=topics.at(-1)!;
      const sheet=rubricEvidenceWorksheet(topic,getTopicLearningContent(topic.slug))!;
      const last=reader.locator('[data-rubric-topic="'+topic.slug+'"]');
      await last.getByRole('link',{name:'افتح شرح ورقة الموضوع '+topic.number,exact:true}).press('Enter');
      await expect(reader).toHaveURL(pathToFileURL(root+'/course/topics/'+topic.slug+'/lesson.html').href+'#archive-rubric-worksheet');
      await expect(reader.locator('#archive-rubric-worksheet')).toBeFocused();
      await reader.getByRole('link',{name:'ارجع لمدخل الورقة في الفهرس',exact:true}).press('Enter');
      await expect(reader).toHaveURL(directory+'#rubric-worksheet-'+topic.slug);
      await expect(last).toBeFocused();
      const pathSummary=last.locator('details summary');
      expect((await pathSummary.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await pathSummary.press('Enter');
      await expect(pathSummary).toBeFocused();
      await expect(last.locator('[data-rubric-extracted-path="markdown"]')).toBeVisible();
      await expect(last.locator('[data-rubric-extracted-path="print"]')).toBeVisible();
      expect(await reader.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
      await last.screenshot({path:testInfo.outputPath(kind+'-directory.png')});
      const expected=pathToFileURL(root+'/'+sheet.path).href;
      const opened=Promise.any([
        reader.waitForEvent('download',{timeout:6000}).then(file=>({file})),
        reader.waitForURL(expected,{timeout:6000}).then(()=>({file:null})),
      ]);
      await last.getByRole('link',{name:'افتح ورقة دليل التقييم: '+sheet.filename,exact:true}).press('Enter');
      const {file}=await opened;
      if(file)expect(readFileSync(await file.path(),'utf8')).toBe(sheet.text);
      else await expect(reader).toHaveURL(expected);
      expect(requests).toEqual([]);
    }
  }finally{await context.close();}
});

async function expectRubricLanding(target:Locator,printVisible:boolean,nearStart=true,checkAction=true){
  await expect(target).toBeFocused();
  await expect.poll(()=>target.evaluate((el,{printVisible,nearStart,checkAction})=>{
    const bounds=el.getBoundingClientRect();
    const header=document.querySelector('.site-header-main')?.getBoundingClientRect().bottom??0;
    const margin=parseFloat(getComputedStyle(el).scrollMarginTop)||0;
    const action=el.querySelector(printVisible?'[data-rubric-directory-format="print"]':'[data-rubric-directory-format="markdown"]');
    const actionBounds=action?.getBoundingClientRect();
    return bounds.top>=header-1&&bounds.top<innerHeight&&
      (!nearStart||bounds.top<=Math.max(margin+32,header+32))&&
      (!checkAction||!actionBounds||(actionBounds.top>=header-1&&actionBounds.bottom<=innerHeight+1));
  },{printVisible,nearStart,checkAction})).toBe(true);
}

const route='/learn/rubric-worksheets';
const handoffEntry=rubricWorksheetEntryId('project-handoff-package');
for(const javaScriptEnabled of [true,false]){
  test('direct rubric landing keeps the focused worksheet and print action in view (scripts '+javaScriptEnabled+')',async({browser,baseURL})=>{
    const context=await browser.newContext({baseURL,javaScriptEnabled,viewport:{width:320,height:800}});
    try{
      const page=await context.newPage();
      let downloads=0;page.on('download',()=>downloads++);
      await page.goto(route+'#'+handoffEntry);
      if(javaScriptEnabled)await expect(page.getByRole('searchbox',{name:'ابحث عن ورقة دليل التقييم'})).toBeVisible();
      const entry=page.locator('#'+handoffEntry);
      await expectRubricLanding(entry,true);
      await expect(entry.locator('[data-rubric-directory-format="markdown"]')).toHaveAttribute('href','/learn/project-handoff-package#reader-rubric');
      await expect(entry.locator('[data-rubric-directory-format="print"]')).toHaveAttribute('href','/learn/project-handoff-package#reader-rubric-print');
      await page.goto(route+'#rubric-range-51');
      await expectRubricLanding(page.locator('#rubric-range-51'),false);
      await page.goto(route+'#'+rubricWorksheetEntryId('project-idea-mvp'));
      await expectRubricLanding(page.locator('#'+rubricWorksheetEntryId('project-idea-mvp')),true);
      await page.evaluate(()=>document.documentElement.style.setProperty('font-size','32px','important'));
      await page.goto(route+'#rubric-range-51');
      await expectRubricLanding(page.locator('#rubric-range-51'),false);
      await page.goto(route+'#'+handoffEntry);
      // At 200% text the measured card is taller than the viewport.
      // Keep its start visible, then verify native Tab scrolls to each
      // actual action instead of requiring the whole card above the fold.
      await expectRubricLanding(entry,false,true,false);
      await expect(entry.getByRole('heading')).toBeInViewport();
      for(const kind of ['markdown','print']){
        const action=entry.locator('[data-rubric-directory-format="'+kind+'"]');
        await page.keyboard.press('Tab');
        await expect(action).toBeFocused();
        await expect.poll(()=>action.evaluate(el=>{
          const bounds=el.getBoundingClientRect();
          const header=document.querySelector('.site-header-main')?.getBoundingClientRect().bottom??0;
          return bounds.top>=header-1&&bounds.bottom<=innerHeight+1&&bounds.height>=44&&bounds.width>=44;
        })).toBe(true);
      }
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
      expect(downloads).toBe(0);
    }finally{await context.close();}
  });
}

test('delayed rubric finder hydration keeps worksheet controls visible and respects a changed focus',async({browser,baseURL})=>{
  for(const leaveCard of [false,true]){
    const context=await browser.newContext({baseURL,serviceWorkers:'block',viewport:{width:320,height:800}});
    let release=()=>{};
    const gate=new Promise<void>(resolve=>{release=resolve;});
    try{
      const page=await context.newPage();
      let delayed=0;
      await page.route(url=>/\/_next\/static\/chunks\/app\/learn\/rubric-worksheets\/page-[^/]+\.js$/.test(url.pathname),async route=>{
        delayed++;
        await gate;
        await route.continue();
      });
      await page.goto(route+'#'+handoffEntry,{waitUntil:'commit'});
      const card=page.locator('#'+handoffEntry);
      const search=page.getByRole('search',{name:'بحث أوراق دليل التقييم'});
      await expect.poll(()=>delayed).toBeGreaterThan(0);
      await expectRubricLanding(card,true);
      await expect(search).toHaveCount(0);
      const other=page.getByRole('link',{name:'ارجع لمسار التعلم',exact:true});
      if(leaveCard){await other.focus();await expect(other).toBeFocused();}
      release();
      await expect(search).toBeVisible();
      if(leaveCard){
        await expect(other).toBeFocused();
        await expect(other).toBeInViewport();
      }else{
        await expectRubricLanding(card,true);
      }
    }finally{release();await context.close();}
  }
});
