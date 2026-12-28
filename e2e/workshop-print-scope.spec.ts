import {expect,test} from '@playwright/test';
import {readFileSync} from 'node:fs';
import {BEGINNER_PROMPTS, LECTURE_PROMPTS, formatProjectPrompt} from '../src/data/projectPrompts';
import {EMPTY_PROJECT_CONTEXT} from '../src/lib/beginnerWorkshop';

for(const route of ['/learn/production/start','/learn/production/16']){
  test(`workshop print is uncustomized while screen and explicit private download stay intact: ${route}`,async({page})=>{
    await page.setViewportSize({width:320,height:800});
    await page.goto(route);
    const workshop=page.getByRole('region',{name:'برومبتات تطبّقها على مشروعك'});
    const idea=workshop.getByLabel('فكرة المشروع',{exact:true});
    await idea.fill('SYNTHETIC-WORKSHOP-PRIVATE-IDEA');
    const prompts=route.endsWith('/start')?BEGINNER_PROMPTS:LECTURE_PROMPTS[16];
    const step=workshop.locator('[data-prompt-step="'+prompts[0].id+'"]');
    if(await step.getAttribute('open')===null)await step.locator('summary').press('Enter');
    const prompt=step.getByLabel('نص البرومبت',{exact:true});
    await expect(prompt).toHaveValue(/SYNTHETIC-WORKSHOP-PRIVATE-IDEA/);
    const snapshot=workshop.getByText('افتح ملخّص تقدّمك للنسخ أو التنزيل',{exact:true});
    if(route.endsWith('/start')){
      await snapshot.press('Enter');
      await expect(workshop.getByLabel('نص ملخّص الورشة')).toHaveValue(/SYNTHETIC-WORKSHOP-PRIVATE-IDEA/);
    }
    await page.emulateMedia({media:'print'});
    await expect(prompt).toBeHidden();
    if(route.endsWith('/start'))await expect(workshop.getByLabel('نص ملخّص الورشة')).toBeHidden();
    const print=workshop.getByRole('region',{name:'النصوص الأصلية للطباعة'});
    await expect(print).toBeVisible();
    await expect(print.locator('[data-workshop-print-prompt]')).toHaveCount(prompts.length);
    for(const item of prompts) {
      const card=print.locator('[data-workshop-print-prompt="'+item.id+'"]');
      await expect(card.locator('pre')).toHaveText(formatProjectPrompt(item,EMPTY_PROJECT_CONTEXT));
    }
    await expect(print).not.toContainText('SYNTHETIC-WORKSHOP-PRIVATE-IDEA');
    await page.emulateMedia({media:'screen'});
    await expect(print).toBeHidden();
    await expect(idea).toHaveValue('SYNTHETIC-WORKSHOP-PRIVATE-IDEA');
    await expect(prompt).toHaveValue(/SYNTHETIC-WORKSHOP-PRIVATE-IDEA/);
    const [download]=await Promise.all([page.waitForEvent('download'),step.getByRole('link',{name:'تنزيل النص المخصّص بتفاصيل مشروعك: '+prompts[0].title}).press('Enter')]);
    expect(download.suggestedFilename()).toBe('workshop-prompt-'+prompts[0].id+'.txt');
    expect(readFileSync(await download.path(),'utf8')).toContain('SYNTHETIC-WORKSHOP-PRIVATE-IDEA');
  });
}

test('native printed original prompts are complete even without JavaScript',async({browser,baseURL})=>{
  const context=await browser.newContext({baseURL,javaScriptEnabled:false,viewport:{width:320,height:800}});
  try{
    const page=await context.newPage();
    await page.goto('/learn/production/start');
    const workshop=page.getByRole('region',{name:'برومبتات تطبّقها على مشروعك'});
    await page.emulateMedia({media:'print'});
    const print=workshop.getByRole('region',{name:'النصوص الأصلية للطباعة'});
    await expect(print.locator('[data-workshop-print-prompt]')).toHaveCount(BEGINNER_PROMPTS.length);
    for(const item of BEGINNER_PROMPTS)await expect(print.locator('[data-workshop-print-prompt="'+item.id+'"] pre')).toHaveText(formatProjectPrompt(item,EMPTY_PROJECT_CONTEXT));
  }finally{await context.close();}
});
