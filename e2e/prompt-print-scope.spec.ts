import {expect,test} from '@playwright/test';
import {readFileSync} from 'node:fs';
import {getPromptLibraryRecord} from '../src/lib/promptLibrary';

const slug='prompt-01-grill-me-product-discovery';
const original=getPromptLibraryRecord(slug)!.body;
for(const mode of ['variables','custom']){
  test(`prompt detail prints only original, preserves ${mode} screen data and private download`,async({page})=>{
    await page.setViewportSize({width:320,height:800});
    await page.goto('/prompts/'+slug);
    const panel=page.getByRole('region',{name:'نص البرومبت وأدواته'});
    const marker='SYNTHETICPROMPTPRINTPRIVATE'+mode.toUpperCase();
    let privateText;
    if(mode==='variables'){
      await panel.getByRole('button',{name:/تخصيص بالمتغيرات/}).press('Enter');
      await panel.getByLabel('اسم المشروع',{exact:true}).fill(marker);
      privateText=panel.getByRole('region',{name:'معاينة النص المولّد بالمتغيرات'});
      await expect(privateText).toContainText(marker);
    }else{
      await panel.getByRole('button',{name:'تخصيصي',exact:true}).press('Enter');
      privateText=panel.locator('#prompt-customization-'+slug);
      await privateText.fill(marker);
      await expect(privateText).toHaveValue(marker);
    }
    const before=await page.evaluate(()=>JSON.stringify({...localStorage,...sessionStorage}));
    await page.emulateMedia({media:'print'});
    await expect(privateText).toBeHidden();
    const print=page.getByRole('region',{name:'النص الأصلي للطباعة'});
    await expect(print).toBeVisible();
    await expect(print.locator('pre')).toHaveText(original);
    await expect(print).not.toContainText(marker);
    await page.emulateMedia({media:'screen'});
    await expect(print).toBeHidden();
    if(mode==='variables')await expect(privateText).toContainText(marker);
    else await expect(privateText).toHaveValue(marker);
    expect(await page.evaluate(()=>JSON.stringify({...localStorage,...sessionStorage}))).toBe(before);
    const [download]=await Promise.all([page.waitForEvent('download'),panel.getByRole('button',{name:/نزّل النص المعدّل/}).press('Enter')]);
    expect(readFileSync(await download.path(),'utf8')).toContain(marker);
  });
}

test('original prompt print works without scripts',async({browser,baseURL})=>{
  const context=await browser.newContext({baseURL,javaScriptEnabled:false,viewport:{width:320,height:800}});
  try{
    const page=await context.newPage();
    await page.goto('/prompts/'+slug);
    await page.emulateMedia({media:'print'});
    const print=page.getByRole('region',{name:'النص الأصلي للطباعة'});
    await expect(print).toBeVisible();
    await expect(print.locator('pre')).toHaveText(original);
    await page.emulateMedia({media:'screen'});
    await expect(print).toBeHidden();
    await expect(page.getByLabel('نص البرومبت الأصلي',{exact:true})).toHaveText(original);
  }finally{await context.close();}
});
