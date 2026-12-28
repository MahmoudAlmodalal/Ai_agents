import { expect, test } from '@playwright/test';

test.use({serviceWorkers:'block'});
const target='/learn/redis-optional-infrastructure#cache-filter-key-proof';

test('home finds a copy-only filename without the full body index and restores filter and focus',async({page})=>{
  test.setTimeout(90000);
  await page.setViewportSize({width:320,height:820});
  let indexed=0,bodyRequests=0,downloads=0;
  let release=()=>{};
  const gate=new Promise<void>(resolve=>{release=resolve;});
  await page.route('**/course-code-index.json',async route=>{
    indexed++;
    expect(new URL(route.request().url()).search).toBe('');
    await gate;
    await route.continue();
  });
  await page.route('**/_next/static/chunks/**/*.js',async route=>{
    const response=await route.fetch();
    if(response.ok()&&(await response.text()).includes('Missing authored search body:')){
      bodyRequests++;return route.abort();
    }
    try { await route.fulfill({response}); } catch(error) {
      if(!(error instanceof Error)||!error.message.includes('Route is already handled!'))throw error;
    }
  });
  page.on('download',()=>downloads++);
  try{
    await page.goto('/');
    const toggle=page.getByRole('button',{name:'البحث',exact:true});
    await expect(toggle).toHaveAttribute('aria-keyshortcuts','Alt+/');
    await toggle.press('Enter');
    const search=page.getByRole('searchbox',{name:'ابحث في المواضيع',exact:true});
    expect(indexed).toBe(0);
    expect(bodyRequests).toBe(0);
    await search.fill('cache_filter_key_lab');
    await expect.poll(()=>indexed).toBe(1);
    await expect(page.getByRole('heading',{name:'جارٍ تجهيز فهرس أسماء الكود…'})).toBeVisible();
    await expect(page.locator('#active-filter-bar')).toContainText('عدد النتائج غير مؤكّد');
    await expect(page.getByText('لم نعثر على نتائج مطابقة',{exact:true})).toHaveCount(0);
    release();
    const grid=page.getByRole('group',{name:'المواضيع',exact:true});
    const result=grid.locator('a[href="'+target+'"]');
    await expect(result).toBeVisible();
    await expect(result).toHaveAccessibleDescription(/مش ملفات تنزيل/);
    await expect(grid.locator('article.topic-card')).toHaveCount(1);
    await expect(page.locator('#active-filter-bar')).toContainText('بحث باسم كود داخل الشرح');
    expect(bodyRequests).toBe(0);
    const type=page.getByRole('group',{name:'تصفية حسب نوع المحتوى'}).getByRole('button',{name:'مخططات',exact:true});
    await type.press('Enter');
    await expect(result).toHaveCount(0);
    await page.getByRole('button',{name:'اعرض النتائج بدون فلتر نوع المحتوى',exact:true}).press('Enter');
    await expect(result).toBeVisible();
    await expect(type).toHaveAttribute('aria-pressed','false');
    await expect(search).toHaveValue('cache_filter_key_lab');
    await result.press('Enter');
    await expect(page).toHaveURL(target);
    await expect(page.locator('#cache-filter-key-proof')).toBeFocused();
    await page.goBack();
    await expect(result).toBeFocused();
    // The mobile search panel can be collapsed on Back; reopening it must
    // show the restored query without disturbing the previous result.
    if(!await search.isVisible())await toggle.press('Enter');
    await expect(search).toHaveValue('cache_filter_key_lab');
    expect(bodyRequests).toBe(0);
    expect(downloads).toBe(0);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
  }finally{
    release();
    // Drain the in-flight intercepted chunks before Playwright disposes the page.
    await page.unrouteAll({behavior:'wait'});
  }
});

test('home reports code index failure separately and retries without putting the query in the URL',async({page})=>{
  test.setTimeout(90000);
  await page.setViewportSize({width:320,height:820});
  let attempts=0;
  await page.route('**/course-code-index.json',async route=>{
    attempts++;
    expect(new URL(route.request().url()).search).toBe('');
    if(attempts===1)await route.abort();
    else await route.continue();
  });
  await page.goto('/');
  const toggle=page.getByRole('button',{name:'البحث',exact:true});
  await expect(toggle).toHaveAttribute('aria-keyshortcuts','Alt+/');
  await toggle.press('Enter');
  const search=page.getByRole('searchbox',{name:'ابحث في المواضيع',exact:true});
  await search.fill('cache_filter_key_lab.py');
  await expect(page.getByRole('status').filter({hasText:'تعذّر تحميل فهرس أسماء الكود. البحث النصي ممكن يلاقي درسًا، لكن نتيجة البحث باسم الكود غير مؤكّدة.'})).toBeVisible();
  await expect(page.locator('#topics a[href="'+target+'"]')).toHaveCount(0);
  await page.getByRole('button',{name:'أعد تحميل فهرس أسماء الكود'}).press('Enter');
  await expect(page.locator('#topics a[href="'+target+'"]')).toBeVisible();
  expect(attempts).toBe(2);
  await expect(search).toHaveValue('cache_filter_key_lab.py');
  await expect(page).toHaveURL('/');
});

test('new README Node examples resolve by partial names on the home catalog, with exact return focus',async({page})=>{
  test.setTimeout(90000);
  await page.setViewportSize({width:320,height:820});
  let downloads=0;const indexRequests:string[]=[];
  page.on('download',()=>downloads++);
  page.on('request',request=>{if(new URL(request.url()).pathname==='/course-code-index.json')indexRequests.push(new URL(request.url()).search);});
  const cases=[
    {query:'json_id_precision_lab',filename:'json_id_precision_lab.mjs',href:'/learn/backend-architecture-api-contracts#api-json-id-precision-proof'},
    {query:'empty_loop_lab.m',filename:'empty_loop_lab.mjs',href:'/learn/full-stack-journey-testing#test-empty-loop-proof'},
  ];
  await page.goto('/');
  const toggle=page.getByRole('button',{name:'البحث',exact:true});
  await expect(toggle).toHaveAttribute('aria-keyshortcuts','Alt+/');
  await toggle.press('Enter');
  const search=page.getByRole('searchbox',{name:'ابحث في المواضيع',exact:true});
  const grid=page.getByRole('group',{name:'المواضيع',exact:true});
  for(const item of cases){
    await search.fill(item.query);
    const link=grid.locator('a[href="'+item.href+'"]');
    await expect(link).toHaveCount(1);
    await expect(link).toHaveAccessibleDescription(/مش ملفات تنزيل/);
    await expect(grid.locator('article.topic-card')).toHaveCount(1);
    await expect(link).toContainText(item.filename);
    await link.press('Enter');
    await expect(page).toHaveURL(item.href);
    await expect(page.locator('#'+item.href.split('#')[1])).toBeFocused();
    await page.goBack();
    await expect(link).toBeFocused();
    if(!await search.isVisible())await toggle.press('Enter');
    await expect(search).toHaveValue(item.query);
  }
  expect(indexRequests.length).toBeGreaterThan(0);
  expect(indexRequests.every(query=>query==='')).toBe(true);
  expect(downloads).toBe(0);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
});
