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
    const recovery=search.getByRole('link',{name:'فهرس أمثلة الشرح',exact:true});
    await field.press('Enter');await expect(recovery).toBeFocused();await expect(page).toHaveURL(route);
    await recovery.press('Escape');await expect(field).toBeFocused();await expect(field).toHaveValue(query);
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

test('mixed partial filename search exposes separate copy-only matches without hiding actual downloads, and restores both result groups',async({page})=>{
  await page.setViewportSize({width:320,height:800});
  let downloads=0;page.on('download',()=>downloads++);
  await page.goto(route);
  const search=page.getByRole('search',{name:'بحث أسماء ملفات التدريب'});
  const field=search.getByRole('searchbox'),status=search.getByRole('status');
  const files=search.locator('a[data-file-result]'),code=search.locator('a[data-training-code-result]');
  const panel=search.locator('#training-code-results-panel');
  const show=search.getByRole('button',{name:/^اعرض أمثلة الكود المطابقة أيضًا/});
  const hide=search.getByRole('button',{name:/^أخفِ أمثلة الكود المطابقة/});
  const nativeCount=await page.locator('[data-training-kind]').count();
  const expectedCodes=['fastapi_response_boundary_lab.py','fastapi_patch_lab.py','fastapi_merged_invariant_lab.py','fastapi_dependency_lab.py','fastapi_lifespan_lab.py','fastapi_alias_contract_lab.py','fastapi_background_lab.py','fastapi_query_cardinality_lab.py','fastapi_route_order_lab.py'];
  await field.fill('fastapi');
  await expect(files).toHaveCount(1);
  await expect(files.first()).toContainText('fastapi_contract_lab.py');
  await expect(status).toContainText('أسماء ملفات مطابقة: 1');
  await expect(status).toContainText('أمثلة كود إضافية مطابقة للنسخ: 9');
  await expect(show).toHaveAttribute('aria-expanded','false');
  await expect(show).toHaveAttribute('aria-controls','training-code-results-panel');
  await expect(panel).toBeHidden();
  await expect(code).toHaveCount(0);
  const path=files.first().locator('..').locator('summary');
  const extracted=files.first().locator('..').locator('[data-extracted-path]');
  await path.press('Enter');
  await expect(extracted).toBeVisible();
  await show.press('Enter');
  await expect(hide).toBeFocused();
  await expect(hide).toHaveAttribute('aria-expanded','true');
  await expect(panel).toBeVisible();
  await expect(code).toHaveCount(expectedCodes.length);
  expect(await code.evaluateAll(links=>links.map(link=>link.parentElement!.querySelector('bdi[dir=ltr].font-mono')!.textContent))).toEqual(expectedCodes);
  await expect(files).toHaveCount(1);
  await expect(extracted).toBeVisible();
  await expect(page.locator('[data-training-kind]')).toHaveCount(nativeCount);
  const chosen=code.filter({hasText:'response_model'}).first();
  await expect(chosen).toHaveAttribute('href','/learn/fastapi-backend#fastapi-response-boundary-proof');
  await expect(chosen).toHaveAccessibleDescription(/FastAPI · Pydantic v2 · TestClient/);
  await expect(chosen).not.toHaveAttribute('download');
  // A native hit remains the first keyboard result.
  await field.press('Enter');await expect(files.first()).toBeFocused();
  await chosen.press('Enter');
  await expect(page).toHaveURL('/learn/fastapi-backend#fastapi-response-boundary-proof');
  await expect(page.locator('#fastapi-response-boundary-proof')).toBeFocused();
  await page.goBack();
  await expect(field).toHaveValue('fastapi');
  await expect(hide).toHaveAttribute('aria-expanded','true');
  await expect(chosen).toBeFocused();
  await expect(extracted).toBeVisible();

  const saved=chosen.locator('..').locator('a[data-training-code-saved-result]');
  await saved.press('Enter');
  await expect(page).toHaveURL(/\/saved#/);
  await page.goBack();
  await expect(saved).toBeFocused();
  await expect(hide).toHaveAttribute('aria-expanded','true');
  await expect(extracted).toBeVisible();
  await files.first().press('Enter');
  await expect(page).toHaveURL('/learn/fastapi-backend#fastapi-strict-contract-proof');
  await page.goBack();
  await expect(files.first()).toBeFocused();
  await expect(hide).toHaveAttribute('aria-expanded','true');
  await expect(extracted).toBeVisible();

  for(const width of [320,1280]){
    await page.setViewportSize({width,height:800});
    await page.evaluate(()=>document.documentElement.style.setProperty('font-size','32px','important'));
    const box=(await hide.boundingBox())!;
    expect(box.height).toBeGreaterThanOrEqual(44);
    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.x+box.width).toBeLessThanOrEqual(width+.1);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(width);
  }
  await hide.press('Enter');
  await expect(show).toBeFocused();
  await expect(panel).toBeHidden();
  await expect(extracted).toBeVisible();
  await expect(files).toHaveCount(1);
  await field.fill('postgres');
  await expect(status).toContainText('لا يوجد ملف تنزيل مطابق في الفهرس');
  await expect(panel).toBeVisible();
  const postgresCodes=['postgres_resource_overlap_lab.mjs','postgres_unique_null_lab.mjs','postgres_schema_resolution_lab.mjs','postgres_normalized_unique_lab.mjs','postgres_active_unique_lab.mjs','postgres_not_valid_lab.mjs','postgres_identity_gap_lab.mjs','postgres_deferred_fk_lab.mjs','postgres_conflict_mapping_lab.mjs','postgres_revision_upsert_lab.mjs','postgres_update_join_lab.mjs','postgres_running_total_lab.mjs'];
  await expect(code).toHaveCount(postgresCodes.length);
  expect((await code.evaluateAll(links=>links.map(link=>link.parentElement!.querySelector('bdi[dir=ltr].font-mono')!.textContent))).sort()).toEqual(postgresCodes.sort());
  await expect(show).toHaveCount(0);
  const overlap=search.locator('a[data-training-code-result][href="/learn/relational-erd-design#erd-postgres-overlap-proof"]');
  await expect(overlap).toBeVisible();
  await expect(overlap.locator('..').locator('bdi[dir=ltr].font-mono')).toHaveText('postgres_resource_overlap_lab.mjs');
  const mapping=search.locator('a[data-training-code-result][href="/learn/services-selectors#postgres-conflict-mapping-proof"]');
  await expect(mapping).toBeVisible();
  await expect(mapping.locator('..').locator('bdi[dir=ltr].font-mono')).toHaveText('postgres_conflict_mapping_lab.mjs');
  await field.fill('fastapi');
  await expect(show).toHaveAttribute('aria-expanded','false');
  await expect(code).toHaveCount(0);
  await field.fill('fastapi_contract_lab.py');
  await expect(status).toHaveText('مطابقة اسم الملف: 1');
  await expect(show).toHaveCount(0);
  await expect(code).toHaveCount(0);
  await field.fill('/tmp/private-fixture/fastapi_contract_lab.py');
  await expect(status).toHaveText('ما لقينا اسم ملف مطابق في فهرس التدريب.');
  await expect(files).toHaveCount(0);
  await expect(code).toHaveCount(0);
  expect(downloads).toBe(0);
});

test('the code result directory link restores the search, open paths and visible code results on Back',async({page,context})=>{
  await page.setViewportSize({width:320,height:800});
  await page.goto(route);
  const search=page.getByRole('search',{name:'بحث أسماء ملفات التدريب'});
  const field=search.getByRole('searchbox');
  const directory=search.getByRole('link',{name:'فهرس أمثلة الشرح',exact:true});
  const files=search.locator('a[data-file-result]'),code=search.locator('a[data-training-code-result]');
  let downloads=0;page.on('download',()=>downloads++);
  for(const query of [name,'fastapi']){
    await field.fill(query);
    const mixed=query==='fastapi';
    if(mixed){
      await expect(files).toHaveCount(1);
      await files.first().locator('..').locator('summary').press('Enter');
      await search.getByRole('button',{name:/^اعرض أمثلة الكود المطابقة أيضًا/}).press('Enter');
      await expect(code).toHaveCount(9);
      await expect(files.first().locator('..').locator('[data-extracted-path]')).toBeVisible();
    }else{
      await expect(files).toHaveCount(0);
      await expect(code).toHaveCount(1);
    }
    await expect(directory).toHaveAttribute('href','/learn/examples');
    expect((await directory.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await directory.press('Enter');
    await expect(page).toHaveURL('/learn/examples');
    await expect(page.getByRole('searchbox')).toHaveValue('');
    await page.goBack();
    await expect(page).toHaveURL(route);
    await expect(field).toHaveValue(query);
    await expect(directory).toBeFocused();
    await expect(directory).toBeInViewport();
    await expect(code).toHaveCount(mixed?9:1);
    if(mixed){
      await expect(search.getByRole('button',{name:/^أخفِ أمثلة الكود المطابقة/})).toHaveAttribute('aria-expanded','true');
      await expect(files.first().locator('..').locator('[data-extracted-path]')).toBeVisible();
    }
    await directory.press('Escape');
    await expect(field).toBeFocused();
    await expect(field).toHaveValue(query);
  }
  await page.evaluate(()=>document.documentElement.style.fontSize='32px');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
  expect(await page.evaluate(()=>JSON.stringify({...localStorage,...sessionStorage}))).not.toContain(name);
  const fresh=await context.newPage();
  await fresh.goto(route);await expect(fresh.getByRole('searchbox')).toHaveValue('');
  await fresh.close();
  expect(downloads).toBe(0);
});
