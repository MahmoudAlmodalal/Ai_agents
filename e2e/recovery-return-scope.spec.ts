import {expect,test} from '@playwright/test';

for(const entryKeysAvailable of [true,false])for(const path of ['/missing-recovery-entry-example','/learn/missing-recovery-entry-example']){
  test('fresh same-URL client entry never restores a private recovery search: '+path+' entry keys '+entryKeysAvailable,async({page})=>{
    if(!entryKeysAvailable)await page.addInitScript(()=>Object.defineProperty(window,'navigation',{configurable:true,value:undefined}));
    await page.setViewportSize({width:320,height:800});
    expect((await page.goto(path))?.status()).toBe(404);
    const field=page.getByRole('searchbox',{name:'اسم الدرس أو رقمه'});
    const original='synthetic-private-recovery-98421';
    await field.fill(original);
    const suggestion=page.getByRole('button',{name:'جرّب «درس ٢٠»',exact:true});
    await expect(suggestion).toBeVisible();
    await suggestion.press('Enter');
    await expect(field).toHaveValue('درس ٢٠');
    const undo=page.getByRole('button',{name:'استرجع بحثك قبل الاقتراح',exact:true});
    await expect(undo).toBeVisible();
    const initial=await page.evaluate(()=>{
      Reflect.set(window,'recoveryDocumentFixture',true);
      Reflect.set(window,'recoveryPopEvents',0);
      window.addEventListener('popstate',()=>Reflect.set(window,'recoveryPopEvents',Reflect.get(window,'recoveryPopEvents')+1));
      return (window as Window&{navigation?:{currentEntry?:{key?:string}}}).navigation?.currentEntry?.key;
    });
    const result=page.locator('a[data-recovery-result][href="/learn/screen-inventory"]');
    await result.press('Enter');
    await expect(page).toHaveURL('/learn/screen-inventory');
    await page.evaluate(path=>{
      // Next 15 exposes its actual app router for debugging. Test-only:
      // simulate another same-tab client link to the missing route, never
      // mutate history state, synthesize popstate or use location reload.
      const router=(window as Window&{next?:{router?:{push:(href:string)=>void}}}).next?.router;
      if(!router)throw Error('Next client router unavailable in this fixture');
      router.push(path);
    },path);
    await expect(page).toHaveURL(path);
    await expect(field).toBeVisible();
    const observed=await page.evaluate(()=>({
      sameDocument:Reflect.get(window,'recoveryDocumentFixture')===true,
      popEvents:Reflect.get(window,'recoveryPopEvents'),
      key:(window as Window&{navigation?:{currentEntry?:{key?:string}}}).navigation?.currentEntry?.key
    }));
    expect(observed.sameDocument).toBe(true);
    expect(observed.popEvents).toBe(0);
    if(initial)expect(observed.key).not.toBe(initial);
    await expect(field).toHaveValue('',{timeout:5000});
    await expect(undo).toHaveCount(0);
    expect(await page.evaluate(()=>JSON.stringify([history.state,{...localStorage},{...sessionStorage}]))).not.toContain(original);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
  });
}
