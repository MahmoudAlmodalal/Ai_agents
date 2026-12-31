import {expect,test,type Page} from '@playwright/test';
import {expectReaderNavigation} from './support/reader-navigation';

const route='/learn/examples';
const query='cache_shared_miss_lab.py';
const resultKey='redis-optional-infrastructure#cache-shared-miss-proof';
const staticKey='postgresql-database-setup#postgres-not-valid-proof';
function controls(page:Page){
  const search=page.getByRole('search',{name:'بحث أمثلة وأقسام الشرح'});
  return {search,field:search.getByRole('searchbox'),
    code:search.getByRole('button',{name:'فقط العناوين اللي فيها اسم ملف كود'}),
    practice:search.getByRole('button',{name:'فقط التجارب الإضافية المصنّفة ببيئة تشغيل'}),
    group:search.getByRole('combobox',{name:'مجموعة التجارب الإضافية'})};
}
async function filter(page:Page){
  const {field,code,practice,group}=controls(page);
  await field.fill(query);
  await code.press('Enter');
  await practice.press('Enter');
  await group.selectOption('cache');
}
for(const entryKeysAvailable of [true,false]){
for(const kind of ['result','static']){
  test('fresh example directory opens unfiltered after '+kind+' keys '+entryKeysAvailable,async({page})=>{
    if(!entryKeysAvailable)await page.addInitScript(()=>Object.defineProperty(window,'navigation',{configurable:true,value:undefined}));
    await page.setViewportSize({width:320,height:800});
    await page.goto(route);
    const {search,field,code,practice,group}=controls(page);
    await filter(page);
    const link=kind==='result'?search.locator('a[data-example-result="'+resultKey+'"]'):page.locator('a[data-postgres-practice="'+staticKey+'"]');
    await expectReaderNavigation(page,'/learn/'+(kind==='result'?resultKey:staticKey),()=>link.press('Enter'));
    await page.getByRole('button',{name:'فتح قائمة التنقل الرئيسية'}).press('Enter');
    const drawer=page.getByRole('dialog',{name:'قائمة التنقل الجانبية'});
    await expect(drawer).toBeVisible();
    await drawer.getByRole('link',{name:/فهرس أمثلة وأقسام الشرح/}).press('Enter');
    await expect(page).toHaveURL(route);
    await expect(field).toHaveValue('');
    await expect(code).toHaveAttribute('aria-pressed','false');
    await expect(practice).toHaveAttribute('aria-pressed','false');
    await expect(group).toHaveValue('');
    await expect(search.locator('a[data-example-result]')).toHaveCount(0);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
  });
}
}

for(const entryKeysAvailable of [true,false]){
  test('native Back restores original static link, query and all filter values with entry keys '+entryKeysAvailable,async({page})=>{
    if(!entryKeysAvailable)await page.addInitScript(()=>Object.defineProperty(window,'navigation',{configurable:true,value:undefined}));
    await page.setViewportSize({width:320,height:800});
    await page.goto(route);
    const {search,field,code,practice,group}=controls(page);
    await filter(page);
    await page.getByRole('navigation',{name:'نطاقات أرقام المواضيع'}).getByRole('link',{name:'31–40',exact:true}).press('Enter');
    const origin=route+'#examples-range-31';
    await expect(page).toHaveURL(origin);
    const original=page.locator('a[data-authored-example="'+staticKey+'"]');
    const result=search.locator('a[data-example-result="'+resultKey+'"]');
    await expect(result).toHaveCount(1);
    await expectReaderNavigation(page,'/learn/'+staticKey,()=>original.press('Enter'));
    await page.goBack();
    await expect(page).toHaveURL(origin);
    await expect(field).toHaveValue(query);
    await expect(code).toHaveAttribute('aria-pressed','true');
    await expect(practice).toHaveAttribute('aria-pressed','true');
    await expect(group).toHaveValue('cache');
    await expect(original).toBeFocused();
    await expect(result).not.toBeFocused();
    await page.evaluate(()=>document.documentElement.style.fontSize='32px');
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    expect(await page.evaluate(()=>JSON.stringify([history.state,{...localStorage},{...sessionStorage}]))).not.toContain(query);
  });
}
