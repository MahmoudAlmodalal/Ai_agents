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

test('a prepared dashboard keeps single-file online directories paused while local archives remain available',async({page,context})=>{
  test.setTimeout(120000);
  await page.setViewportSize({width:320,height:800});
  const route='/dashboard#course-materials-download';
  await page.goto(route);
  const readiness=page.getByTestId('archive-readiness');
  await expect(readiness).toContainText('الحزمتان جاهزتان للتجهيز');
  const nav=page.getByRole('navigation',{name:'بدك ملف واحد بدل الحزمة؟'});
  const links=[
    ['ابحث باسم ملف التدريب','/learn/training-files'],
    ['اختَر ورقة دليل التقييم','/learn/rubric-worksheets'],
    ['افتح فهرس القوالب المنفردة','/templates#production-worksheets'],
    ['افتح فهرس ملفات المختبرات','/learn#learn-local-labs'],
    ['افتح مواد مقارنة الموديلات','/learn/training-files#model-comparison-materials'],
    ['افتح فهرس مختبرات الإنتاج الإضافية','/learn/production#production-supplement-directory'],
    ['ارجع لفهرس الدروس','/learn#learn-materials-link'],
  ] as const;
  const downloads:string[]=[],requests:string[]=[];
  page.on('download',file=>downloads.push(file.suggestedFilename()));
  page.on('request',request=>{if(links.some(([,href])=>new URL(request.url()).pathname===href.split('#')[0]))requests.push(request.url());});
  const first=nav.getByRole('link',{name:links[0][0],exact:true});
  await first.focus();
  await context.setOffline(true);
  await page.evaluate(()=>{Object.defineProperty(navigator,'onLine',{configurable:true,value:false});window.dispatchEvent(new Event('offline'));});
  for(const [name] of links){
    const link=nav.getByRole('link',{name,exact:true});
    await link.press('Enter');
    await expect(page).toHaveURL(route,{timeout:3000});
    await expect(link).toBeFocused();
    await expect(link).toHaveAttribute('aria-disabled','true');
    await expect(link).not.toHaveAttribute('href');
    await expect(link).toHaveAccessibleDescription(/المتصفح بدون اتصال/);
    expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  }
  expect(requests).toEqual([]);expect(downloads).toEqual([]);
  await expect(readiness).toContainText('الحزمتان جاهزتان للتجهيز');
  await expect(page.getByTestId('course-materials-export')).toBeEnabled();
  await expect(page.getByTestId('learning-export')).toBeEnabled();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
  const last=nav.getByRole('link',{name:links[6][0],exact:true});
  await context.setOffline(false);
  await page.evaluate(()=>{Object.defineProperty(navigator,'onLine',{configurable:true,value:true});window.dispatchEvent(new Event('online'));});
  await expect(last).toBeFocused();
  for(const [name,href] of links){
    const link=nav.getByRole('link',{name,exact:true});
    await expect(link).toHaveAttribute('href',href);
    await expect(link).not.toHaveAttribute('aria-disabled');
  }
  const model=nav.getByRole('link',{name:links[4][0],exact:true});
  await model.press('Enter');
  await expect(page).toHaveURL(links[4][1]);
  await expect(page.locator('#model-comparison-materials')).toBeFocused();
  expect(downloads).toEqual([]);
});

test('private archive guidance stays in the prepared dashboard offline, including its safe local alternative',async({page,context})=>{
  await page.setViewportSize({width:320,height:800});
  const route='/dashboard#dashboard-personal-archive';
  await page.goto(route);
  await expect(page.getByTestId('archive-readiness')).toContainText('الحزمتان جاهزتان للتجهيز');
  const card=page.getByRole('heading',{name:'نسخة لسجلاتك الخاصة',exact:true}).locator('..');
  const links=[
    ['افتح مكتبة البرومبتات','/prompts'],
    ['افتح مولّد الباك إند','/prompts#backend-generator'],
    ['افتح دليل تنزيل ملخّص ورشة البداية','/learn/production/start#workshop-export-guide'],
  ] as const;
  const requests:string[]=[],downloads:string[]=[];
  page.on('request',request=>{if(request.isNavigationRequest())requests.push(request.url());});
  page.on('download',file=>downloads.push(file.suggestedFilename()));
  const first=card.getByRole('link',{name:links[0][0],exact:true});
  await first.focus();
  await context.setOffline(true);
  await page.evaluate(()=>{Object.defineProperty(navigator,'onLine',{configurable:true,value:false});window.dispatchEvent(new Event('offline'));});
  for(const [name] of links){
    const link=card.getByRole('link',{name,exact:true});
    await link.press('Enter');
    await expect(page).toHaveURL(route,{timeout:3000});
    await expect(link).toBeFocused();
    await expect(link).toHaveAttribute('aria-disabled','true');
    await expect(link).not.toHaveAttribute('href');
    await expect(link).toHaveAccessibleDescription(/المتصفح بدون اتصال/);
    expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  }
  const alternate=card.getByRole('link',{name:'افتح خيار المشاركة بدون سجلاتك',exact:true});
  await alternate.press('Enter');
  await expect(page).toHaveURL('/dashboard#course-materials-download');
  await expect(page.locator('#course-materials-download')).toBeFocused();
  expect(requests).toEqual([]);expect(downloads).toEqual([]);
  await expect(page.getByTestId('course-materials-export')).toBeEnabled();
  await expect(page.getByTestId('learning-export')).toBeEnabled();
  await expect(page.getByTestId('archive-readiness')).toContainText('الحزمتان جاهزتان للتجهيز');
  const guide=card.getByRole('link',{name:links[2][0],exact:true});
  await guide.focus();
  await context.setOffline(false);
  await page.evaluate(()=>{Object.defineProperty(navigator,'onLine',{configurable:true,value:true});window.dispatchEvent(new Event('online'));});
  await expect(guide).toBeFocused();
  for(const [name,href] of links){
    const link=card.getByRole('link',{name,exact:true});
    await expect(link).toHaveAttribute('href',href);
    await expect(link).not.toHaveAttribute('aria-disabled');
  }
  await guide.press('Enter');
  await expect(page).toHaveURL(links[2][1]);
  await expect(page.locator('#workshop-export-guide')).toBeFocused();
  expect(downloads).toEqual([]);
});

for(const javaScriptEnabled of [true,false]){
  test('project evidence and sharing guidance keep the prepared dashboard offline (scripts '+javaScriptEnabled+')',async({browser,baseURL})=>{
    const ctx=await browser.newContext({baseURL,javaScriptEnabled,viewport:{width:320,height:800}});
    try{
      const page=await ctx.newPage();
      const route='/dashboard#dashboard-project-evidence';
      await page.goto(route);
      const evidence=page.getByRole('navigation',{name:'بدك توثّق شغل مشروعك؟'});
      const choices=[
        [evidence.getByRole('link',{name:'افتح قالب توثيق اختبار واحد',exact:true}),'/learn/production/15#qa-evidence-worksheet'],
        [evidence.getByRole('link',{name:'افتح قالب مراجعة مهمة وكيل',exact:true}),'/learn#agent-task-transfer'],
        [evidence.getByRole('link',{name:'اختَر قالب تشغيل أو نشر أو عرض',exact:true}),'/templates#production-worksheets'],
        [evidence.getByRole('link',{name:'افتح فهرس أدلة مشروعك',exact:true}),'/learn/production#portfolio-sheet-source'],
      ] as const;
      const summary=page.getByText('شو جوّا حزمة التعلّم؟',{exact:true});
      await summary.press('Enter');
      const sharing=page.getByRole('link',{name:'راجع مثال مشاركة الدليل في يوم العرض',exact:true});
      const links=[...choices,[sharing,'/learn/production/20#demo-sharing-check'] as const];
      for(const [link,href] of links){
        await expect(link).toHaveAttribute('href',href);
        await expect(link).toHaveAccessibleDescription(/يحتاج اتصالًا|تحتاج اتصالًا/);
        expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      }
      const ready=page.getByTestId('archive-readiness');
      const archive=page.getByTestId('course-materials-export');
      let downloads=0;page.on('download',()=>downloads++);
      if(javaScriptEnabled){
        await expect(ready).toContainText('الحزمتان جاهزتان للتجهيز',{timeout:40000});
        await choices[0][0].focus();
        await ctx.setOffline(true);
        await page.evaluate(()=>{Object.defineProperty(navigator,'onLine',{configurable:true,value:false});window.dispatchEvent(new Event('offline'));});
        await expect(choices[0][0]).toBeFocused();
        const navigations:string[]=[];
        page.on('request',r=>{if(r.isNavigationRequest())navigations.push(r.url());});
        for(const [link] of links){
          await expect(link).toHaveAttribute('aria-disabled','true');
          await expect(link).not.toHaveAttribute('href');
          await expect(link).toHaveAccessibleDescription(/المتصفح بدون اتصال/);
          await link.press('Enter');await expect(page).toHaveURL(route);await expect(link).toBeFocused();
        }
        expect(navigations).toEqual([]);expect(downloads).toBe(0);
        await expect(ready).toContainText('الحزمتان جاهزتان للتجهيز');
        await expect(archive).toBeEnabled();await expect(page.getByTestId('learning-export')).toBeEnabled();
        const [file]=await Promise.all([page.waitForEvent('download'),archive.press('Enter')]);
        expect(file.suggestedFilename()).toMatch(/^ai-agents-course-materials-/);
        const {spawnSync}=await import('node:child_process');
        const contents=spawnSync('python3',['-I','-c','import zipfile,sys; print("\\n".join(zipfile.ZipFile(sys.argv[1]).namelist()))',await file.path()],{encoding:'utf8',timeout:15000});
        expect(contents.status,contents.stderr).toBe(0);
        expect(contents.stdout.split('\n')).toContain('index.html');
        expect(contents.stdout).not.toContain('learner-data/');
        expect(downloads).toBe(1);
        await sharing.focus();
        await ctx.setOffline(false);
        await page.evaluate(()=>{Object.defineProperty(navigator,'onLine',{configurable:true,value:true});window.dispatchEvent(new Event('online'));});
        await expect(sharing).toBeFocused();
        for(const [link,href] of links){await expect(link).toHaveAttribute('href',href);await expect(link).not.toHaveAttribute('aria-disabled');}
      }else{
        await expect(archive).toBeDisabled();
        await expect(ready).toContainText('يحتاج JavaScript');
      }
      await page.evaluate(()=>document.documentElement.style.fontSize='32px');
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
      await sharing.press('Enter');
      await expect(page).toHaveURL('/learn/production/20#demo-sharing-check');
      await expect(page.locator('#demo-sharing-check')).toBeFocused();
    }finally{await ctx.close();}
  });
}
