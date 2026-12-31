import {expect,test} from '@playwright/test';

const cases=[
  {query:'runbook.md',result:/افتح قالب المحاضرة.*runbook.md/,href:'/learn/production/19#incident-runbook-worksheet'},
  {query:'Private_Fixture_987.md',result:'ابحث في فهرس أسماء ملفات التدريب',href:'/learn/training-files'},
] as const;

for(const entryKeysAvailable of [true,false]){
  for(const item of cases){
    test('fresh template directory does not restore old query '+item.query+' keys '+entryKeysAvailable,async({page})=>{
      if(!entryKeysAvailable)await page.addInitScript(()=>Object.defineProperty(window,'navigation',{configurable:true,value:undefined}));
      await page.setViewportSize({width:320,height:800});
      await page.goto('/templates');
      const finder=page.getByRole('search',{name:'بحث القوالب المرجعية'});
      const field=finder.getByRole('searchbox'),result=finder.getByRole('link',{name:item.result,exact:typeof item.result==='string'});
      const suggested=item.query==='runbook.md';
      const original='private-original-before-suggestion-123';
      if(suggested){
        await field.fill(original);
        await finder.getByRole('button',{name:'قالب محاضرة: runbook.md',exact:true}).press('Enter');
        await expect(field).toHaveValue(item.query);
      }else await field.fill(item.query);
      await expect(result).toHaveAttribute('href',item.href);
      await field.press('Enter');
      await expect(result).toBeFocused();
      await page.evaluate(()=>Object.defineProperty(window,'__templateNavigationFixture',{value:true}));
      await result.press('Enter');
      await expect(page).toHaveURL(item.href);
      await page.goBack();
      await expect(page).toHaveURL('/templates');
      await expect(field).toHaveValue(item.query);
      await expect(result).toBeFocused();
      const undo=finder.getByRole('button',{name:'استرجع بحثك قبل الاقتراح'});
      if(suggested){
        await expect(undo).toBeVisible();
        await undo.press('Enter');
        await expect(field).toHaveValue(original);
        await finder.getByRole('button',{name:'قالب محاضرة: runbook.md',exact:true}).press('Enter');
        await expect(field).toHaveValue(item.query);
      }else await expect(undo).toHaveCount(0);
      await result.press('Enter');
      await expect(page).toHaveURL(item.href);
      await page.getByRole('button',{name:'فتح قائمة التنقل الرئيسية'}).press('Enter');
      const drawer=page.getByRole('dialog',{name:'قائمة التنقل الجانبية'});
      await expect(drawer).toBeVisible();
      await drawer.getByRole('link',{name:/الملفات والقوالب/}).press('Enter');
      await expect(page).toHaveURL('/templates');
      expect(await page.evaluate(()=>Boolean((window as Window & {__templateNavigationFixture?:boolean}).__templateNavigationFixture))).toBe(true);
      await expect(field).toHaveValue('');
      await expect(result).toHaveCount(0);
      await expect(finder.getByRole('button',{name:'استرجع بحثك قبل الاقتراح'})).toHaveCount(0);
      const stores=await page.evaluate(()=>JSON.stringify([history.state,{...localStorage},{...sessionStorage}]));
      expect(stores).not.toContain(item.query);
      expect(stores).not.toContain(original);
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    });
  }
}
