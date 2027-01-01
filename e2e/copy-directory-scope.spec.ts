import {expect,test,type Page} from '@playwright/test';
import {PROJECT_STARTER_DRAFTS} from '../src/data/projectStarterDrafts';

type Harness={copies:{text:string,finish:(success:boolean)=>void}[],clipboard:()=>string};
async function deferredClipboard(page:Page){
  await page.addInitScript(()=>{
    const copies:{text:string,finish:(success:boolean)=>void}[]=[];
    let value='';
    Object.defineProperty(navigator,'clipboard',{configurable:true,value:{
      writeText:(text:string)=>new Promise<void>((resolve,reject)=>{
        copies.push({text,finish:success=>{
          if(success){value=text;resolve();}
          else reject(new Error('synthetic clipboard denial'));
        }});
      }),
    }});
    Object.assign(window,{copies,clipboard:()=>value});
  });
  return {
    attempts:()=>page.evaluate(()=>(window as unknown as Harness).copies.map(c=>c.text)),
    value:()=>page.evaluate(()=>(window as unknown as Harness).clipboard()),
    finish:(index:number,success:boolean)=>page.evaluate(({index,success})=>(window as unknown as Harness).copies[index].finish(success),{index,success}),
  };
}

test('template fields and draft copies share one pending automatic write without losing either native action',async({page})=>{
  await page.setViewportSize({width:320,height:800});
  const clipboard=await deferredClipboard(page);
  await page.goto('/templates');
  const reference=page.getByRole('article').filter({has:page.getByRole('heading',{name:'Sequence Template',exact:true})});
  const first=reference.getByRole('button',{name:'نسخ الحقول المرجعية: Sequence Template',exact:true});
  const referenceText='Sequence Template\nParticipants + Messages + Alternatives.';
  const summary=page.locator('#starter-project-context');
  await summary.press('Enter');
  const draft=summary.locator('..');
  const second=draft.getByRole('button',{name:'نسخ المسودة: PROJECT_CONTEXT.md',exact:true});
  const draftText=PROJECT_STARTER_DRAFTS[0].markdown;
  await expect(first).toBeEnabled();await expect(second).toBeEnabled();
  await first.press('Enter');
  await expect.poll(clipboard.attempts).toEqual([referenceText]);
  await expect(second).toHaveAttribute('aria-disabled','true');
  await expect(second).toHaveAccessibleDescription(/في عملية نسخ أخرى جارية/);
  await second.press('Enter');
  expect(await clipboard.attempts()).toEqual([referenceText]);
  // Download is not a clipboard write and must stay available.
  const [download]=await Promise.all([page.waitForEvent('download'),draft.getByRole('link',{name:'تنزيل المسودة: PROJECT_CONTEXT.md',exact:true}).press('Enter')]);
  expect(download.suggestedFilename()).toBe('PROJECT_CONTEXT.md');
  const chunks:Uint8Array[]=[];
  for await(const chunk of await download.createReadStream())chunks.push(chunk);
  expect(Buffer.concat(chunks).toString('utf8')).toBe(draftText);
  await clipboard.finish(0,false);
  await expect(second).not.toHaveAttribute('aria-disabled','true');
  const manual=reference.getByRole('textbox',{name:'نص الحقول المرجعية للنسخ اليدوي : Sequence Template',exact:true});
  await expect(manual).toHaveValue(referenceText);
  await first.press('Enter');
  await expect.poll(clipboard.attempts).toEqual([referenceText,referenceText]);
  await reference.getByRole('button',{name:'إغلاق النسخ اليدوي : الحقول المرجعية، Sequence Template',exact:true}).press('Enter');
  await expect(manual).toHaveCount(0);
  await expect(first).toBeFocused();
  await expect(second).toHaveAttribute('aria-disabled','true');
  await second.press('Enter');
  expect(await clipboard.attempts()).toEqual([referenceText,referenceText]);
  await clipboard.finish(1,false);
  await expect(second).not.toHaveAttribute('aria-disabled','true');
  await expect(manual).toHaveCount(0);
  expect(await clipboard.attempts()).toEqual([referenceText,referenceText]);
  await second.press('Enter');
  await expect.poll(clipboard.attempts).toEqual([referenceText,referenceText,draftText]);
  await clipboard.finish(2,true);
  await expect(draft.getByRole('status')).toHaveText('تم نسخ المسودة.');
  expect(await clipboard.value()).toBe(draftText);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
});

test('Cheatsheet topic and workflow copy stay serialized when the pending topic is filtered out',async({page})=>{
  await page.setViewportSize({width:320,height:800});
  const clipboard=await deferredClipboard(page);
  await page.goto('/cheatsheet');
  const directory=page.getByRole('region',{name:'برومبت الموضوع ومخرجه'});
  const search=directory.getByRole('searchbox');
  await search.fill('درس ١٢');
  const card=directory.locator('details[data-cheatsheet-topic="activity-diagram"]');
  await card.locator('summary').press('Enter');
  const first=card.getByRole('button',{name:'نسخ الأصل: مخطط النشاط',exact:true});
  const firstText=(await card.locator('pre').textContent())!;
  const title='Prompt A — التحضير والتنفيذ';
  const quick=page.getByRole('article',{name:title,exact:true});
  const second=quick.getByRole('button',{name:'نسخ الأصل: '+title,exact:true});
  const secondText=(await quick.locator('pre').textContent())!;
  expect(firstText).not.toBe(secondText);
  await expect(first).toBeEnabled();
  await first.press('Enter');
  await expect.poll(clipboard.attempts).toEqual([firstText]);
  await expect(second).toHaveAttribute('aria-disabled','true');
  await search.fill('no matching synthetic topic');
  await expect(card).toBeHidden();
  await second.press('Enter');
  await expect(second).toBeFocused();
  await expect(second).toHaveAccessibleDescription(/في عملية نسخ أخرى جارية/);
  expect(await clipboard.attempts()).toEqual([firstText]);
  await clipboard.finish(0,false);
  await expect(second).not.toHaveAttribute('aria-disabled','true');
  expect(await clipboard.attempts()).toEqual([firstText]);
  await expect(second).toBeFocused();
  await second.press('Enter');
  await expect.poll(clipboard.attempts).toEqual([firstText,secondText]);
  await clipboard.finish(1,true);
  await expect(quick.getByRole('status')).toHaveText('تم نسخ البرومبت.');
  expect(await clipboard.value()).toBe(secondText);
  await search.fill('درس ١٢');
  await expect(card).toBeVisible();
  await expect(card).toHaveAttribute('open','');
  const manual=card.getByRole('textbox',{name:'نص البرومبت للنسخ اليدوي : مخطط النشاط',exact:true});
  await expect(manual).toHaveValue(firstText);
  await card.getByRole('button',{name:'تحديد نص البرومبت : مخطط النشاط',exact:true}).press('Enter');
  await expect(manual).toBeFocused();
  expect(await manual.evaluate((area:HTMLTextAreaElement)=>area.value.slice(area.selectionStart,area.selectionEnd))).toBe(firstText);
  expect(await clipboard.attempts()).toEqual([firstText,secondText]);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
});

test('prompt editor serializes private text, original comparison and public link clipboard writes',async({page,baseURL})=>{
  await page.setViewportSize({width:320,height:800});
  const clipboard=await deferredClipboard(page);
  const path='/prompts/prompt-01-grill-me-product-discovery';
  await page.goto(path);
  const publicLink=page.getByRole('button',{name:'نسخ رابط البرومبت العام',exact:true});
  await page.getByRole('button',{name:'تخصيصي',exact:true}).press('Enter');
  const editor=page.getByRole('textbox',{name:'تخصيص منفصل؛ يمكنك الرجوع إلى النص الأصلي في أي وقت'});
  const privateText='TRAINING_PRIVATE_DRAFT';
  await editor.fill(privateText);
  const selected=page.locator('#prompt-text-tools').getByRole('button',{name:/^(نسخ النسخة المحددة|جارٍ النسخ…|تم النسخ)$/});
  const compareSummary=page.getByText('اعرض الأصل الحالي بجانب تخصيصك',{exact:true});
  await compareSummary.press('Enter');
  const compare=compareSummary.locator('..');
  const original=compare.getByRole('button',{name:'نسخ الأصل: معاينة المقارنة',exact:true});
  const originalText=(await compare.locator('pre').textContent())!;
  const url=new URL(path,baseURL).href;
  await selected.press('Enter');
  await expect.poll(clipboard.attempts).toEqual([privateText]);
  await publicLink.press('Enter');
  expect(await clipboard.attempts()).toEqual([privateText]);
  await expect(publicLink).toHaveAttribute('aria-disabled','true',{timeout:3000});
  await expect(publicLink).toHaveAccessibleDescription(/في عملية نسخ أخرى جارية/);
  await expect(original).toHaveAttribute('aria-disabled','true');
  await publicLink.press('Enter');
  await original.press('Enter');
  expect(await clipboard.attempts()).toEqual([privateText]);
  await clipboard.finish(0,true);
  await expect(publicLink).not.toHaveAttribute('aria-disabled','true');
  await expect(original).not.toHaveAttribute('aria-disabled','true');
  await publicLink.press('Enter');
  await expect.poll(clipboard.attempts).toEqual([privateText,url]);
  await expect(selected).toHaveAttribute('aria-disabled','true');
  await expect(selected).toHaveAccessibleDescription(/في عملية نسخ أخرى جارية/);
  await expect(original).toHaveAttribute('aria-disabled','true');
  await selected.press('Enter');
  expect(await clipboard.attempts()).toEqual([privateText,url]);
  await clipboard.finish(1,true);
  await expect(selected).not.toHaveAttribute('aria-disabled','true');
  await expect(selected).toHaveAccessibleName('نسخ النسخة المحددة');
  expect(await clipboard.value()).toBe(url);
  expect(await clipboard.value()).not.toContain(privateText);
  await original.press('Enter');
  await expect.poll(clipboard.attempts).toEqual([privateText,url,originalText]);
  await expect(publicLink).toHaveAttribute('aria-disabled','true');
  // Mode switch removes the comparison control, but cannot cancel the write.
  await page.getByRole('button',{name:'الأصل',exact:true}).press('Enter');
  await expect(original).toHaveCount(0);
  await expect(publicLink).toHaveAttribute('aria-disabled','true');
  await publicLink.press('Enter');
  expect(await clipboard.attempts()).toEqual([privateText,url,originalText]);
  await clipboard.finish(2,false);
  await expect(publicLink).not.toHaveAttribute('aria-disabled','true');
  await expect(page.locator('#prompt-public-sharing').getByRole('status')).toBeEmpty();
  await expect(publicLink).toBeFocused();
  await publicLink.press('Enter');
  await expect.poll(clipboard.attempts).toEqual([privateText,url,originalText,url]);
  await clipboard.finish(3,true);
  expect(await clipboard.value()).toBe(url);
  await page.getByRole('button',{name:'تخصيصي',exact:true}).press('Enter');
  await expect(editor).toHaveValue(privateText);
  expect(await page.evaluate(()=>localStorage.getItem('ai-agents-prompt-customizations-v1'))).toBeNull();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
});

test('pending prompt clipboard writes stay guarded across internal prompt routes and the backend generator',async({page,baseURL})=>{
  await page.setViewportSize({width:320,height:800});
  const clipboard=await deferredClipboard(page);
  const firstPath='/prompts/prompt-01-grill-me-product-discovery';
  await page.goto(firstPath);
  await page.getByRole('button',{name:'تخصيصي',exact:true}).press('Enter');
  const editor=page.getByRole('textbox',{name:'تخصيص منفصل؛ يمكنك الرجوع إلى النص الأصلي في أي وقت'});
  const draft='TRAINING_ONLY_ROUTE_DRAFT';
  await editor.fill(draft);
  await page.getByRole('button',{name:'نسخ النسخة المحددة',exact:true}).press('Enter');
  await expect.poll(clipboard.attempts).toEqual([draft]);
  const next=page.getByRole('link',{name:/الخطوة التالية في المسار/});
  const nextPath=(await next.getAttribute('href'))!;
  await next.press('Enter');
  await expect(page).toHaveURL(nextPath);
  const publicLink=page.getByRole('button',{name:'نسخ رابط البرومبت العام',exact:true});
  await expect(publicLink).toBeVisible();
  // Same SPA document: the old browser write has not settled.
  expect(await clipboard.attempts()).toEqual([draft]);
  await publicLink.press('Enter');
  expect(await clipboard.attempts()).toEqual([draft]);
  await expect(publicLink).toHaveAttribute('aria-disabled','true',{timeout:3000});
  await expect(publicLink).toBeFocused();
  await clipboard.finish(0,false);
  await expect(publicLink).not.toHaveAttribute('aria-disabled','true');
  await expect(publicLink).toBeFocused();
  await publicLink.press('Enter');
  const nextUrl=new URL(nextPath,baseURL).href;
  await expect.poll(clipboard.attempts).toEqual([draft,nextUrl]);
  await page.getByRole('link',{name:'العودة إلى مكتبة البرومبتات'}).press('Enter');
  await expect(page).toHaveURL('/prompts');
  await page.getByRole('link',{name:/السقالات التفاعلية ومولّد الباك إند/}).press('Enter');
  const generator=page.getByRole('button',{name:'نسخ البرومبت 1',exact:true});
  const project=page.getByRole('textbox',{name:'اسم المشروع',exact:true});
  await project.fill('TRAINING_GENERATOR_ROUTE');
  await expect(generator).toHaveAttribute('aria-disabled','true');
  await expect(generator).toHaveAccessibleDescription(/في عملية نسخ أخرى جارية/);
  await generator.press('Enter');
  expect(await clipboard.attempts()).toEqual([draft,nextUrl]);
  await clipboard.finish(1,true);
  await expect(generator).not.toHaveAttribute('aria-disabled','true');
  await expect(generator).toBeFocused();
  await generator.press('Enter');
  const generated=(await page.locator('[data-backend-prompt="1"] pre code').textContent())!;
  await expect.poll(clipboard.attempts).toEqual([draft,nextUrl,generated]);
  expect(generated).toContain('TRAINING_GENERATOR_ROUTE');
  await page.getByRole('link',{name:/كتالوج برومبتات المسار/}).press('Enter');
  const card=page.locator('a[href="'+firstPath+'"][id]').first();
  await expect(card).toBeVisible();
  await card.press('Enter');
  await expect(page).toHaveURL(firstPath);
  await expect(publicLink).toHaveAttribute('aria-disabled','true');
  await publicLink.press('Enter');
  expect(await clipboard.attempts()).toEqual([draft,nextUrl,generated]);
  await clipboard.finish(2,true);
  await expect(publicLink).not.toHaveAttribute('aria-disabled','true');
  await publicLink.press('Enter');
  const firstUrl=new URL(firstPath,baseURL).href;
  await expect.poll(clipboard.attempts).toEqual([draft,nextUrl,generated,firstUrl]);
  await clipboard.finish(3,true);
  expect(await clipboard.value()).toBe(firstUrl);
  expect(await clipboard.value()).not.toContain('TRAINING_');
  expect(await page.evaluate(()=>localStorage.getItem('ai-agents-prompt-customizations-v1'))).toBeNull();
});

test('immediate prompt public and private clipboard writes do not revive prior success',async({page})=>{
  await page.addInitScript(()=>{
    const copies:string[]=[];
    Reflect.set(window,'promptCopyValues',copies);
    Object.defineProperty(navigator,'clipboard',{configurable:true,value:{
      writeText:(value:string)=>{copies.push(value);return Promise.resolve();}
    }});
  });
  await page.setViewportSize({width:320,height:800});
  const path='/prompts/prompt-01-grill-me-product-discovery';
  await page.goto(path);
  const publicLink=page.getByRole('button',{name:'نسخ رابط البرومبت العام',exact:true});
  const custom=page.getByRole('button',{name:'تخصيصي',exact:true});
  await expect(custom).toBeEnabled();
  await custom.press('Enter');
  const editor=page.getByRole('textbox',{name:'تخصيص منفصل؛ يمكنك الرجوع إلى النص الأصلي في أي وقت'});
  const text='TRAINING_PRIVATE_DRAFT';
  await editor.fill(text);
  const tools=page.locator('#prompt-text-tools');
  const selected=tools.getByRole('button',{name:/^(نسخ النسخة المحددة|جارٍ النسخ…|تم النسخ)$/});
  await selected.press('Enter');
  await expect(selected).toHaveAccessibleName('تم النسخ');
  await publicLink.press('Enter');
  await expect(page.getByText('تم نسخ رابط البرومبت العام.',{exact:true})).toBeVisible();
  await expect(selected).toHaveAccessibleName('نسخ النسخة المحددة');
  await selected.press('Enter');
  await expect(selected).toHaveAccessibleName('تم النسخ');
  await expect(page.getByText('تم نسخ رابط البرومبت العام.',{exact:true})).toHaveCount(0);
  expect(await page.evaluate(()=>Reflect.get(window,'promptCopyValues'))).toEqual([text,new URL(path,page.url()).href,text]);
  await expect(editor).toHaveValue(text);
  expect(await page.evaluate(()=>localStorage.getItem('ai-agents-prompt-customizations-v1'))).toBeNull();
});
