import {expect,test,type Page} from '@playwright/test';
const route='/learn/training-files';
const expectedCodes=['fastapi_response_boundary_lab.py','fastapi_patch_lab.py','fastapi_merged_invariant_lab.py','fastapi_dependency_lab.py','fastapi_lifespan_lab.py','fastapi_alias_contract_lab.py','fastapi_background_lab.py','fastapi_query_cardinality_lab.py','fastapi_route_order_lab.py'];
function controls(page:Page){
  const search=page.getByRole('search',{name:'بحث أسماء ملفات التدريب'});
  return {search,field:search.getByRole('searchbox'),files:search.locator('a[data-file-result]'),code:search.locator('a[data-training-code-result]')};
}
async function prepareMixed(page:Page,query='fastapi'){
  const {search,field,files,code}=controls(page);
  await field.fill(query);
  await expect(files).toHaveCount(1);
  await files.first().locator('..').locator('summary').press('Enter');
  await search.getByRole('button',{name:/^اعرض أمثلة الكود المطابقة أيضًا/}).press('Enter');
  await expect(code).toHaveCount(expectedCodes.length);
  expect(await code.evaluateAll(links=>links.map(link=>link.parentElement!.querySelector('bdi[dir=ltr].font-mono')!.textContent))).toEqual(expectedCodes);
  await expect(files.first().locator('..').locator('[data-extracted-path]')).toBeVisible();
}
for(const entryKeysAvailable of [true,false]){
for(const kind of ['download','copy-only']){
  test('fresh file directory opens unfiltered after '+kind+' keys '+entryKeysAvailable,async({page})=>{
    if(!entryKeysAvailable)await page.addInitScript(()=>Object.defineProperty(window,'navigation',{configurable:true,value:undefined}));
    await page.setViewportSize({width:320,height:800});
    await page.goto(route);
    const {search,field,files,code}=controls(page);
    await prepareMixed(page);
    const chosen=kind==='download'?files.first():code.filter({hasText:'response_model'}).first();
    const href=(await chosen.getAttribute('href'))!;
    await chosen.press('Enter');
    await expect(page).toHaveURL(href);
    await page.getByRole('button',{name:'فتح قائمة التنقل الرئيسية'}).press('Enter');
    const drawer=page.getByRole('dialog',{name:'قائمة التنقل الجانبية'});
    await expect(drawer).toBeVisible();
    await drawer.getByRole('link',{name:/فهرس أسماء ملفات التدريب/}).press('Enter');
    await expect(page).toHaveURL(route);
    await expect(field).toHaveValue('');
    await expect(files).toHaveCount(0);
    await expect(code).toHaveCount(0);
    await expect(search.locator('#training-code-results-panel')).toBeHidden();
    await expect(page.locator('[data-training-kind]')).toHaveCount(77);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
  });
}
}

for(const entryKeysAvailable of [true,false]){
  test('native Back restores the exact mixed copy-only result and download path with keys '+entryKeysAvailable,async({page})=>{
    if(!entryKeysAvailable)await page.addInitScript(()=>Object.defineProperty(window,'navigation',{configurable:true,value:undefined}));
    await page.setViewportSize({width:320,height:800});
    await page.goto(route);
    const {search,field,files,code}=controls(page);
    let downloads=0;page.on('download',()=>downloads++);
    const query='FaStApI';
    await prepareMixed(page,query);
    const chosen=code.filter({hasText:'response_model'}).first();
    await expect(chosen).toHaveAttribute('href','/learn/fastapi-backend#fastapi-response-boundary-proof');
    await chosen.press('Enter');
    await expect(page).toHaveURL('/learn/fastapi-backend#fastapi-response-boundary-proof');
    await page.goBack();
    await expect(page).toHaveURL(route);
    await expect(field).toHaveValue(query);
    await expect(files).toHaveCount(1);
    await expect(files.first().locator('..').locator('[data-extracted-path]')).toBeVisible();
    await expect(code).toHaveCount(expectedCodes.length);
    expect(await code.evaluateAll(links=>links.map(link=>link.parentElement!.querySelector('bdi[dir=ltr].font-mono')!.textContent))).toEqual(expectedCodes);
    await expect(search.getByRole('button',{name:/^أخفِ أمثلة الكود المطابقة/})).toHaveAttribute('aria-expanded','true');
    await expect(chosen).toBeFocused();
    await expect(chosen).toBeInViewport();
    expect(downloads).toBe(0);
    await page.evaluate(()=>document.documentElement.style.fontSize='32px');
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    // Legitimate recently-viewed slug is distinct from the exact mixed-case private query.
    expect(await page.evaluate(()=>JSON.parse(localStorage.getItem('engineering_guide_recently_viewed')??'[]'))).toContain('fastapi-backend');
    expect(await page.evaluate(()=>JSON.stringify([history.state,{...localStorage},{...sessionStorage}]))).not.toContain(query);
  });
}
