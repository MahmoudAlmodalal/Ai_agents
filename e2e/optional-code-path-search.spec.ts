import {expect,test} from '@playwright/test';

const examples=[
  {slug:'nextjs-app-router',anchor:'next-template-boundary-proof',path:'app/layout-lab/template.jsx'},
  {slug:'vercel-frontend-deployment',anchor:'next-server-render-env-proof',path:'app/render-dynamic-lab/page.jsx'},
] as const;
const href=(item:typeof examples[number])=>'/learn/'+item.slug+'#'+item.anchor;

test('exact authored Next optional paths resolve from both search screens, not native downloads or guessed paths',async({page})=>{
  await page.setViewportSize({width:320,height:800});
  let downloads=0;page.on('download',()=>downloads++);
  for(const item of examples){
    await page.goto('/learn/training-files');
    const training=page.getByRole('search',{name:'بحث أسماء ملفات التدريب'});
    const field=training.getByRole('searchbox'),result=training.locator('a[data-training-code-result]');
    await field.fill(item.path);
    await expect(result).toHaveCount(1);
    await expect(result).toHaveAttribute('href',href(item));
    await expect(training).toContainText('مش ملفات تنزيل ولا مسارات على جهازك');
    await expect(training.locator('[data-file-result]')).toHaveCount(0);
    await field.press('Enter');await expect(result).toBeFocused();
    await result.press('Enter');await expect(page).toHaveURL(href(item));
    await expect(page.locator('#'+item.anchor)).toBeFocused();
    await expect(page.locator('#'+item.anchor).locator('..').locator('.code-header .code-lang')).toContainText(item.path);
    const lab=page.locator('#'+item.anchor).locator('..');
    // A separate rubric worksheet can be attached here; it is not the code.
    await expect(lab.locator('a[download="'+item.path+'"],a[download="'+item.path.split('/').at(-1)+'"]')).toHaveCount(0);
    await page.goBack();await expect(field).toHaveValue(item.path);await expect(result).toBeFocused();
    await page.goto('/learn/examples');
    const search=page.getByRole('search',{name:'بحث أمثلة وأقسام الشرح'}),q=search.getByRole('searchbox'),hit=search.locator('a[data-example-result]');
    for(const query of [item.path,'“'+item.path.toUpperCase()+'”']){
      await q.fill(query);await expect(hit).toHaveCount(1);
      await expect(hit).toHaveAttribute('href',href(item));
      await expect(search.locator('[data-example-code-filename]').filter({hasText:item.path})).toBeVisible();
      await expect(search).toContainText('ليس رابط تنزيل');
    }
    for(const invalid of ['src/'+item.path,'./'+item.path,'/tmp/'+item.path,item.path+'.bak','https://other.invalid/'+item.path,'app/page.jsx']){
      await q.fill(invalid);await expect(hit).toHaveCount(0);
    }
    await q.fill(item.path);await q.press('Enter');await expect(hit).toBeFocused();await hit.press('Enter');
    await expect(page.locator('#'+item.anchor)).toBeFocused();
    await page.goBack();await expect(q).toHaveValue(item.path);await expect(hit).toBeFocused();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
  }
  expect(downloads).toBe(0);
});

for(const javaScriptEnabled of [true,false]){
  test('both exact optional paths are visible in native indexes and preserve material kind scripts '+javaScriptEnabled,async({browser,baseURL})=>{
    const ctx=await browser.newContext({baseURL,javaScriptEnabled,viewport:{width:320,height:800}});
    try{
      const page=await ctx.newPage();await page.goto('/learn/examples');
      for(const item of examples){
        const link=page.locator('a[data-authored-example="'+item.slug+'#'+item.anchor+'"]');
        await expect(link.locator('..').locator('bdi[data-example-code-filename]').filter({hasText:item.path})).toBeVisible();
        await expect(link.locator('..')).toContainText('ليس رابط تنزيل');
        await link.press('Enter');await expect(page.locator('#'+item.anchor)).toBeFocused();
        const local=page.locator('#reader-example-index-link-'+item.anchor);
        const hint=page.locator('#reader-example-hint-'+item.anchor);
        await page.getByRole('link',{name:'ارجع لنفس المثال في فهرس الدرس',exact:true}).and(page.locator('a[href="#reader-example-index-link-'+item.anchor+'"]')).press('Enter');
        await expect(local).toBeFocused();
        await expect(hint.locator('[data-example-code-filename]').filter({hasText:item.path})).toHaveAttribute('dir','ltr');
        await expect(hint.locator('[data-example-hint-kind="copy"]')).toBeVisible();
        expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
        await page.goto('/learn/examples');
      }
    }finally{await ctx.close();}
  });
}

test('saved path lookup requires the actual cached header, even when current catalog knows it',async({page,context})=>{
  await page.setViewportSize({width:320,height:800});
  for(const item of examples){
    await page.goto('/learn/'+item.slug);
    await expect.poll(()=>page.evaluate(()=>Boolean(navigator.serviceWorker?.controller)),{timeout:20000}).toBe(true);
    await page.getByRole('button',{name:'حفظ للمطالعة بدون إنترنت',exact:true}).click();
    const saved=page.getByRole('button',{name:'إزالة النسخة المحفوظة بدون إنترنت',exact:true});
    const error=page.locator('[aria-label="أدوات قراءة الموضوع"]').getByRole('alert');
    await expect(saved.or(error)).toBeVisible({timeout:90000});if(await error.isVisible())throw Error(await error.innerText());
  }
  await page.goto('/saved');
  const search=page.getByRole('searchbox',{name:'ابحث في الدروس المحفوظة'});
  const first=examples[0];
  await search.fill(first.path);
  await page.getByRole('button',{name:'ابحث عنه كاسم في رأس الكود',exact:true}).press('Enter');
  await expect(search).toHaveValue('code: '+first.path);
  await expect(page.locator('#saved-lesson-'+first.slug).locator('..')).toContainText(first.path);
  await context.addInitScript(()=>Object.defineProperty(navigator,'onLine',{configurable:true,value:false}));
  await context.setOffline(true);
  const cdp=await context.newCDPSession(page);await cdp.send('Network.enable');await cdp.send('Network.setCacheDisabled',{cacheDisabled:true});
  expect((await page.reload())?.fromServiceWorker()).toBe(true);
  for(const item of examples){
    await search.fill('كود: “'+item.path.toUpperCase()+'”');
    const result=page.locator('a[data-saved-offline-example-slug="'+item.slug+'"][href="'+href(item)+'"]');
    await expect(result).toHaveCount(1);
    await expect(page.locator('button[data-saved-training-download]')).toHaveCount(0);
    await search.press('Enter');await expect(result).toBeFocused();
    const [response]=await Promise.all([page.waitForResponse(r=>r.request().isNavigationRequest()&&new URL(r.url()).pathname==='/learn/'+item.slug),result.press('Enter')]);
    expect(response.fromServiceWorker()).toBe(true);await expect(page.locator('#'+item.anchor)).toBeFocused();
    await page.goBack();await expect(search).toHaveValue('كود: “'+item.path.toUpperCase()+'”');
    await expect(result).toBeFocused();
  }
  // Remove only the optional path from the genuine locally cached header,
  // preserving the original simple name. The current site still knows it.
  await page.evaluate(async item=>{
    const index=await caches.open('ai-agents-topic-index-v2');
    const pointer=await index.match(new URL('/__ai_agents_offline_v2__/topics/'+encodeURIComponent(item.slug),location.origin).href);
    if(!pointer)throw Error('saved fixture missing');
    const {cacheName}=await pointer.json();
    const cache=await caches.open(cacheName),url=new URL('/learn/'+item.slug,location.origin).href;
    const html=await(await cache.match(url))!.text();
    const label='<span class="code-lang">Next.js JSX · template.jsx · '+item.path+' · optional extension</span>';
    const changed=html.replace(label,label.replace(' · '+item.path,''));
    if(html===changed)throw Error('fixture header not found');
    await cache.put(url,new Response(changed,{headers:{'Content-Type':'text/html; charset=utf-8'}}));
  },first);
  expect((await page.reload())?.fromServiceWorker()).toBe(true);
  const result=page.locator('a[data-saved-offline-example-slug="'+first.slug+'"][href="'+href(first)+'"]');
  await search.fill('code: '+first.path);await expect(result).toHaveCount(0);
  await search.fill('code: template.jsx');await expect(result).toHaveCount(1);
  await search.fill('code: src/'+first.path);await expect(result).toHaveCount(0);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
});
