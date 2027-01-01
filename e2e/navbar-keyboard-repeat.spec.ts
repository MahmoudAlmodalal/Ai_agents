import {expect,test} from '@playwright/test';

for(const [width,compact] of [[320,true],[1280,false]] as const){
  test('held Enter cannot toggle or follow navigation twice at '+width+'px',async({page})=>{
    await page.setViewportSize({width,height:800});
    await page.goto('/about');
    const trigger=compact?page.locator('button[aria-controls="mobile-nav-drawer"]'):page.getByRole('button',{name:'عرض المزيد من أقسام Ai_agents',exact:true});
    await expect(trigger).toBeEnabled();
    const menu=compact?page.getByRole('dialog',{name:'قائمة التنقل الجانبية'}):page.locator('#desktop-more-navigation');
    const closer=compact?menu.getByRole('button',{name:'إغلاق القائمة',exact:true}):trigger;
    const target=menu.getByRole('link',{name:'فهرس أسماء ملفات التدريب',exact:true});
    await trigger.focus();
    await page.keyboard.down('Enter');
    try{
      await expect(menu).toBeVisible();
      await expect(closer).toBeFocused();
      await page.keyboard.down('Enter'); // repeated keydown, not another deliberate press
      await expect(trigger).toHaveAttribute('aria-expanded','true');
      await expect(menu).toBeVisible();
      await expect(closer).toBeFocused();
      if(compact)await expect(page.locator('#main-content')).toHaveAttribute('inert','');
      // Even if focus changes while Enter is held, do not follow a link.
      await target.focus();
      await page.keyboard.down('Enter');
      await expect(page).toHaveURL('/about');
      await expect(target).toBeFocused();
      await expect(menu).toBeVisible();
    }finally{await page.keyboard.up('Enter');}
    await closer.focus();
    await page.keyboard.down('Enter'); // fresh press closes normally
    try{
      await expect(menu).toBeHidden();
      await expect(trigger).toBeFocused();
      await page.keyboard.down('Enter');
      await expect(menu).toBeHidden();
      await expect(trigger).toHaveAttribute('aria-expanded','false');
      await expect(page.locator('#main-content')).not.toHaveAttribute('inert');
    }finally{await page.keyboard.up('Enter');}
    await trigger.press('Enter');
    await expect(menu).toBeVisible();
    await target.press('Enter');
    await expect(page).toHaveURL('/learn/training-files');
    await expect(menu).toBeHidden();
    await expect(page.locator('#main-content')).not.toHaveAttribute('inert');
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(width);
  });
}
