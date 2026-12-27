import {expect,test} from '@playwright/test';

const route='/learn/training-files';
const name='read_revalidation_lab.mjs';
const target='/learn/frontend-backend-integration#api-read-revalidation-proof';

test('exact or partial public code-header name offers a direct separate result, not a download, and restores Back',async({page})=>{
  await page.setViewportSize({width:320,height:800});
  let downloads=0;page.on('download',()=>downloads++);
  await page.goto(route);
  const search=page.getByRole('search',{name:'بحث أسماء ملفات التدريب'});
  const field=search.getByRole('searchbox'),status=search.getByRole('status');
  const code=search.locator('a[data-training-code-result]'),files=search.locator('a[data-file-result]');
  for(const query of [name,'«READ_REVALIDATION_LAB.MJS»،','read_revalidation','read_revalidation_lab.m']){
    await field.fill(query);
    await expect(status).toContainText('لا يوجد ملف تنزيل مطابق في الفهرس');
    await expect(status).toContainText('أسماء رؤوس الكود المطابقة: 1');
    await expect(code).toHaveCount(1);await expect(files).toHaveCount(0);
    await expect(code).toHaveAttribute('href',target);await expect(code).not.toHaveAttribute('download');
    await expect(code.locator('..')).toContainText(name);
    await expect(search).toContainText('مش ملفات تنزيل ولا مسارات على جهازك');
    expect((await code.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await field.press('Enter');await expect(code).toBeFocused();await expect(page).toHaveURL(route);
    await code.press('Enter');await expect(page).toHaveURL(target);
    const heading=page.locator('#api-read-revalidation-proof');await expect(heading).toBeFocused();
    await expect(heading.locator('..').locator('.code-header .code-lang')).toContainText(name);
    await expect(heading.locator('..').locator('a[download="'+name+'"]')).toHaveCount(0);
    await page.goBack();await expect(page).toHaveURL(route);await expect(field).toHaveValue(query);await expect(code).toBeFocused();
    await code.press('Escape');await expect(field).toBeFocused();
  }
  for(const query of ['folder/'+name,'/tmp/'+name,'https://foreign.invalid/'+name,name+'.bak','folder/read_revalidation','unlisted_revalidation_lab']){
    await field.fill(query);await expect(code).toHaveCount(0);await expect(files).toHaveCount(0);
    await expect(status).toHaveText('ما لقينا اسم ملف مطابق في فهرس التدريب.');
    await field.press('Enter');await expect(field).toBeFocused();await expect(page).toHaveURL(route);
  }
  for(const [query,expectedHref] of [['quantity_lab.py','/learn/python-backend-foundation#python-type-hints-lab'],['runbook.md','/learn/production/19#incident-runbook-worksheet']] as const){
    await field.fill(query);await expect(code).toHaveCount(0);await expect(files).toHaveCount(1);
    await expect(status).toContainText('مطابقة اسم الملف');
    if(query==='quantity_lab.py')await expect(files).toHaveAttribute('href',expectedHref);
  }
  await field.fill(name);await field.press('Escape');await expect(field).toHaveValue('');await expect(code).toHaveCount(0);
  expect(downloads).toBe(0);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
  expect(await page.evaluate(()=>Object.keys(localStorage).some(key=>localStorage.getItem(key)?.includes('read_revalidation_lab')))).toBe(false);
});

test('the native training directory always links to the scriptless code header directory',async({browser,baseURL})=>{
  const context=await browser.newContext({baseURL,javaScriptEnabled:false,viewport:{width:320,height:800}});
  try{
    const page=await context.newPage();await page.goto(route);
    const link=page.getByRole('link',{name:'فهرس أمثلة الشرح وأسماء الكود للنسخ',exact:true});
    await expect(link).toHaveAttribute('href','/learn/examples');
    expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await link.press('Enter');await expect(page).toHaveURL('/learn/examples');
    const indexed=page.locator('a[data-authored-example="frontend-backend-integration#api-read-revalidation-proof"]');
    await expect(indexed.locator('..')).toContainText(name);
    await indexed.press('Enter');await expect(page).toHaveURL(target);
    await expect(page.locator('#api-read-revalidation-proof')).toBeFocused();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
  }finally{await context.close();}
});
