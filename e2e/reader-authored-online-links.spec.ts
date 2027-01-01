import {expect,test} from '@playwright/test';

const route='/learn/discovery-grill-me';
const anchor='discovery-decision-local-lab';
const label='افتح مسودة سجل القرارات الفارغة';

test('a saved authored template shortcut stays in its reader when offline, then reconnects and returns',async({page,context})=>{
  await page.setViewportSize({width:320,height:800});
  await page.goto(route+'#'+anchor);
  await expect.poll(()=>page.evaluate(()=>Boolean(navigator.serviceWorker?.controller)),{timeout:20000}).toBe(true);
  const save=page.getByRole('button',{name:'حفظ للمطالعة بدون إنترنت',exact:true});
  await expect(save).toBeEnabled();await save.press('Enter');
  await expect(page.getByRole('button',{name:'إزالة النسخة المحفوظة بدون إنترنت',exact:true})).toBeVisible({timeout:90000});
  await page.close();await context.setOffline(true);
  const fresh=await context.newPage();
  await fresh.setViewportSize({width:320,height:800});
  await fresh.addInitScript(()=>Object.defineProperty(navigator,'onLine',{configurable:true,value:false}));
  const cdp=await context.newCDPSession(fresh);await cdp.send('Network.enable');await cdp.send('Network.setCacheDisabled',{cacheDisabled:true});
  expect((await fresh.goto(route+'#'+anchor))?.fromServiceWorker()).toBe(true);
  const lab=fresh.locator('#'+anchor).locator('..');
  const link=lab.getByRole('link',{name:label,exact:true});
  await expect(link).toHaveAttribute('aria-disabled','true',{timeout:5000});
  await expect(link).not.toHaveAttribute('href');
  await expect(link).toHaveAccessibleDescription(/المتصفح بدون اتصال/);
  const requests:string[]=[];
  fresh.on('request',request=>{if(new URL(request.url()).pathname==='/templates')requests.push(request.url());});
  await link.press('Enter');
  await expect(fresh).toHaveURL(route+'#'+anchor);
  await expect(link).toBeFocused();
  expect(requests).toEqual([]);
  await expect(lab.locator('pre code')).toContainText('product-test=not-run');
  await context.setOffline(false);
  await fresh.evaluate(()=>{Object.defineProperty(navigator,'onLine',{configurable:true,value:true});window.dispatchEvent(new Event('online'));});
  await expect(link).toHaveAttribute('href','/templates#starter-decisions-log');
  await expect(link).not.toHaveAttribute('aria-disabled');
  await expect(link).toBeFocused();
  await link.press('Enter');
  await expect(fresh).toHaveURL('/templates#starter-decisions-log');
  await expect(fresh.locator('#starter-decisions-log')).toBeFocused();
  await fresh.goBack();
  await expect(fresh).toHaveURL(route+'#'+anchor);
  await expect(link).toBeFocused();
  await expect(link).toBeInViewport();
  expect(await fresh.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
});

test('authored online-only links leave scriptless template navigation native',async({browser,baseURL})=>{
  const context=await browser.newContext({baseURL,javaScriptEnabled:false,viewport:{width:320,height:800}});
  try{
    const page=await context.newPage();
    await page.goto(route+'#'+anchor);
    const link=page.locator('#'+anchor).locator('..').getByRole('link',{name:label,exact:true});
    await expect(link).toHaveAttribute('href','/templates#starter-decisions-log');
    await link.press('Enter');
    await expect(page).toHaveURL('/templates#starter-decisions-log');
    await expect(page.locator('#starter-decisions-log')).toBeFocused();
    await page.goBack();
    await expect(page).toHaveURL(route+'#'+anchor);
    await expect(link).toBeVisible();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
  }finally{await context.close();}
});

test('authored prompt and training index shortcuts pause without disabling an actual local download',async({page,context})=>{
  await page.setViewportSize({width:320,height:800});
  const slug='/learn/project-portfolio-entry';
  await page.goto(slug);
  const root=page.locator('.topic-authored-html');
  const prompts=root.getByRole('link',{name:'مكتبة البرومبتات',exact:true});
  const templates=root.getByRole('link',{name:'الملفات والقوالب',exact:true});
  await expect(prompts).toHaveAccessibleDescription(/فتح هذه الصفحة يحتاج اتصالًا/);
  await expect(templates).toHaveAccessibleDescription(/فتح هذه الصفحة يحتاج اتصالًا/);
  await prompts.focus();
  await context.setOffline(true);
  await page.evaluate(()=>{Object.defineProperty(navigator,'onLine',{configurable:true,value:false});window.dispatchEvent(new Event('offline'));});
  for(const link of [prompts,templates]){
    await expect(link).toHaveAttribute('aria-disabled','true');
    await expect(link).not.toHaveAttribute('href');
    await link.press('Enter');
    await expect(page).toHaveURL(slug);
    await expect(link).toBeFocused();
  }
  await context.setOffline(false);
  await page.evaluate(()=>{Object.defineProperty(navigator,'onLine',{configurable:true,value:true});window.dispatchEvent(new Event('online'));});
  await expect(prompts).toHaveAttribute('href','/prompts');
  await expect(templates).toHaveAttribute('href','/templates');
  await expect(templates).toBeFocused();

  const filename='quantity_lab.py';
  await page.goto('/learn/python-backend-foundation#python-type-hints-lab');
  const index=root.getByRole('link',{name:'ارجع لمدخل الملف في فهرس التدريب عند الاتصال: '+filename,exact:true});
  const local=root.locator('[download="'+filename+'"]');
  const back=root.getByRole('link',{name:'ارجع لاختصار الملف في هذا الدرس: '+filename,exact:true});
  await expect(index).toHaveAccessibleDescription(/فتح هذه الصفحة يحتاج اتصالًا/);
  await context.setOffline(true);
  await page.evaluate(()=>{Object.defineProperty(navigator,'onLine',{configurable:true,value:false});window.dispatchEvent(new Event('offline'));});
  await index.press('Enter');
  await expect(index).toBeFocused();await expect(index).toHaveAttribute('aria-disabled','true');
  await expect(local).toHaveAttribute('href',/^data:/);
  await expect(back).toHaveAttribute('href','#reader-training-index-'+filename);
  const [download]=await Promise.all([page.waitForEvent('download'),local.press('Enter')]);
  expect(download.suggestedFilename()).toBe(filename);
  await back.press('Enter');
  await expect(page.locator('[id="reader-training-index-'+filename+'"]')).toBeFocused();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
});

test('distinct authored template links retain exact destinations and visible Back focus',async({page})=>{
  await page.setViewportSize({width:320,height:800});
  for(const [source,href] of [
    ['/learn/prd-specification','/templates#starter-prd-review'],
    ['/learn/srs','/templates#starter-test-results'],
    ['/learn/project-handoff-package','/templates#starter-handoff'],
  ] as const){
    await page.goto(source);
    const link=page.locator('.topic-authored-html a[href="'+href+'"]').first();
    await expect(link).toHaveAccessibleDescription(/فتح هذه الصفحة يحتاج اتصالًا/);
    await link.press('Enter');
    await expect(page).toHaveURL(href);
    const target=page.locator(href.split('/templates')[1]);
    await expect(target).toBeFocused();
    await expect(target).toBeInViewport();
    await page.goBack();
    await expect(page).toHaveURL(source);
    await expect(link).toBeFocused();
    await expect(link).toBeInViewport();
  }
});

for(const entryKeysAvailable of [true,false]){
  test('authored link restores focus only on actual Back, not fresh return to same SRS fragment, keys '+entryKeysAvailable,async({page})=>{
    if(!entryKeysAvailable)await page.addInitScript(()=>Object.defineProperty(window,'navigation',{configurable:true,value:undefined}));
    await page.setViewportSize({width:320,height:800});
    const source='/learn/srs#srs-trace-evidence-title';
    const href='/templates#starter-test-results';
    await page.goto(source);
    const heading=page.locator('#srs-trace-evidence-title');
    const opener=heading.locator('..').getByRole('link',{name:'افتح مسودة سجلّ نتيجة الاختبار',exact:true});
    // Ensure the authored client-navigation handler is attached, rather
    // than passing by accidentally exercising the native pre-hydration link.
    await expect(opener).toHaveAccessibleDescription(/فتح هذه الصفحة يحتاج اتصالًا/);
    await opener.press('Enter');
    await expect(page).toHaveURL(href);
    const draft=page.locator('#starter-test-results');
    await expect(draft).toBeFocused();
    await draft.locator('..').getByRole('link',{name:'شوف كيف تربط معيار القبول بنتيجة الاختبار'}).press('Enter');
    await expect(page).toHaveURL(source);
    await expect(heading).toBeFocused();
    await expect(heading).toBeInViewport();
    await expect(opener).not.toBeFocused();
    await expect(opener).toHaveAccessibleDescription(/فتح هذه الصفحة يحتاج اتصالًا/);
    // The fresh route is its own entry. A new outward visit followed by
    // real Back should still restore this exact authored link.
    await opener.press('Enter');
    await expect(page).toHaveURL(href);
    await expect(draft).toBeFocused();
    await page.goBack();
    await expect(page).toHaveURL(source);
    await expect(opener).toBeFocused();
    await expect(opener).toBeInViewport();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
  });
}
