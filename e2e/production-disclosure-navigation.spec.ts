import {expect,test} from '@playwright/test';

for(const item of [
  {path:'/learn/production/17#clean-start-calendar-zone',label:'افتح قالب توثيق يوم العرض',target:'clean-start-worksheet',ready:'clean-start-worksheet'},
  {path:'/learn/production/20#demo-first-case-study',label:'ارجع لمثال ما لم يُعرض',target:'demo-planned-not-shown',ready:'demo-case-study-worksheet'},
]){
  test('hydrated '+item.target+' opens before native navigation and preserves explicit closing',async({page})=>{
    await page.setViewportSize({width:320,height:800});
    await page.goto(item.path);
    const ready=page.locator('#'+item.ready).locator('..').locator('button').filter({hasText:'نسخ القالب'});
    await expect(ready).toBeEnabled();
    const summary=page.locator('#'+item.target),panel=summary.locator('..');
    await expect(panel).not.toHaveAttribute('open','');
    await page.evaluate(id=>{
      delete document.documentElement.dataset.revealedAtNativeClick;
      window.addEventListener('click',()=>{
        const target=document.getElementById(id)?.closest('details');
        document.documentElement.dataset.revealedAtNativeClick=String(target?.open===true);
      },{once:true});
    },item.target);
    await page.getByRole('link',{name:item.label,exact:true}).press('Enter');
    await expect(page.locator('html')).toHaveAttribute('data-revealed-at-native-click','true',{timeout:3000});
    await expect(summary).toBeFocused();
    await expect(panel).toHaveAttribute('open','');
    await page.evaluate(()=>new Promise<void>(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))));
    await summary.press('Enter');
    await expect(panel).not.toHaveAttribute('open','');
    await expect(summary).toBeFocused();
    await summary.press('Enter');
    await expect(panel).toHaveAttribute('open','');
    await expect(summary).toBeFocused();
  });
}
