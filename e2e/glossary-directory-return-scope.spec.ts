import {expect,test} from '@playwright/test';

const examples=[
  {query:'J.W.T.',key:'term-jwt',href:'/learn/auth-permissions#signed-token-reading'},
  {query:'٢٠٢',key:'term-http-202',href:'/learn/sequence-diagram-modeling#sequence-accepted-vs-finished'},
] as const;

for(const entryKeysAvailable of [true,false]){
  for(const item of examples){
    test('fresh glossary visit does not restore obsolete lookup '+item.key+' keys '+entryKeysAvailable,async({page})=>{
      if(!entryKeysAvailable)await page.addInitScript(()=>Object.defineProperty(window,'navigation',{configurable:true,value:undefined}));
      await page.setViewportSize({width:320,height:800});
      await page.goto('/glossary');
      const search=page.getByRole('searchbox',{name:'ابحث في المصطلحات'});
      await search.fill(item.query);
      const link=page.locator('a[data-glossary-result="'+item.key+'"]');
      await expect(link).toHaveAttribute('href',item.href);
      await page.evaluate(()=>Object.defineProperty(window,'__glossaryNavigationFixture',{value:true}));
      await link.press('Enter');
      await expect(page).toHaveURL(item.href);
      await page.goBack();
      await expect(page).toHaveURL('/glossary');
      await expect(search).toHaveValue(item.query);
      await expect(link).toBeFocused();
      await link.press('Enter');
      await expect(page).toHaveURL(item.href);
      await page.getByRole('button',{name:'فتح قائمة التنقل الرئيسية'}).press('Enter');
      const drawer=page.getByRole('dialog',{name:'قائمة التنقل الجانبية'});
      await expect(drawer).toBeVisible();
      await drawer.getByRole('link',{name:/قاموس المصطلحات/}).press('Enter');
      await expect(page).toHaveURL('/glossary');
      expect(await page.evaluate(()=>Boolean((window as Window & {__glossaryNavigationFixture?:boolean}).__glossaryNavigationFixture))).toBe(true);
      await expect(search).toHaveValue('');
      await expect(page.locator('main article')).toHaveCount(35);
      await expect(page.getByRole('button',{name:'ارجع للبحث السابق'})).toHaveCount(0);
      expect(await page.evaluate(()=>JSON.stringify([history.state,{...localStorage},{...sessionStorage}]))).not.toContain(item.query);
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    });
  }
}


test('native glossary index chosen before hydration stays visible afterwards',async({page})=>{
  await page.setViewportSize({width:320,height:800});
  let release!:()=>void;
  const gate=new Promise<void>(resolve=>{release=resolve;});
  await page.route('**/_next/static/**/*.js',async route=>{await gate;await route.continue();});
  try{
    await page.goto('/glossary#erd',{waitUntil:'commit'});
    // The commit event precedes the stylesheet. Wait for the native
    // CSS disclosure rule, not hydration, and identify the exact return.
    const back=page.locator('a[href="#glossary-index-entry-erd"].glossary-index-return');
    await expect(page.locator('a[href="#glossary-index-entry-prd"].glossary-index-return')).toHaveCSS('display','none');
    await expect(back).toBeVisible();
    await expect(page.getByRole('searchbox',{name:'ابحث في المصطلحات'})).toHaveCount(0);
    await back.press('Enter');
    await expect(page).toHaveURL('/glossary#glossary-index-entry-erd');
    const target=page.locator('#glossary-index-entry-erd');
    await expect(target).toBeFocused();
    release();
    await expect(page.getByRole('searchbox',{name:'ابحث في المصطلحات'})).toBeVisible({timeout:30000});
    await expect(target).toBeFocused();
    await expect(target).toBeInViewport();
    await page.keyboard.press('Tab');
    await expect(target.locator('xpath=../following-sibling::li[1]/a')).toBeFocused();
  }finally{release();}
});
