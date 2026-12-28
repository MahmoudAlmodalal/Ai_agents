import {expect,test} from '@playwright/test';
import {readFileSync} from 'node:fs';
import {PRODUCTION_WORKSHEET_TEXT} from '../src/data/productionWorksheets';
import {PRODUCTION_WORKSHEETS,productionWorksheetPath} from '../src/lib/productionAnchors';

const worksheets=PRODUCTION_WORKSHEETS.map(item=>({...item,path:'resources/production-worksheets/'+item.artifact,href:productionWorksheetPath(item.lesson,item.id),name:'افتح قالب محاضرة '+item.lesson+' · '+item.title+': '+item.artifact}));
const quoted=(filename:string)=>'«'+filename.toUpperCase()+'»،';

test('home resolves seven authored blank worksheets without changing filters or counting a core topic',async({page})=>{
  await page.setViewportSize({width:320,height:800});
  let downloads=0;page.on('download',()=>downloads++);
  await page.goto('/');
  const open=page.getByRole('button',{name:'البحث',exact:true});
  await expect(open).toHaveAttribute('aria-keyshortcuts','Alt+/');
  await open.press('Enter');
  const field=page.getByRole('searchbox',{name:'ابحث في المواضيع',exact:true});
  const result=page.locator('#shared-resource-search-result');
  const region=page.getByRole('region',{name:'قالب محاضرة إنتاج فارغ'});
  for(const [i,item] of worksheets.entries()){
    if(i>0)await page.getByRole('button',{name:'ارجع لتعديل البحث',exact:true}).press('Enter');
    await field.fill(quoted(item.artifact));
    await expect(result).toHaveAttribute('href',item.href);
    await expect(result).toHaveAccessibleName(item.name);
    await expect(region).toContainText('مش ورقة تقييم ذاتي أو مخرج مشروع أو نتيجة اختبار');
    await expect(region).toContainText('ترقيم محاضرات الإنتاج منفصل');
    await expect(page.locator('.filter-toolbar [aria-live=polite]')).toContainText('قالب محاضرة إنتاج فارغ');
    await expect(page.locator('#topics article.topic-card')).toHaveCount(0);
    await field.press('Enter');await expect(result).toBeFocused();
  }
  const item=worksheets[6];
  const favorite=page.locator('.filter-toolbar').getByRole('button',{name:'المفضلة',exact:true,includeHidden:true});
  await favorite.press('Enter');await expect(favorite).toHaveAttribute('aria-pressed','true');
  await page.getByRole('button',{name:'ارجع لتعديل البحث',exact:true}).press('Enter');
  await field.fill(item.path);await field.press('Enter');
  await expect(result).toBeFocused();await result.press('Enter');
  await expect(page).toHaveURL(item.href);await expect(page.locator('#'+item.id)).toBeFocused();
  expect(downloads).toBe(0);
  const panel=page.locator('#'+item.id).locator('..');
  const control=panel.locator('a[download="'+item.artifact+'"]');
  await expect(panel.getByRole('textbox',{name:'قالب Markdown'})).toBeVisible();
  const template=PRODUCTION_WORKSHEET_TEXT[item.lesson];
  await expect(panel.getByRole('textbox',{name:'قالب Markdown'})).toHaveValue(template);
  const [file]=await Promise.all([page.waitForEvent('download'),control.press('Enter')]);
  expect(file.suggestedFilename()).toBe(item.artifact);
  expect(readFileSync(await file.path(),'utf8')).toBe(template);
  await page.goBack();await expect(result).toBeFocused();await expect(favorite).toHaveAttribute('aria-pressed','true');
  await page.getByRole('button',{name:'ارجع لتعديل البحث',exact:true}).press('Enter');
  await expect(field).toHaveValue(item.path);
  await field.fill('/tmp/'+item.artifact);await expect(result).toHaveCount(0);
  expect(downloads).toBe(1);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
});

for(const [route,label,role,name] of [
  ['/learn/missing-production-worksheet','اسم الدرس أو رقمه','region','دور على الدرس اللي كنت بدك تفتحه'],
  ['/templates','ابحث باسم المرجع أو اختصاره أو اسم الملف','search','بحث القوالب المرجعية'],
] as const){
  test('exact production worksheet archive paths restore the corresponding blank template from '+route,async({page})=>{
    await page.setViewportSize({width:320,height:800});
    let downloads=0;page.on('download',()=>downloads++);
    await page.goto(route);
    const field=page.getByRole('searchbox',{name:label});
    const region=page.getByRole(role,{name,exact:true});
    for(const item of worksheets){
      const result=region.getByRole('link',{name:route==='/templates'?'افتح قالب المحاضرة '+item.artifact:item.name,exact:true});
      await field.fill(item.path);
      await expect(result).toHaveAttribute('href',item.href);
      await expect(region.getByRole('status')).toContainText('قالب محاضرة إنتاج فارغ');
      await expect(region.getByRole('status')).toContainText('بدون تنزيل تلقائي');
      await field.press('Enter');await expect(result).toBeFocused();
      await result.press('Enter');await expect(page).toHaveURL(item.href);
      await expect(page.locator('#'+item.id)).toBeFocused();
      await expect(page.locator('a[download="'+item.artifact+'"]')).toHaveCount(1);
      await page.goBack();await expect(field).toHaveValue(item.path);await expect(result).toBeFocused();
      await field.fill(item.artifact+'.bak');await expect(result).toHaveCount(0);
    }
    expect(downloads).toBe(0);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
  });
}
