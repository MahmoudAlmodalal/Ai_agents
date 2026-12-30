import {expect,test} from '@playwright/test';

const route='/learn/rubric-worksheets';
const cases=[
  {query:'موضوع ٣٨',selector:'a[data-rubric-result="python-backend-foundation"]',href:'/learn/python-backend-foundation#reader-rubric'},
  {query:'محاضرة ١٦',selector:'a[data-production-worksheet-result="16"]',href:'/learn/production/16#ai-evaluation-worksheet'},
] as const;

for(const entryKeysAvailable of [true,false]){
for(const {query,selector,href} of cases){
  test('fresh rubric directory navigation does not restore obsolete search: '+query+' keys '+entryKeysAvailable,async({page})=>{
    if(!entryKeysAvailable)await page.addInitScript(()=>Object.defineProperty(window,'navigation',{configurable:true,value:undefined}));
    await page.setViewportSize({width:320,height:800});
    await page.goto(route);
    const search=page.getByRole('search',{name:'بحث أوراق دليل التقييم'});
    const field=search.getByRole('searchbox');
    const result=search.locator(selector);
    await field.fill(query);
    await field.press('Enter');
    await expect(result).toBeFocused();
    await result.press('Enter');
    await expect(page).toHaveURL(href);
    await page.getByRole('button',{name:'فتح قائمة التنقل الرئيسية'}).press('Enter');
    const drawer=page.getByRole('dialog',{name:'قائمة التنقل الجانبية'});
    await expect(drawer).toBeVisible();
    await drawer.getByRole('link',{name:/فهرس أوراق دليل التقييم/}).press('Enter');
    await expect(page).toHaveURL(route);
    await expect(field).toBeVisible();
    await expect(field).toHaveValue('');
    await expect(page.locator('[data-rubric-topic]')).toHaveCount(58);
    await expect(search.getByRole('list',{name:'نتائج بحث أوراق التقييم'})).toHaveCount(0);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
  });
}
}

for(const entryKeysAvailable of [true,false]){
  test('native Back restores exact print result and disclosure state with entry keys '+entryKeysAvailable,async({page})=>{
    if(!entryKeysAvailable)await page.addInitScript(()=>Object.defineProperty(window,'navigation',{configurable:true,value:undefined}));
    await page.setViewportSize({width:320,height:800});
    await page.goto(route);
    const search=page.getByRole('search',{name:'بحث أوراق دليل التقييم'});
    const field=search.getByRole('searchbox');
    const query='موضوع ٣٨';
    await field.fill(query);
    const row=search.locator('[data-rubric-result="python-backend-foundation"]').locator('..');
    const paths=row.locator('details');
    await expect(paths).not.toHaveAttribute('open','');
    await paths.locator('summary').press('Enter');
    await expect(paths).toHaveAttribute('open','');
    const print=search.locator('a[data-rubric-print-result="python-backend-foundation"]');
    await print.press('Enter');
    await expect(page).toHaveURL('/learn/python-backend-foundation#reader-rubric-print');
    await page.goBack();
    await expect(page).toHaveURL(route);
    await expect(field).toHaveValue(query);
    await expect(print).toBeFocused();
    await expect(paths).toHaveAttribute('open','');
    await page.evaluate(()=>document.documentElement.style.fontSize='32px');
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    expect(await page.evaluate(()=>JSON.stringify([history.state,{...localStorage},{...sessionStorage}]))).not.toContain(query);
  });
}
