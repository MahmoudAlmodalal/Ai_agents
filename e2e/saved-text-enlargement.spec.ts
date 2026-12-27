import { expect,test,type Page } from '@playwright/test';

const slugs=['ai-coding-agent','full-stack-journey-testing'];
const savedTitle=(slug:string)=>'#saved-lesson-'+slug;
const exactExample='code: read_revalidation_lab.mjs';

async function fit(page:Page,width:number,font:number,dialog=false){
  await page.setViewportSize({width,height:width===320?640:800});
  await page.evaluate(font=>{document.documentElement.style.fontSize=font+'px'},font);
  // A scriptless page can leave animation-frame callbacks suspended in headless Chromium.
  // Use the same bounded settle as the baseline layout audit.
  await page.waitForTimeout(120);
  const result=await page.evaluate(dialog=>{
    const area=document.querySelector(dialog?'dialog[open]':'.saved-page-surface')!;
    if(!dialog)area.querySelectorAll('details').forEach(el=>(el as HTMLDetailsElement).open=true);
    const nodes=[area,...area.querySelectorAll('*')].flatMap(el=>{
      const r=el.getBoundingClientRect(),s=getComputedStyle(el);
      const scroller=el.parentElement?.closest('.overflow-x-auto,.overflow-auto,.table-container,pre,svg,.mermaid-viewport');
      if(!r.width||!r.height||s.visibility!=='visible'||el.closest('[aria-hidden=true],.sr-only,[hidden]')||(scroller&&scroller!==area))return [];
      const control=el.matches('a[href],button,input,summary,select,textarea')&&!el.matches(':disabled,[aria-disabled=true]');
      return {tag:el.tagName,label:(el.getAttribute('aria-label')||el.textContent||el.id).trim().slice(0,90),l:r.left,r:r.right,w:r.width,h:r.height,c:el.clientWidth,sc:el.scrollWidth,display:s.display,scroll:['auto','scroll'].includes(s.overflowX),control};
    });
    const out=nodes.filter(n=>n.l<-.1||n.r>innerWidth+.1||(n.c>0&&n.sc>n.c+1&&!n.scroll&&!['inline','contents'].includes(n.display)&&!['INPUT','TEXTAREA'].includes(n.tag)));
    const small=nodes.filter(n=>n.control&&(n.tag!=='A'||['flex','inline-flex','block','grid','inline-grid'].includes(n.display))&&(n.w<43.99||n.h<43.99));
    return {font:getComputedStyle(document.documentElement).fontSize,controls:nodes.filter(n=>n.control).length,area:area.clientWidth,scroll:area.scrollWidth,
      dialogHeight:dialog?area.clientHeight:0,dialogScroll:dialog?area.scrollHeight:0,out,small};
  },dialog);
  console.log({url:new URL(page.url()).pathname,width,font,dialog,controls:result.controls,dialogHeight:result.dialogHeight,dialogScroll:result.dialogScroll});
  expect(result.font).toBe(font+'px');
  expect(result.controls).toBeGreaterThanOrEqual(dialog?2:10);
  expect(result.scroll).toBeLessThanOrEqual(result.area+1);
  expect(result.out).toEqual([]);
  expect(result.small).toEqual([]);
}
async function fourSizes(page:Page,dialog=false){
  for(const width of [320,1280])for(const font of [16,32])await fit(page,width,font,dialog);
}
async function snapshot(page:Page){
  return page.evaluate(async slugs=>{
    const index=await caches.open('ai-agents-topic-index-v2');
    return Promise.all(slugs.map(async slug=>{
      const r=await index.match('/__ai_agents_offline_v2__/topics/'+slug);
      if(!r)throw Error('Missing synthetic saved pointer '+slug);
      return await r.json();
    }));
  },slugs);
}

test('scriptless saved page reflows with exact help and no false empty or deletion action',async({browser,baseURL})=>{
  const context=await browser.newContext({baseURL,javaScriptEnabled:false,serviceWorkers:'block',viewport:{width:320,height:640}});
  try{
    const page=await context.newPage();await page.goto('/saved');await page.evaluate(()=>document.fonts.ready);
    await fourSizes(page);
    await expect(page.getByRole('heading',{name:'فحص المحفوظات ما بلّش بعد'})).toBeVisible();
    await expect(page.getByRole('heading',{name:'لا توجد مواضيع محفوظة حالياً'})).toHaveCount(0);
    await expect(page.getByRole('button',{name:'إفراغ كل المحفوظات',exact:true})).toHaveCount(0);
    await fit(page,320,32);
    const jump=page.getByRole('link',{name:'انتقل لقائمة الدروس المحفوظة'});
    await jump.press('Enter');
    await expect(page).toHaveURL(/#saved-local-library$/);
    await expect(page.getByRole('region',{name:'المحفوظات المحلية'})).toBeFocused();
  }finally{await context.close()}
});

test('saved library reflows empty, filtered, confirmation and real offline states without replacing copies',async({page,context})=>{
  await page.setViewportSize({width:320,height:640});
  await page.goto('/saved');
  await expect(page.getByRole('heading',{name:'لا توجد مواضيع محفوظة حالياً'})).toBeVisible();
  await fourSizes(page);
  await expect(page.locator('#saved-lesson-search-help bdi[dir=ltr]').filter({hasText:exactExample})).toHaveText(exactExample);
  for(const slug of slugs){
    await page.setViewportSize({width:320,height:640});
    await page.goto('/learn/'+slug);
    await expect.poll(()=>page.evaluate(()=>Boolean(navigator.serviceWorker?.controller)),{timeout:20000}).toBe(true);
    const save=page.getByRole('button',{name:'حفظ للمطالعة بدون إنترنت',exact:true});
    await expect(save).toBeEnabled();await save.press('Enter');
    await expect(page.getByRole('button',{name:'إزالة النسخة المحفوظة بدون إنترنت',exact:true})).toBeVisible({timeout:60000});
  }
  await page.goto('/saved');
  for(const slug of slugs)await expect(page.locator(savedTitle(slug))).toBeVisible();
  const before=await snapshot(page);
  await fourSizes(page);
  const search=page.getByRole('searchbox',{name:'ابحث في الدروس المحفوظة'});
  const order=page.getByRole('combobox',{name:'رتّب الدروس'});
  await order.selectOption('course');
  await search.fill('not-found-long-synthetic-1234567890-عنصر-تجريبي');
  await fourSizes(page);
  await expect(page.getByRole('button',{name:'امسح البحث واعرض القائمة',exact:true})).toBeVisible();
  await search.press('Enter');
  await expect(page.getByRole('button',{name:'امسح البحث واعرض القائمة',exact:true})).toBeFocused();
  await expect(search).toHaveValue('not-found-long-synthetic-1234567890-عنصر-تجريبي');
  await search.fill(slugs[1]);
  await expect(page.locator(savedTitle(slugs[1]))).toBeVisible();
  await expect(page.locator(savedTitle(slugs[0]))).toHaveCount(0);
  await fourSizes(page);
  await expect(order).toHaveValue('course');
  await search.press('Escape');
  await expect(search).toHaveValue('');
  await expect(page.locator('article h2[id^=saved-lesson-]')).toHaveCount(2);

  await fit(page,320,32);
  for(const trigger of [page.getByRole('button',{name:'إفراغ كل المحفوظات',exact:true}), page.getByRole('button',{name:/إزالة موضوع/}).first()]){
    await trigger.press('Enter');
    const dialog=page.getByRole('dialog');const cancel=dialog.getByRole('button',{name:'إلغاء',exact:true});
    await expect(cancel).toBeFocused();
    await expect(cancel).toBeInViewport();
    await expect(dialog).toContainText(/المفضلة/);
    await fourSizes(page,true);
    await fit(page,320,32,true);
    await expect(cancel).toBeFocused();
    await expect(cancel).toBeInViewport();
    const explanation=dialog.getByRole('region',{name:/تفاصيل/});
    await explanation.focus();
    await page.keyboard.press('End');
    await expect.poll(()=>explanation.evaluate(el=>el.scrollTop)).toBeGreaterThan(0);
    await expect(cancel).toBeInViewport();
    await page.keyboard.press('Home');
    await expect.poll(()=>explanation.evaluate(el=>el.scrollTop)).toBe(0);
    await cancel.focus();
    await expect(cancel).toBeInViewport();
    await page.keyboard.press('Escape');
    await expect(dialog).toHaveCount(0);
    await expect(trigger).toBeFocused();
    expect(await snapshot(page)).toEqual(before);
    await expect(page.locator('article h2[id^=saved-lesson-]')).toHaveCount(2);
  }
  const cdp=await context.newCDPSession(page);
  await cdp.send('Network.enable');await cdp.send('Network.setCacheDisabled',{cacheDisabled:true});
  await context.setOffline(true);
  // CDP routing and the navigator connectivity signal are separate in this Chromium setup.
  // Keep the network disabled and drive the signal for both cached documents.
  await context.addInitScript(()=>Object.defineProperty(navigator,'onLine',{configurable:true,get:()=>false}));
  expect((await page.reload())?.fromServiceWorker()).toBe(true);
  await expect(page.locator(savedTitle(slugs[0]))).toBeVisible();
  await expect(page.getByRole('navigation',{name:'مساعدة الحفظ عند الاتصال'})).toHaveCount(0);
  await fourSizes(page);
  expect(await snapshot(page)).toEqual(before);
  // A fresh reload may show the default order. History restoration applies
  // when returning from an explicitly opened result, not every reload.
  await order.selectOption('course');
  await search.fill(slugs[1]);
  await expect(order).toHaveValue('course');
  await fit(page,320,32);
  const card=page.locator('article').filter({has:page.locator(savedTitle(slugs[1]))});
  const read=card.locator('a[data-saved-lesson-read]');
  await expect(read).toHaveAccessibleDescription(/القراءة بدون اتصال/);
  const [navigation]=await Promise.all([page.waitForResponse(response=>response.url().includes('/learn/'+slugs[1])&&response.request().resourceType()==='document'),read.press('Enter')]);
  expect(navigation.fromServiceWorker()).toBe(true);
  await expect(page.getByRole('region',{name:'الشرح الكامل'})).toBeVisible();
  await expect(page.getByText(/المتصفح بدون اتصال/).first()).toBeVisible();
  await page.goBack();
  await expect(page).toHaveURL(/\/saved$/);
  await expect(search).toHaveValue(slugs[1]);
  await expect(order).toHaveValue('course');
  await expect(read).toBeFocused();
  expect(await snapshot(page)).toEqual(before);
});
