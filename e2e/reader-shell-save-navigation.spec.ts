import {expect,test,type Page} from '@playwright/test';
const slug='full-stack-journey-testing';

async function searchCatalog(page:Page){
  await page.setViewportSize({width:320,height:800});
  await page.goto('/');
  await expect.poll(()=>page.evaluate(()=>Boolean(navigator.serviceWorker?.controller)),{timeout:20000}).toBe(true);
  await page.getByRole('button',{name:'البحث',exact:true}).press('Enter');
  const field=page.getByRole('searchbox',{name:'ابحث في المواضيع',exact:true});
  await field.fill(slug);
  return field;
}
async function verifySameDocument(page:Page){
  await expect(page).toHaveURL('/learn/'+slug);
  expect(await page.evaluate(()=>Reflect.get(window,'__shellReaderTestMarker'))).toBe('original-home-document');
}
for(const method of ['title','preview'] as const){
  test(`same-build home ${method} navigation can save the reader without reloading or losing catalog return`,async({page,context})=>{
    const field=await searchCatalog(page);
    const trigger=page.locator('[data-catalog-result="'+slug+':'+method+'"]');
    await expect(trigger).toBeVisible();
    await page.evaluate(()=>Reflect.set(window,'__shellReaderTestMarker','original-home-document'));
    await trigger.press('Enter');
    if(method==='preview'){
      const link=page.getByRole('dialog').getByRole('link',{name:'قراءة الموضوع كاملاً',exact:true});
      await expect(link).toBeVisible();await link.press('Enter');
    }
    await verifySameDocument(page);
    const version=await page.locator('[data-offline-content-version]').getAttribute('data-offline-content-version');
    const save=page.getByRole('button',{name:'حفظ للمطالعة بدون إنترنت',exact:true});
    await expect(save).toBeEnabled();await save.press('Enter');
    await expect(page.getByRole('button',{name:'إزالة النسخة المحفوظة بدون إنترنت',exact:true})).toBeVisible({timeout:60000});
    await page.goBack();await expect(page).toHaveURL('/');
    await expect(trigger).toBeFocused();
    await page.getByRole('button',{name:'البحث',exact:true}).press('Enter');
    await expect(field).toHaveValue(slug);
    // A real disconnected document must come from the committed reader bundle.
    await trigger.press('Enter');
    if(method==='preview')await page.getByRole('dialog').getByRole('link',{name:'قراءة الموضوع كاملاً',exact:true}).press('Enter');
    await expect(page).toHaveURL('/learn/'+slug);
    const cdp=await context.newCDPSession(page);
    await cdp.send('Network.enable');await cdp.send('Network.setCacheDisabled',{cacheDisabled:true});
    await context.setOffline(true);
    expect((await page.reload())?.fromServiceWorker()).toBe(true);
    await expect(page.locator('[data-offline-content-version]')).toHaveAttribute('data-offline-content-version',version!);
    await expect(page.getByRole('main').getByRole('heading',{level:1})).toBeVisible();
    await context.setOffline(false);
  });
}
test('the same-build shell proof does not accept an arbitrary missing asset',async({page})=>{
  await searchCatalog(page);
  const title=page.locator('a[data-catalog-result="'+slug+':title"]');await expect(title).toBeVisible();
  await page.evaluate(()=>Reflect.set(window,'__shellReaderTestMarker','original-home-document'));
  await title.press('Enter');await verifySameDocument(page);
  await page.evaluate(()=>{
    const url=new URL(location.href);
    url.searchParams.set('offline-test-loaded-asset','/_next/static/chunks/old-build.js');
    history.replaceState(history.state,'',url.href);
  });
  await page.getByRole('button',{name:'حفظ للمطالعة بدون إنترنت',exact:true}).press('Enter');
  const tools=page.getByRole('group',{name:'أدوات قراءة الموضوع',exact:true});
  await expect(tools.getByRole('alert')).toContainText('تعذّر التأكد من تطابق ملفات الدرس المفتوح مع النسخة المتاحة للحفظ',{timeout:60000});
  await expect(tools.getByRole('alert')).not.toContainText('نسخة الدرس المفتوحة تختلف');
  await expect(tools.getByRole('button',{name:'أعد تحميل الدرس'})).toHaveAccessibleDescription(/أعد تحميل الصفحة وأنت متصل/);
  await expect(tools.getByRole('button',{name:'أعد تحميل الدرس'})).toBeVisible();
  await expect(tools.getByRole('button',{name:'إزالة النسخة المحفوظة بدون إنترنت',exact:true})).toHaveCount(0);
});

for(const entry of ['/start','/learn'] as const){
  test(`same-build public entry ${entry} can save its reader without a page reload`,async({page,context})=>{
    const requests:string[]=[];
    page.on('request',r=>{if(r.url().includes('/_next/static/'))requests.push(r.url());});
    await page.setViewportSize({width:320,height:800});
    await page.goto(entry);
    await expect.poll(()=>page.evaluate(()=>Boolean(navigator.serviceWorker?.controller)),{timeout:20000}).toBe(true);
    await page.evaluate(()=>Reflect.set(window,'__shellReaderTestMarker','public-entry-document'));
    await page.getByRole('link',{name:'ابدأ بالموضوع الأول',exact:true}).first().press('Enter');
    await expect(page).toHaveURL('/learn/project-idea-mvp');
    expect(await page.evaluate(()=>Reflect.get(window,'__shellReaderTestMarker'))).toBe('public-entry-document');
    const version=await page.locator('[data-offline-content-version]').getAttribute('data-offline-content-version');
    const save=page.getByRole('button',{name:'حفظ للمطالعة بدون إنترنت',exact:true});
    await expect(save).toBeEnabled();await save.press('Enter');
    await expect(page.getByRole('button',{name:'إزالة النسخة المحفوظة بدون إنترنت',exact:true})).toBeVisible({timeout:60000});
    // The complete reader is committed independently of the entry route.
    const cdp=await context.newCDPSession(page);
    await cdp.send('Network.enable');await cdp.send('Network.setCacheDisabled',{cacheDisabled:true});
    await context.setOffline(true);
    expect((await page.reload())?.fromServiceWorker()).toBe(true);
    await expect(page.locator('[data-offline-content-version]')).toHaveAttribute('data-offline-content-version',version!);
    await expect(page.getByRole('main').getByRole('heading',{level:1})).toBeVisible();
    expect(requests.every(url=>new URL(url).origin===new URL(page.url()).origin)).toBe(true);
    await context.setOffline(false);
  });
}

for(const entry of ['shared-saved-link','previous-lesson'] as const){
  test(`saving after ${entry} navigation works and remains scoped to the exact lesson offline`,async({page,context})=>{
    await page.setViewportSize({width:320,height:800});
    const from=entry==='shared-saved-link'?'/saved#saved-lesson-user-flow-modeling':'/learn/project-idea-mvp';
    const target=entry==='shared-saved-link'?'user-flow-modeling':'discovery-grill-me';
    await page.goto(from);
    await expect.poll(()=>page.evaluate(()=>Boolean(navigator.serviceWorker?.controller)),{timeout:20000}).toBe(true);
    await page.evaluate(()=>Reflect.set(window,'__shellReaderTestMarker','original-entry-document'));
    const link=entry==='shared-saved-link'
      ? page.getByRole('link',{name:'افتح نفس الدرس على الموقع',exact:true})
      : page.getByRole('navigation',{name:'التنقل بين المواضيع'}).getByRole('link',{name:/الموضوع التالي/});
    await expect(link).toBeVisible();
    await link.press('Enter');
    await expect(page).toHaveURL('/learn/'+target);
    expect(await page.evaluate(()=>Reflect.get(window,'__shellReaderTestMarker'))).toBe('original-entry-document');
    const version=await page.locator('[data-offline-content-version]').getAttribute('data-offline-content-version');
    const save=page.getByRole('button',{name:'حفظ للمطالعة بدون إنترنت',exact:true});
    await expect(save).toBeEnabled();
    await expect(page.getByRole('button',{name:'إزالة النسخة المحفوظة بدون إنترنت',exact:true})).toHaveCount(0);
    await save.press('Enter');
    const saved=page.getByRole('button',{name:'إزالة النسخة المحفوظة بدون إنترنت',exact:true});
    const error=page.getByRole('group',{name:'أدوات قراءة الموضوع'}).getByRole('alert');
    await expect(saved.or(error)).toBeVisible({timeout:60000});
    if(await error.isVisible())throw new Error(await error.innerText());
    await expect(saved).toBeVisible();

    // A committed copy must be reachable from its own saved-card link, not
    // simply an already-open tab or a browser HTTP cache hit.
    const backToCopy=page.getByRole('link',{name:'اعرض نسخة هذا الدرس في المحفوظات',exact:true});
    await expect(backToCopy).toHaveAttribute('href','/saved#saved-lesson-'+target);
    const cdp=await context.newCDPSession(page);
    await cdp.send('Network.enable');await cdp.send('Network.setCacheDisabled',{cacheDisabled:true});
    await context.setOffline(true);
    await backToCopy.press('Enter');
    await expect(page).toHaveURL('/saved#saved-lesson-'+target);
    const title=page.locator('#saved-lesson-'+target);
    await expect(title).toBeVisible();
    await expect(page.locator('#saved-lesson-project-idea-mvp')).toHaveCount(0);
    const card=title.locator('xpath=ancestor::article[1]');
    const read=card.getByRole('link',{name:/^قراءة الدرس :/});
    await expect(read).toHaveAccessibleDescription(/بدون نت، بتفتح النسخة المحفوظة في هذا المتصفح/);
    await read.press('Enter');
    await expect(page).toHaveURL('/learn/'+target);
    expect((await page.reload())?.fromServiceWorker()).toBe(true);
    await expect(page.locator('[data-offline-content-version]')).toHaveAttribute('data-offline-content-version',version!);
    await expect(page.getByRole('main').getByRole('heading',{level:1})).toBeVisible();
    await context.setOffline(false);
  });
}
