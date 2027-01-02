import {expect,test} from '@playwright/test';
import {observeWorkerReadiness} from './support/worker-readiness';

const slug='frontend-backend-integration';
const anchor='api-read-revalidation-proof';
const path='/learn/'+slug+'#'+anchor;
const pointer='/saved#saved-example/'+slug+'/'+anchor;
const filename='read_revalidation_lab.mjs';
const journeys=[
  {route:'/learn/examples',search:'بحث أمثلة وأقسام الشرح',exact:'a[data-example-exact-saved-result]',card:'a[data-example-saved-result]'},
  {route:'/learn/training-files',search:'بحث أسماء ملفات التدريب',exact:'a[data-training-code-exact-saved-result]',card:'a[data-training-code-saved-result]'},
] as const;

test('direct saved example search from both directories uses public address and keeps the lesson card option',async({page,context,baseURL})=>{
  test.setTimeout(120000);
  const readiness=observeWorkerReadiness(page,new URL(baseURL!).origin);
  await page.setViewportSize({width:320,height:800});
  let downloads=0;page.on('download',()=>downloads++);
  const savedSearch=page.getByRole('searchbox',{name:'ابحث في الدروس المحفوظة'});
  for(const journey of journeys){
    await page.goto(journey.route);
    const finder=page.getByRole('search',{name:journey.search});
    const input=finder.getByRole('searchbox');
    await input.fill(filename);
    const exact=finder.locator(journey.exact);
    await expect(exact).toHaveCount(1);
    await expect(exact).toHaveAttribute('href',pointer);
    await expect(finder.locator(journey.card)).toHaveAttribute('href','/saved#saved-lesson-'+slug);
    await expect(exact).toHaveAccessibleDescription(/لا يثبت وجود المثال/);
    await page.evaluate(()=>document.documentElement.style.setProperty('font-size','32px','important'));
    const box=(await exact.boundingBox())!;
    expect(box.height).toBeGreaterThanOrEqual(44);
    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.x+box.width).toBeLessThanOrEqual(320.1);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    await page.evaluate(()=>document.documentElement.style.removeProperty('font-size'));
    await exact.press('Enter');
    await expect(page).toHaveURL(pointer);
    await expect(savedSearch).toHaveValue(path);
    await expect(savedSearch).toBeFocused();
    await expect(page.locator('h2[id^="saved-lesson-"]')).toHaveCount(0);
    await expect(page.getByRole('link',{name:'افتح أدوات حفظ الدرس المطابق',exact:true})).toHaveAttribute('href','/learn/'+slug+'#reader-save-tools');
    expect(downloads).toBe(0);
    await page.goBack();
    await expect(input).toHaveValue(filename);
    await expect(exact).toBeFocused();
  }

  await page.goto('/learn/'+slug);
  await readiness.wait();
  const save=page.getByRole('button',{name:'حفظ للمطالعة بدون إنترنت',exact:true});
  await expect(save).toBeEnabled();await save.press('Enter');
  await expect(page.getByRole('button',{name:'إزالة النسخة المحفوظة بدون إنترنت',exact:true})).toBeVisible({timeout:90000});
  for(const journey of journeys){
    await page.goto(journey.route);
    const finder=page.getByRole('search',{name:journey.search});
    const field=finder.getByRole('searchbox');await field.fill(filename);
    const exact=finder.locator(journey.exact);
    await exact.press('Enter');
    await expect(page).toHaveURL(pointer);
    await expect(savedSearch).toHaveValue(path);
    await expect(savedSearch).toBeFocused();
    const current=page.locator('a[data-saved-online-example-slug][href="'+path+'"]');
    await expect(current).toHaveCount(1);
    await expect(page.getByRole('link',{name:'افتح أدوات حفظ الدرس المطابق',exact:true})).toHaveCount(0);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    await page.goBack();
    await expect(field).toHaveValue(filename);
    await expect(exact).toBeFocused();
  }

  // The fragment carries only the authored address, not the phrase typed
  // in the directory. It can be used from a shared page without a search log.
  await page.goto(pointer);
  await expect(savedSearch).toHaveValue(path);
  const current=page.locator('a[data-saved-online-example-slug][href="'+path+'"]');
  await expect(current).toBeVisible(); // the local bundle scan must finish
  await savedSearch.press('Enter');await expect(current).toBeFocused();
  await current.press('Enter');await expect(page).toHaveURL(path);
  await page.goBack();
  await expect(savedSearch).toHaveValue(path);await expect(current).toBeFocused();
  await context.addInitScript(()=>Object.defineProperty(navigator,'onLine',{configurable:true,value:false}));
  const cdp=await context.newCDPSession(page);await cdp.send('Network.enable');await cdp.send('Network.setCacheDisabled',{cacheDisabled:true});
  await context.setOffline(true);
  expect((await page.reload())?.fromServiceWorker()).toBe(true);
  await expect(savedSearch).toHaveValue(path);
  const offline=page.locator('a[data-saved-offline-example-slug][href="'+path+'"]');
  await expect(offline).toBeVisible();
  await savedSearch.press('Enter');await expect(offline).toBeFocused();
  const [response]=await Promise.all([page.waitForResponse(r=>r.request().isNavigationRequest()&&new URL(r.url()).pathname==='/learn/'+slug),offline.press('Enter')]);
  expect(response.fromServiceWorker()).toBe(true);
  await expect(page.locator('#'+anchor)).toBeFocused();
  await page.goBack();
  await expect(savedSearch).toHaveValue(path);await expect(offline).toBeFocused();
  expect(downloads).toBe(0);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
});

test('unknown or malformed saved example pointer never manufactures a local result or save destination',async({page})=>{
  await page.setViewportSize({width:320,height:800});
  await page.goto('/saved#saved-example/unknown-topic/synthetic-example');
  const search=page.getByRole('searchbox',{name:'ابحث في الدروس المحفوظة'});
  await expect(search).toHaveValue('/learn/unknown-topic#synthetic-example');
  await expect(page.locator('h2[id^="saved-lesson-"]')).toHaveCount(0);
  await expect(page.getByRole('link',{name:'افتح أدوات حفظ الدرس المطابق',exact:true})).toHaveCount(0);
  await page.getByRole('button',{name:'مسح البحث',exact:true}).press('Enter');
  await expect(search).toHaveValue('');
  await page.reload();
  await expect(search).toHaveValue('');
  for(const invalid of ['#saved-example/'+slug+'/reader-rubric','#saved-example/'+slug+'/%61pi-read-revalidation-proof','#saved-example/'+slug+'/'+anchor+'/extra']){
    // A fresh navigation avoids conflating current typed search with the pointer.
    await page.goto('/about');
    await page.goto('/saved'+invalid);
    await expect(search).toHaveValue('');
    await expect(page.locator('a[data-saved-offline-example-slug],a[data-saved-online-example-slug]')).toHaveCount(0);
  }
});
