import {expect,test} from '@playwright/test';

for(const {path,entryKeysAvailable} of [{path:'/',entryKeysAvailable:true},{path:'/start',entryKeysAvailable:false}]){
  test('fresh workflow visit starts with original sample on '+path+' keys '+entryKeysAvailable,async({page})=>{
    if(!entryKeysAvailable)await page.addInitScript(()=>Object.defineProperty(window,'navigation',{configurable:true,value:undefined}));
    await page.setViewportSize({width:320,height:800});
    await page.goto(path);
    const demo=page.getByRole('region',{name:'مثال تفاعلي مصغر'});
    const tab=demo.getByRole('tab',{name:/2\. شاشة التصميم/});
    const prd=demo.getByRole('tab',{name:/1\. الفكرة/});
    await expect(tab).toBeEnabled();
    await tab.press('Enter');
    const panel=demo.getByRole('tabpanel');
    const first=panel.getByRole('button',{name:/إعداد هيكل المشروع/});
    const third=panel.getByRole('button',{name:/إضافة تصفية المهام/});
    await first.press('Enter');
    await third.press('Enter');
    await expect(first).toHaveAttribute('aria-pressed','false');
    await expect(third).toHaveAttribute('aria-pressed','true');
    const link=panel.getByRole('link',{name:/موضوع 21:/});
    await page.evaluate(()=>Object.defineProperty(window,'__workflowNavigationFixture',{value:true}));
    await link.press('Enter');
    await expect(page).toHaveURL('/learn/stitch-reference-screen');
    await page.goBack();
    await expect(page).toHaveURL(path);
    await expect(tab).toHaveAttribute('aria-selected','true');
    await expect(first).toHaveAttribute('aria-pressed','false');
    await expect(third).toHaveAttribute('aria-pressed','true');
    await expect(link).toBeFocused();
    await link.press('Enter');
    await expect(page).toHaveURL('/learn/stitch-reference-screen');
    if(path==='/')await page.getByRole('link',{name:'Ai_agents — الصفحة الرئيسية',exact:true}).press('Enter');
    else{
      await page.getByRole('button',{name:'فتح قائمة التنقل الرئيسية'}).press('Enter');
      const drawer=page.getByRole('dialog',{name:'قائمة التنقل الجانبية'});
      await expect(drawer).toBeVisible();
      await drawer.getByRole('link',{name:/^ابدأ هنا/}).press('Enter');
    }
    await expect(page).toHaveURL(path);
    expect(await page.evaluate(()=>Boolean((window as Window & {__workflowNavigationFixture?:boolean}).__workflowNavigationFixture))).toBe(true);
    await expect(tab).toBeEnabled();
    await expect(prd).toHaveAttribute('aria-selected','true');
    await tab.press('Enter');
    await expect(first).toHaveAttribute('aria-pressed','true');
    await expect(third).toHaveAttribute('aria-pressed','false');
    await expect(panel.locator('[data-workflow-last-change]')).toContainText('لم تغيّر أي مهمة بعد');
    expect(await page.evaluate(()=>JSON.stringify([history.state,{...localStorage},{...sessionStorage}]))).not.toContain('إضافة تصفية المهام');
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
  });
}
