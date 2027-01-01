import {expect,test,type Page} from '@playwright/test';
import {spawnSync} from 'node:child_process';
import {pathToFileURL} from 'node:url';
import {readFileSync} from 'node:fs';
import {TEST_EVIDENCE_CHOICES,TEST_EVIDENCE_CHOICE_ID,testEvidenceChoiceLinkId} from '../src/data/testEvidenceChoice';
import {getTopicLearningContent} from '../src/lib/learningContent';

const slug='full-stack-journey-testing';
const route='/learn/'+slug;
const heading='اختَر تمرين الاختبار حسب الدليل الناقص';

async function navigateChoices(page:Page,url:string){
  const guide=page.getByRole('region',{name:heading,exact:true});
  await expect(guide).toBeVisible();
  await expect(guide.getByRole('link')).toHaveCount(11);
  await expect(guide.getByRole('group')).toHaveCount(3);
  await expect(guide).toContainText('لا تشغيل أو تنزيل تلقائي ولا تسجيل نتيجة');
  for(const group of TEST_EVIDENCE_CHOICES){
    const section=guide.getByRole('group',{name:group.title,exact:true});
    await expect(section.getByRole('link')).toHaveCount(group.items.length);
    for(const item of group.items){
      const link=section.getByRole('link',{name:item.question,exact:true});
      await expect(link).toHaveAttribute('id',testEvidenceChoiceLinkId(item.anchor));
      await expect(link).toHaveAttribute('href','#'+item.anchor);
      await expect(link).not.toHaveAttribute('download');
      const description=await page.locator('#'+testEvidenceChoiceLinkId(item.anchor)+'-scope').innerText();
      expect(description).toContain(item.runtime);
      expect(description).toContain(item.scope);
      await expect(link).toHaveAccessibleDescription(description.replace(/\s+/g,' ').trim());
      const box=(await link.boundingBox())!;
      expect(box.height).toBeGreaterThanOrEqual(44);
      await link.press('Enter');
      await expect(page).toHaveURL(url+'#'+item.anchor);
      const target=page.locator('#'+item.anchor);
      await expect(target).toBeFocused();
      const back=target.locator('..').getByRole('link',{name:'ارجع لسؤال هذا التمرين في دليل الاختيار'});
      await expect(back).toHaveAttribute('href','#'+testEvidenceChoiceLinkId(item.anchor));
      expect((await back.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await back.press('Enter');
      await expect(page).toHaveURL(url+'#'+testEvidenceChoiceLinkId(item.anchor));
      await expect(link).toBeFocused();
    }
  }
  const width=await page.evaluate(()=>innerWidth);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(width);
}

for(const javaScriptEnabled of [true,false]){
  test('all testing choices and exact question returns work natively (scripts '+javaScriptEnabled+')',async({browser,baseURL})=>{
    const context=await browser.newContext({baseURL,javaScriptEnabled,viewport:{width:320,height:800}});
    try{
      const page=await context.newPage();
      let downloads=0;page.on('download',()=>downloads++);
      await page.goto(route+'#'+TEST_EVIDENCE_CHOICE_ID);
      await expect(page.locator('#'+TEST_EVIDENCE_CHOICE_ID)).toBeFocused();
      await navigateChoices(page,baseURL!+route);
      expect(downloads).toBe(0);
      // The guide is reachable from the lesson's normal authored index too.
      await page.goto(route+'#reader-example-index');
      const index=page.locator('#reader-example-index');
      if(await index.locator('..').getAttribute('open')===null)await index.press('Enter');
      await page.getByRole('link',{name:heading,exact:true}).press('Enter');
      await expect(page.locator('#'+TEST_EVIDENCE_CHOICE_ID)).toBeFocused();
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

test('the question guide works from the saved lesson with a verified offline bundle',async({page,context,baseURL})=>{
  await page.setViewportSize({width:320,height:800});
  await page.goto(route+'#'+TEST_EVIDENCE_CHOICE_ID);
  await expect.poll(()=>page.evaluate(()=>Boolean(navigator.serviceWorker?.controller)),{timeout:20000}).toBe(true);
  await page.getByRole('button',{name:'حفظ للمطالعة بدون إنترنت',exact:true}).press('Enter');
  await expect(page.getByRole('button',{name:'إزالة النسخة المحفوظة بدون إنترنت',exact:true})).toBeVisible({timeout:60000});
  await page.goto('/saved');
  await expect(page.locator('#saved-lesson-'+slug)).toBeVisible();
  await context.setOffline(true);
  const response=await page.goto(route+'#'+TEST_EVIDENCE_CHOICE_ID);
  expect(response?.fromServiceWorker()).toBe(true);
  await expect(page.locator('.learning-activities')).toHaveAttribute('data-offline-content-version',String(getTopicLearningContent(slug)!.contentVersion));
  await navigateChoices(page,baseURL!+route);
});

test('both extracted archives preserve all test evidence choices and local return focus',async({page,browser},testInfo)=>{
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
      await reader.goto(url+'#'+TEST_EVIDENCE_CHOICE_ID);
      await expect(reader.locator('#'+TEST_EVIDENCE_CHOICE_ID)).toBeFocused();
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
      expect(readFileSync(folder+'learning-summary.md','utf8')).toContain('اختَر تجربة بحسب الدليل الناقص');
      expect(readFileSync(folder+'rubric-evidence-'+slug+'.md','utf8')).toContain('لم يُفحص بعد');
      expect(network).toEqual([]);
    }
  }finally{await context.close();}
});
