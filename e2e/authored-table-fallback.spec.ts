import {expect,test} from '@playwright/test';

const route='/learn/tailwind-css-responsive';
const columns=['عنصر التصميم','عرض الشاشة المستهدف'];
const tableAt=(page:import('@playwright/test').Page,name:string)=>page.locator('.topic-authored-html .table-container').filter({has:page.getByRole('columnheader',{name,exact:true})});

test('wide authored tables have an explicit native keyboard fallback without JavaScript',async({browser,baseURL})=>{
  const context=await browser.newContext({baseURL,javaScriptEnabled:false,viewport:{width:320,height:800}});
  try{
    const page=await context.newPage();await page.goto(route);
    for(const [index,column] of columns.entries()){
      const box=tableAt(page,column);
      await expect(box).toHaveAttribute('tabindex','0');
      await expect(box).toHaveAccessibleName(new RegExp(column+'.*جدول '+(index+1)));
      await expect(box.getByRole('table')).toHaveAccessibleName(new RegExp(column));
      await expect(box).toHaveAccessibleDescription(/إذا لم تظهر كل الأعمدة.*سهمَي اليمين واليسار/);
      const hint=box.locator('xpath=preceding-sibling::p[contains(@class,"authored-table-scroll-hint")][1]');
      await expect(hint).toBeVisible();
      expect(await box.evaluate(el=>el.scrollWidth-el.clientWidth)).toBeGreaterThan(0);
      await box.focus();await box.press('ArrowLeft');
      await expect.poll(()=>box.evaluate(el=>el.scrollLeft)).toBeLessThan(0);
      await expect(box).toBeFocused();
      const before=await box.evaluate(el=>el.scrollLeft);
      await box.press('ArrowRight');await expect.poll(()=>box.evaluate(el=>el.scrollLeft)).toBeGreaterThan(before);
    }
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    await page.emulateMedia({media:'print'});
    await expect(page.locator('.authored-table-scroll-hint:visible')).toHaveCount(0);
    await expect(tableAt(page,columns[0]).getByRole('table')).toBeVisible();
  }finally{await context.close();}
});

test('delayed hydration adopts the native table hints exactly once and removes fitting tab stops',async({browser,baseURL})=>{
  const context=await browser.newContext({baseURL,serviceWorkers:'block',viewport:{width:320,height:800}});
  let release!:()=>void;const gate=new Promise<void>(resolve=>release=resolve);
  try{
    const page=await context.newPage();let delayed=0;
    await page.route('**/_next/static/**/*.js',async route=>{delayed++;await gate;await route.continue();});
    await page.goto('/learn/frontend-architecture-planning',{waitUntil:'commit'});
    await expect.poll(()=>delayed).toBeGreaterThan(0);
    const first=tableAt(page,'الملف المعياري'),second=tableAt(page,'المسار (Route)');
    for(const box of [first,second]){
      await expect(box).toHaveAttribute('tabindex','0');
      await expect(box).toHaveAccessibleDescription(/إذا لم تظهر كل الأعمدة/);
    }
    release();
    await expect(first).not.toHaveAttribute('tabindex');
    await expect(second).not.toHaveAttribute('tabindex');
    for(const box of [first,second]){
      const hint=box.locator('xpath=preceding-sibling::p[contains(@class,"authored-table-scroll-hint")][1]');
      await expect(hint).toBeHidden();
    }
    await expect(page.locator('.topic-authored-html .authored-table-scroll-hint')).toHaveCount(3);
    await expect(first.getByRole('table')).toHaveAccessibleName(/شجرة المسارات.*الملف المعياري.*جدول 1/);
  }finally{release();await context.close();}
});

test('hydrated and saved offline wide table retains one hint, and resize keeps fitting tables out of keyboard order',async({page,context})=>{
  await page.setViewportSize({width:320,height:800});await page.goto(route);
  const first=tableAt(page,columns[0]);
  await expect(first).toHaveAttribute('data-overflow-x','');
  await expect(page.locator('.topic-authored-html .authored-table-scroll-hint')).toHaveCount(2);
  await expect(first).toHaveAccessibleDescription(/أعمدة إضافية.*سهمَي اليمين واليسار/);
  await page.setViewportSize({width:1600,height:1000});
  await expect.poll(()=>first.evaluate(el=>el.scrollWidth-el.clientWidth)).toBeLessThanOrEqual(1);
  await expect(first).not.toHaveAttribute('tabindex');
  await expect(first.getByRole('table')).toHaveAccessibleName(/عنصر التصميم.*جدول 1/);
  await page.setViewportSize({width:320,height:800});
  await expect(first).toHaveAttribute('data-overflow-x','');
  await expect.poll(()=>page.evaluate(()=>Boolean(navigator.serviceWorker?.controller)),{timeout:20000}).toBe(true);
  await page.getByRole('button',{name:'حفظ للمطالعة بدون إنترنت',exact:true}).click();
  const saved=page.getByRole('button',{name:'إزالة النسخة المحفوظة بدون إنترنت',exact:true});
  const error=page.locator('[aria-label="أدوات قراءة الموضوع"]').getByRole('alert');
  await expect(saved.or(error)).toBeVisible({timeout:90000});if(await error.isVisible())throw Error('Save refused: '+await error.innerText());
  const fresh=await context.newPage();await fresh.setViewportSize({width:320,height:800});
  const cdp=await context.newCDPSession(fresh);await cdp.send('Network.enable');await cdp.send('Network.setCacheDisabled',{cacheDisabled:true});
  await page.close();await context.setOffline(true);
  expect((await fresh.goto(route))?.fromServiceWorker()).toBe(true);
  const offline=tableAt(fresh,columns[0]);
  await expect(offline).toHaveAttribute('data-overflow-x','');
  await expect(fresh.locator('.topic-authored-html .authored-table-scroll-hint')).toHaveCount(2);
  await expect(offline).toHaveAccessibleDescription(/سهمَي اليمين واليسار/);
  await offline.focus();await offline.press('ArrowLeft');await expect.poll(()=>offline.evaluate(el=>el.scrollLeft)).toBeLessThan(0);
  expect(await fresh.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
  await fresh.setViewportSize({width:1920,height:1000});
  await expect.poll(()=>offline.evaluate(el=>el.scrollWidth-el.clientWidth)).toBeLessThanOrEqual(1);
  await expect(offline).toHaveAttribute('tabindex','-1');
  await expect(offline).toBeFocused();
  await expect(offline).not.toHaveAttribute('aria-describedby');
  await fresh.setViewportSize({width:320,height:800});
  await expect(offline).toHaveAttribute('tabindex','0');
  await expect(offline).toBeFocused();
  await expect(offline).toHaveAccessibleDescription(/سهمَي اليمين واليسار/);
});

test('hydration preserves focus on a fitting native fallback until the learner leaves it',async({browser,baseURL})=>{
  const context=await browser.newContext({baseURL,serviceWorkers:'block',viewport:{width:320,height:800}});
  let release!:()=>void;const gate=new Promise<void>(resolve=>release=resolve);
  try{
    const page=await context.newPage();
    await page.route('**/_next/static/**/*.js',async route=>{await gate;await route.continue();});
    await page.goto('/learn/frontend-architecture-planning',{waitUntil:'commit'});
    const first=tableAt(page,'الملف المعياري'),second=tableAt(page,'المسار (Route)');
    await expect(first).toHaveAttribute('tabindex','0');
    await first.focus();
    await expect(first).toBeFocused();
    release();
    await expect(first).toHaveAttribute('tabindex','-1');
    await expect(first).toBeFocused();
    await expect(first).toHaveAccessibleName(/الملف المعياري.*جدول 1/);
    await expect(first).not.toHaveAttribute('aria-describedby');
    await expect(second).not.toHaveAttribute('tabindex');
    await page.keyboard.press('Tab');
    await expect(first).not.toBeFocused();
    await expect(first).not.toHaveAttribute('tabindex');
    await expect(first.getByRole('table')).toHaveAccessibleName(/الملف المعياري.*جدول 1/);
  }finally{release();await context.close();}
});
