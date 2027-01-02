import {expect,test,type Page} from '@playwright/test';
import {spawnSync} from 'node:child_process';
import {pathToFileURL} from 'node:url';
import {readFileSync} from 'node:fs';
import {QA_EVIDENCE_CHOICES,QA_EVIDENCE_CHOICE_ID,qaEvidenceChoiceLinkId} from '../src/data/qaEvidenceChoice';
import {getTopicLearningContent} from '../src/lib/learningContent';

const slug='integrated-project-qa';
const route='/learn/'+slug;
const heading='اختَر مثال QA حسب الدليل الناقص';

async function navigateChoices(page:Page,url:string){
  const guide=page.getByRole('region',{name:heading,exact:true});
  await expect(guide).toBeVisible();
  await expect(guide.getByRole('link')).toHaveCount(6);
  await expect(guide.getByRole('group')).toHaveCount(2);
  await expect(guide).toContainText('لا تشغيل أو تنزيل تلقائي ولا تسجيل نتيجة');
  await expect(guide).toContainText('لا تستبدله بمثال DOM');
  await expect(guide).toContainText('لم يُنفّذ');
  for(const group of QA_EVIDENCE_CHOICES){
    const section=guide.getByRole('group',{name:group.title,exact:true});
    await expect(section.getByRole('link')).toHaveCount(group.items.length);
    for(const item of group.items){
      const link=section.getByRole('link',{name:item.question,exact:true});
      await expect(link).toHaveAttribute('id',qaEvidenceChoiceLinkId(item.anchor));
      await expect(link).toHaveAttribute('href','#'+item.anchor);
      await expect(link).not.toHaveAttribute('download');
      const description=await page.locator('#'+qaEvidenceChoiceLinkId(item.anchor)+'-scope').innerText();
      expect(description).toContain(item.runtime);
      expect(description).toContain(item.scope);
      await expect(link).toHaveAccessibleDescription(description.replace(/\s+/g,' ').trim());
      const box=(await link.boundingBox())!;
      expect(box.height).toBeGreaterThanOrEqual(44);
      await link.press('Enter');
      await expect(page).toHaveURL(url+'#'+item.anchor);
      const target=page.locator('#'+item.anchor);
      await expect(target).toBeFocused();
      await expect(target).toBeInViewport();
      if(item.anchor==='qa-keyboard-issue-example'){
        const note=target.locator('..').getByRole('group',{name:'دليل التكبير والتركيز'});
        await expect(note).toBeVisible();
        await expect(note).toContainText('320 × 480 CSS px');
        await expect(note).toContainText('من 16 إلى 32px');
        await expect(note).toContainText('92px وارتفاع 2416px');
        await expect(note).toContainText('249 × 378px');
        await expect(note).toContainText('الأرقام تخص عنوان البطاقة');
        await expect(note).toContainText('من أن العنصر عند نقطة مركزه ليس محجوبًا');
        await expect(note).toContainText('ليس تنفيذًا لتكبير الصفحة من واجهة المتصفح');
        await expect(note).toContainText('عدم حجب عنصر التحكم المركّز بالكامل');
        await expect(note).toContainText('فحص نقطة المركز أو activeElement وحده لا يثبت ظهور الحلقة');
        await expect(note).toContainText('تكبير المتصفح الأصلي، فحص حلقة التركيز بصريًا عن طريق المستخدم، وقارئ الشاشة لم تُفحص');
        for(const [label,href] of [
          ['نسخة تطوير محددة','https://github.com/MahmoudAlmodalal/Ai_agents/commit/31d2c50d216070043fa49037a3e3e56b810ea8b9'],
          ['Reflow','https://www.w3.org/WAI/WCAG22/Understanding/reflow.html'],
          ['Resize Text','https://www.w3.org/WAI/WCAG22/Understanding/resize-text.html'],
          ['Focus Not Obscured','https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html'],
          ['Focus Visible','https://www.w3.org/WAI/WCAG22/Understanding/focus-visible.html'],
        ])await expect(note.getByRole('link',{name:label,exact:true})).toHaveAttribute('href',href);
      }
      const back=target.locator('..').getByRole('link',{name:'ارجع لسؤال هذا المثال في دليل QA'});
      await expect(back).toHaveAttribute('href','#'+qaEvidenceChoiceLinkId(item.anchor));
      expect((await back.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await back.press('Enter');
      await expect(page).toHaveURL(url+'#'+qaEvidenceChoiceLinkId(item.anchor));
      await expect(link).toBeFocused();
      await expect(link).toBeInViewport();
    }
  }
  const width=await page.evaluate(()=>innerWidth);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(width);
}

for(const javaScriptEnabled of [true,false]){
  test('all QA choices and exact question returns work natively (scripts '+javaScriptEnabled+')',async({browser,baseURL})=>{
    const context=await browser.newContext({baseURL,javaScriptEnabled,viewport:{width:320,height:800}});
    try{
      const page=await context.newPage();
      let downloads=0;page.on('download',()=>downloads++);
      await page.goto(route+'#'+QA_EVIDENCE_CHOICE_ID);
      await expect(page.locator('#'+QA_EVIDENCE_CHOICE_ID)).toBeFocused();
      await navigateChoices(page,baseURL!+route);
      expect(downloads).toBe(0);
      // The guide is reachable from the lesson's normal authored index too.
      await page.goto(route+'#reader-example-index');
      const index=page.locator('#reader-example-index');
      if(await index.locator('..').getAttribute('open')===null)await index.press('Enter');
      await page.getByRole('link',{name:heading,exact:true}).press('Enter');
      await expect(page.locator('#'+QA_EVIDENCE_CHOICE_ID)).toBeFocused();
      await page.evaluate(()=>document.documentElement.style.fontSize='32px');
      for(const width of [320,1280]){
        await page.setViewportSize({width,height:800});
        const guide=page.getByRole('region',{name:heading,exact:true});
        for(const link of await guide.getByRole('link').all()){
          const box=(await link.boundingBox())!;
          expect(box.x).toBeGreaterThanOrEqual(0);
          expect(box.x+box.width).toBeLessThanOrEqual(width+.1);
          expect(box.height).toBeGreaterThanOrEqual(44);
        }
        expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(width);
      }
    }finally{await context.close();}
  });
}

test('the QA question guide works from the saved lesson with a verified offline bundle',async({page,context,baseURL})=>{
  await page.setViewportSize({width:320,height:800});
  await page.goto(route+'#'+QA_EVIDENCE_CHOICE_ID);
  await expect.poll(()=>page.evaluate(()=>Boolean(navigator.serviceWorker?.controller)),{timeout:20000}).toBe(true);
  await page.getByRole('button',{name:'حفظ للمطالعة بدون إنترنت',exact:true}).press('Enter');
  await expect(page.getByRole('button',{name:'إزالة النسخة المحفوظة بدون إنترنت',exact:true})).toBeVisible({timeout:60000});
  await page.goto('/saved');
  await expect(page.locator('#saved-lesson-'+slug)).toBeVisible();
  await context.setOffline(true);
  const response=await page.goto(route+'#'+QA_EVIDENCE_CHOICE_ID);
  expect(response?.fromServiceWorker()).toBe(true);
  await expect(page.locator('.learning-activities')).toHaveAttribute('data-offline-content-version',String(getTopicLearningContent(slug)!.contentVersion));
  await navigateChoices(page,baseURL!+route);
});

test('both extracted archives preserve all QA evidence choices and local return focus',async({page,browser},testInfo)=>{
  await page.goto('/dashboard');
  await expect(page.getByTestId('archive-readiness')).toContainText('الحزمتان جاهزتان للتجهيز',{timeout:30000});
  const context=await browser.newContext({offline:true,javaScriptEnabled:false,viewport:{width:320,height:800}});
  try{
    const reader=await context.newPage();
    const network:string[]=[];reader.on('request',r=>{if(/^https?:/.test(r.url()))network.push(r.url());});
    for(const [label,kind] of [['تنزيل مواد المسار فقط','materials'],['تنزيل الحزمة مع سجلاتي','personal']] as const){
      const [file]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:label,exact:true}).press('Enter')]);
      const root=testInfo.outputPath(kind);
      const extract=spawnSync('python3',['-m','zipfile','-e',await file.path(),root],{encoding:'utf8'});
      expect(extract.status,extract.stderr).toBe(0);
      const folder=root+'/course/topics/'+slug+'/';
      const url=pathToFileURL(folder+'lesson.html').href;
      await reader.goto(url+'#'+QA_EVIDENCE_CHOICE_ID);
      await expect(reader.locator('#'+QA_EVIDENCE_CHOICE_ID)).toBeFocused();
      await navigateChoices(reader,url);
      for(const width of [320,1280]){
        await reader.setViewportSize({width,height:800});
        for(const fontSize of [16,32]){
          await reader.evaluate(size=>document.documentElement.style.fontSize=size+'px',fontSize);
          const guide=reader.getByRole('region',{name:heading,exact:true});
          for(const link of await guide.getByRole('link').all()){
            const box=(await link.boundingBox())!;
            expect(box.height, width+'px / '+fontSize+'px: '+await link.innerText()).toBeGreaterThanOrEqual(44);
            expect(box.width).toBeGreaterThanOrEqual(44);
            expect(box.x).toBeGreaterThanOrEqual(0);
            expect(box.x+box.width).toBeLessThanOrEqual(width+.1);
          }
          expect(await reader.evaluate(()=>document.documentElement.scrollWidth)).toBe(width);
        }
      }
      // Re-check real keyboard returns when the local file is wide and enlarged.
      await navigateChoices(reader,url);
      await reader.setViewportSize({width:320,height:800});
      await reader.evaluate(()=>document.documentElement.style.fontSize='16px');
      expect(readFileSync(folder+'learning-summary.md','utf8')).toContain('اختَر مثال QA حسب الدليل الناقص');
      expect(readFileSync(folder+'learning-summary.md','utf8')).toContain('التكبير البرمجي ليس تكبير المتصفح الأصلي');
      expect(readFileSync(folder+'rubric-evidence-'+slug+'.md','utf8')).toContain('لم يُفحص بعد');
      expect(network).toEqual([]);
    }
  }finally{await context.close();}
});

for(const javaScriptEnabled of [true,false]){
  test('QA zoom evidence note remains readable at narrow enlarged text, scripts '+javaScriptEnabled,async({browser,baseURL})=>{
    const context=await browser.newContext({baseURL,javaScriptEnabled,viewport:{width:320,height:800}});
    try{
      const page=await context.newPage();
      await page.goto(route+'#qa-keyboard-issue-example');
      await expect(page.locator('#qa-keyboard-issue-example')).toBeFocused();
      const note=page.getByRole('group',{name:'دليل التكبير والتركيز',exact:true});
      await expect(note).toBeVisible();
      for(const width of [320,1280]){
        await page.setViewportSize({width,height:800});
        await page.evaluate(()=>document.documentElement.style.fontSize='32px');
        expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(width);
        const geometry=await note.evaluate(el=>({width:el.clientWidth,scroll:el.scrollWidth}));
        expect(geometry.scroll).toBeLessThanOrEqual(geometry.width+1);
        for(const link of await note.getByRole('link').all()){
          const box=(await link.boundingBox())!;
          expect(box.x).toBeGreaterThanOrEqual(0);
          expect(box.x+box.width).toBeLessThanOrEqual(width+.1);
        }
      }
      await expect(note).toContainText('لا تعلن امتثال WCAG كاملًا منه');
    }finally{await context.close();}
  });
}
