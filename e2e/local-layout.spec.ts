import {test,expect} from '@playwright/test';
import {join} from 'node:path';

for(const route of ['projects','plan','plan/review','prompts/studio','prompts/launch','dashboard']){
  test('RTL layout, enlarged text and themes /'+route,async({page})=>{
    await page.goto('/'+route);
    if(route==='projects'){
      await page.locator('#homework-v1 summary').click();
      await page.getByRole('button',{name:'أنشئ نسخة من قائمة الواجبات'}).click();
      await expect(page.getByLabel('فكرة المشروع النشط')).toBeVisible();
      await page.locator('#homework-v1 summary').click();
    }
    if(route==='prompts/studio')await expect(page.locator('#field-detail')).toBeVisible();
    await expect(page.locator('html')).toHaveAttribute('dir','rtl');
    await page.evaluate(()=>document.fonts.ready);
    await page.evaluate(()=>window.scrollTo({top:0,behavior:"instant"}));
    for(const width of [320,360,390,768,1024,1366,1440]){
      await page.setViewportSize({width,height:880});
      for(const dark of [false,true]){
        await page.evaluate(dark=>{
          document.documentElement.dataset.theme=dark?'dark':'light';
          document.documentElement.style.fontSize=dark?'125%':'100%';
        },dark);
        await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(resolve)));
        expect.soft(await page.evaluate(()=>document.documentElement.scrollWidth),route+' '+width+' '+dark).toBeLessThanOrEqual(width);
        const folder=process.env.LOCAL_EVIDENCE_DIR;
        if(folder&&((width===390&&!dark)||(width===1366&&dark))){
          await page.screenshot({path:join(folder,route.replace('/','-')+'-'+width+'.png'),animations:'disabled'});
        }
      }
    }
  });
}
