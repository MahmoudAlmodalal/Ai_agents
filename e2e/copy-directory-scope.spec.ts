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
