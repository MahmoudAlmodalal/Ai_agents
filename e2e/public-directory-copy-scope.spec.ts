import {expect,test} from '@playwright/test';

const configs=[
  {route:'/faq',search:'ابحث في الأسئلة الشائعة',first:'faq-question-offline',second:'faq-question-model-vs-agent',firstQuery:'شو بيفتح إذا انقطع الإنترنت',secondQuery:'شو الفرق بين الموديل والوكيل',button:'نسخ رابط السؤال',faq:true},
  {route:'/glossary',search:'ابحث في المصطلحات',first:'term-http-202',second:'term-http-204',firstQuery:'٢٠٢',secondQuery:'٢٠٤',button:/^نسخ رابط تعريف/,faq:false},
] as const;

for(const config of configs){
  test('public directory clipboard stays serialized across filtered-out cards '+config.route,async({page})=>{
    await page.addInitScript(()=>{
      const calls:string[]=[], completions:string[]=[], pending:(()=>void)[]=[];
      let immediate=false;
      Reflect.set(window,'nextLinkImmediate',()=>{immediate=true;});
      Reflect.set(window,'linkCalls',calls);
      Reflect.set(window,'linkCompletions',completions);
      Reflect.set(window,'finishLinkCopy',()=>pending.shift()?.());
      Object.defineProperty(navigator,'clipboard',{configurable:true,value:{
        writeText:(value:string)=>{
          calls.push(value);
          if(immediate){immediate=false;completions.push(value);return Promise.resolve();}
          return new Promise<void>(resolve=>pending.push(()=>{completions.push(value);resolve();}));
        },
      }});
    });
    await page.setViewportSize({width:320,height:800});
    await page.goto(config.route+'?private=fixture');
    const search=page.getByRole('searchbox',{name:config.search});
    const card=(id:string)=>page.locator('#'+id).locator(config.faq?'..':'xpath=ancestor::aside[1]');
    const copy=(id:string)=>card(id).getByRole('button',{name:config.button});
    const reveal=async(id:string,query:string)=>{
      await search.fill(query);
      const heading=page.locator('#'+id);
      await expect(heading).toBeVisible();
      if(config.faq && await card(id).getAttribute('open')===null)await heading.press('Enter');
      await expect(copy(id)).toBeVisible();
    };
    const origin=new URL(page.url()).origin;
    const a=origin+config.route+'#'+config.first,b=origin+config.route+'#'+config.second;
    await reveal(config.first,config.firstQuery);
    await copy(config.first).press('Enter');
    await expect.poll(()=>page.evaluate(()=>Reflect.get(window,'linkCalls'))).toEqual([a]);
    await reveal(config.second,config.secondQuery);
    await expect(copy(config.first)).toHaveCount(0);
    // The first clipboard promise remains outstanding after its button disappears.
    await copy(config.second).press('Enter');
    expect(await page.evaluate(()=>Reflect.get(window,'linkCalls'))).toEqual([a]);
    await expect(copy(config.second)).toHaveAttribute('aria-disabled','true');
    await expect(copy(config.second)).toHaveAccessibleDescription(/في عملية نسخ رابط أخرى جارية/);
    await page.evaluate(()=>Reflect.get(window,'finishLinkCopy')());
    await expect(copy(config.second)).toBeEnabled();
    await copy(config.second).press('Enter');
    await expect.poll(()=>page.evaluate(()=>Reflect.get(window,'linkCalls'))).toEqual([a,b]);
    await page.evaluate(()=>Reflect.get(window,'finishLinkCopy')());
    await expect(card(config.second).getByText(/^تم نسخ رابط/)).toBeVisible();
    await expect.poll(()=>page.evaluate(()=>Reflect.get(window,'linkCompletions'))).toEqual([a,b]);
    // Both controls visible; a new write must clear the old affirmative result.
    await reveal(config.first,'');
    if(config.faq && await card(config.second).getAttribute('open')===null)await page.locator('#'+config.second).press('Enter');
    await expect(copy(config.second)).toBeVisible();
    await expect(card(config.second).getByText(/^تم نسخ رابط/)).toBeVisible();
    await copy(config.first).press('Enter');
    await expect(card(config.second).getByText(/^تم نسخ رابط/)).toHaveCount(0);
    await page.evaluate(()=>Reflect.get(window,'finishLinkCopy')());
    await expect(card(config.first).getByText(/^تم نسخ رابط/)).toBeVisible();
    await expect.poll(()=>page.evaluate(()=>Reflect.get(window,'linkCompletions'))).toEqual([a,b,a]);
    // An already-resolved clipboard promise can coalesce the busy update.
    // The attempt generation must still clear earlier success feedback.
    await page.evaluate(()=>Reflect.get(window,'nextLinkImmediate')());
    await copy(config.second).press('Enter');
    await expect(card(config.second).getByText(/^تم نسخ رابط/)).toBeVisible();
    await expect(card(config.first).getByText(/^تم نسخ رابط/)).toHaveCount(0);
    await expect.poll(()=>page.evaluate(()=>Reflect.get(window,'linkCompletions'))).toEqual([a,b,a,b]);
    await expect(page).toHaveURL(config.route+'?private=fixture');
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
  });
}
