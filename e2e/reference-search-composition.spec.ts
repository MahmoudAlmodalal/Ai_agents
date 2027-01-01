import {expect,test,type Locator} from '@playwright/test';

async function compositionKey(node:Locator,key:string,repeat=false){
  const observed=await node.evaluate((el,{key,repeat})=>{
    const event=new KeyboardEvent('keydown',{key,keyCode:229,isComposing:false,bubbles:true,cancelable:true,repeat});
    return {keyCode:event.keyCode,isComposing:event.isComposing,accepted:el.dispatchEvent(event)};
  },{key,repeat});
  expect(observed).toEqual({keyCode:229,isComposing:false,accepted:true});
}

for (const directory of ['glossary','faq','templates'] as const) {
  test(directory+' search leaves composition-signalled keys to the editor',async({page})=>{
    await page.setViewportSize({width:320,height:800});
    await page.goto('/'+directory);
    const finder=directory==='templates'?page.getByRole('search',{name:'بحث القوالب المرجعية'}):page;
    const search=directory==='glossary'?page.getByRole('searchbox',{name:'ابحث في المصطلحات'}):
      directory==='faq'?page.getByRole('searchbox',{name:'ابحث في الأسئلة الشائعة'}):
      finder.getByRole('searchbox');
    const query=directory==='glossary'?'ERD':directory==='faq'?'Mocked API':'محاضرة ١٦';
    const result=directory==='glossary'?page.locator('#erd'):
      directory==='faq'?page.locator('#faq-question-stubbed-proof'):
      finder.getByRole('link',{name:/افتح قالب المحاضرة/});
    await search.fill(query);
    await expect(result).toBeVisible();
    await expect(search).toBeFocused();
    await compositionKey(search,'Enter');
    await expect(search).toBeFocused();
    await compositionKey(search,'Escape');
    await expect(search).toHaveValue(query);
    await expect(result).toBeVisible();
    await expect(page).toHaveURL('/'+directory);
    // A regular Enter still moves focus; it does not activate the result.
    await search.press('Enter');
    await expect(result).toBeFocused();
    if(directory==='templates'){
      await compositionKey(result,'Enter',true);
      await compositionKey(result,'Escape');
      await expect(result).toBeFocused();
      await result.press('Escape');
      await expect(search).toBeFocused();
      await expect(search).toHaveValue(query);
    } else if(directory==='faq'){
      await expect(result.locator('..')).not.toHaveAttribute('open','');
    }
    const unmatched='غير موجود zzyxx';
    await search.fill(unmatched);
    const suggestion=directory==='glossary'?page.getByRole('group',{name:'جرّب بحثًا جاهزًا'}).getByRole('button').first():
      directory==='faq'?page.getByRole('region',{name:'جرّب عبارة أقصر'}).getByRole('button').first():
      finder.locator('[data-template-suggestion]').first();
    await expect(suggestion).toBeVisible();
    await compositionKey(search,'Enter');
    await expect(search).toBeFocused();
    await search.press('Enter');
    await expect(suggestion).toBeFocused();
    await compositionKey(suggestion,'Enter',true);
    await expect(suggestion).toBeFocused();
    await compositionKey(suggestion,'Escape');
    await expect(suggestion).toBeFocused();
    await expect(search).toHaveValue(unmatched);
    await expect(page).toHaveURL('/'+directory);
    await suggestion.press('Escape');
    await expect(search).toBeFocused();
    await expect(search).toHaveValue(unmatched);
    await search.press('Escape');
    await expect(search).toHaveValue('');
    await page.evaluate(()=>document.documentElement.style.fontSize='32px');
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
  });
}
