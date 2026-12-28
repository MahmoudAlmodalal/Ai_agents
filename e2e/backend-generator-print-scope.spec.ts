import {expect,test} from '@playwright/test';
import {readFileSync} from 'node:fs';
import {STUDENT_BACKEND_PROMPTS} from '../src/lib/promptCustomizer';
import {BACKEND_PROMPT_PROJECT_KEY} from '../src/lib/backendPromptProjectStorage';

test('backend generator prints nine original templates while preserving explicit private output',async({page})=>{
  await page.setViewportSize({width:320,height:800});
  await page.goto('/prompts#backend-generator');
  const generator=page.locator('#backend-generator');
  const project=generator.getByRole('textbox',{name:'اسم المشروع',exact:true});
  const marker='SYNTHETICGENERATORPRIVATE-PRINT';
  await project.fill(marker);
  const card=generator.locator('[data-backend-prompt="1"]');
  const expand=card.getByRole('button',{name:'عرض النص',exact:true});
  if(await expand.count())await expand.press('Enter');
  const code=card.locator('pre code');
  await expect(code).toContainText(marker);
  const saved=await page.evaluate(key=>localStorage.getItem(key),BACKEND_PROMPT_PROJECT_KEY);
  await page.emulateMedia({media:'print'});
  await expect(code).toBeHidden();
  const print=generator.getByRole('region',{name:'قوالب الباك إند الأصلية للطباعة'});
  await expect(print).toBeVisible();
  await expect(print.locator('[data-backend-print-prompt]')).toHaveCount(STUDENT_BACKEND_PROMPTS.length);
  for(const item of STUDENT_BACKEND_PROMPTS)await expect(print.locator('[data-backend-print-prompt="'+item.number+'"] pre')).toHaveText(item.rawTemplate);
  await expect(print).not.toContainText(marker);
  await page.emulateMedia({media:'screen'});
  await expect(print).toBeHidden();
  await expect(project).toHaveValue(marker);
  await expect(code).toContainText(marker);
  expect(await page.evaluate(key=>localStorage.getItem(key),BACKEND_PROMPT_PROJECT_KEY)).toBe(saved);
  const [file]=await Promise.all([page.waitForEvent('download'),card.getByRole('button',{name:'نزّل البرومبت 1 كملف خاص',exact:true}).press('Enter')]);
  expect(readFileSync(await file.path(),'utf8')).toContain(marker);
});

test('all nine original backend print templates remain available without JavaScript',async({browser,baseURL})=>{
  const context=await browser.newContext({baseURL,javaScriptEnabled:false,viewport:{width:320,height:800}});
  try{
    const page=await context.newPage();
    await page.goto('/prompts#backend-generator');
    await page.emulateMedia({media:'print'});
    const print=page.getByRole('region',{name:'قوالب الباك إند الأصلية للطباعة'});
    await expect(print.locator('[data-backend-print-prompt]')).toHaveCount(9);
    for(const item of STUDENT_BACKEND_PROMPTS)await expect(print.locator('[data-backend-print-prompt="'+item.number+'"] pre')).toHaveText(item.rawTemplate);
  }finally{await context.close();}
});
