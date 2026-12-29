import {expect,test} from '@playwright/test';
import {readFile} from 'node:fs/promises';
const route='/learn/training-files';
const slug='python-backend-foundation',filename='quantity_lab.py',anchor='python-type-hints-lab';
const path='course/topics/'+slug+'/labs/'+filename;
const pointer='/saved#saved-file/'+filename;

test('exact public file shortcut pre-fills verified local download lookup without downloading',async({page,context})=>{
  await page.setViewportSize({width:320,height:800});
  const search=page.getByRole('search',{name:'بحث أسماء ملفات التدريب'});
  const input=search.getByRole('searchbox');
  const exact=search.locator('a[data-training-download-exact-saved-result]');
  const card=search.locator('a[data-training-download-saved-result]');
  const saved=page.getByRole('searchbox',{name:'ابحث في الدروس المحفوظة'});
  const download=page.getByRole('button',{name:'نزّل الملف من النسخة المحفوظة: '+filename,exact:true});
  let count=0;page.on('download',()=>count++);
  await page.goto(route);
  await input.fill(path);
  await expect(exact).toHaveCount(1,{timeout:2000});
  await expect(exact).toHaveAttribute('href',pointer);
  await expect(card).toHaveAttribute('href','/saved#saved-lesson-'+slug);
  await expect(exact).toHaveAccessibleDescription(/لا يؤكد وجود الملف.*لا ينزّل/);
  const details=exact.locator('..').locator('details');
  await expect(details).toHaveAttribute('open','');
  await details.locator('summary').press('Enter');
  await expect(details).not.toHaveAttribute('open','');
  await page.evaluate(()=>document.documentElement.style.setProperty('font-size','32px','important'));
  const box=(await exact.boundingBox())!;
  expect(box.height).toBeGreaterThanOrEqual(44);
  expect(box.x).toBeGreaterThanOrEqual(0);
  expect(box.x+box.width).toBeLessThanOrEqual(320.1);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
  await page.evaluate(()=>document.documentElement.style.removeProperty('font-size'));
  await exact.press('Enter');
  await expect(page).toHaveURL(pointer);
  await expect(saved).toHaveValue(filename);
  await expect(saved).toBeFocused();
  await expect(download).toHaveCount(0);
  await expect(page.getByRole('heading',{name:'ملف تدريب من الفهرس، مش نتيجة محفوظة'})).toBeVisible();
  await expect(page.getByRole('link',{name:'افتح شرح ملف التدريب على الموقع'})).toHaveAttribute('href','/learn/'+slug+'#'+anchor);
  expect(count).toBe(0);
  await page.goBack();
  await expect(input).toHaveValue(path);
  await expect(exact).toBeFocused();
  await expect(details).not.toHaveAttribute('open','');

  for(const [query,expected] of [
    ['next-layout-lab-sources.zip','/saved#saved-file/next-layout-lab-sources.zip'],
    ['runbook.md',''],['model-comparison.md',''],['borrowhub-acceptance-drafts.md',''],
    ['read_revalidation_lab.mjs',''],
  ]){
    await input.fill(query);
    if(expected)await expect(exact).toHaveAttribute('href',expected);
    else await expect(exact).toHaveCount(0);
  }
  await page.goto('/learn/'+slug+'#'+anchor);
  const native=page.locator('a[download="'+filename+'"]');
  const href=(await native.getAttribute('href'))!;
  const bytes=Buffer.from(decodeURIComponent(href.slice(href.indexOf(',')+1)),'utf8');
  await expect.poll(()=>page.evaluate(()=>Boolean(navigator.serviceWorker?.controller)),{timeout:20000}).toBe(true);
  await page.getByRole('button',{name:'حفظ للمطالعة بدون إنترنت',exact:true}).press('Enter');
  await expect(page.getByRole('button',{name:'إزالة النسخة المحفوظة بدون إنترنت',exact:true})).toBeVisible({timeout:90000});
  await page.goto(route);
  await input.fill(filename);
  await exact.press('Enter');
  await expect(saved).toHaveValue(filename);
  await expect(download).toBeVisible();
  await saved.press('Enter');await expect(download).toBeFocused();
  expect(count).toBe(0);
  await page.goBack();await expect(exact).toBeFocused();await expect(input).toHaveValue(filename);
  await exact.press('Enter');
  await expect(download).toBeVisible();
  await context.addInitScript(()=>Object.defineProperty(navigator,'onLine',{configurable:true,value:false}));
  const cdp=await context.newCDPSession(page);await cdp.send('Network.enable');await cdp.send('Network.setCacheDisabled',{cacheDisabled:true});
  await context.setOffline(true);
  expect((await page.reload())?.fromServiceWorker()).toBe(true);
  await expect(saved).toHaveValue(filename);
  const offline=page.locator('a[data-saved-offline-lab-slug][href="/learn/'+slug+'#'+anchor+'"]');
  await expect(offline).toBeVisible();
  await saved.press('Enter');await expect(offline).toBeFocused();
  const [response]=await Promise.all([page.waitForResponse(r=>r.request().isNavigationRequest()&&new URL(r.url()).pathname==='/learn/'+slug),offline.press('Enter')]);
  expect(response.fromServiceWorker()).toBe(true);
  await expect(page.locator('#'+anchor)).toBeFocused();
  await page.goBack();await expect(saved).toHaveValue(filename);await expect(offline).toBeFocused();
  expect(count).toBe(0);
  const [file]=await Promise.all([page.waitForEvent('download'),download.press('Enter')]);
  expect(file.suggestedFilename()).toBe(filename);
  expect(await readFile(await file.path())).toEqual(bytes);
  expect(count).toBe(1);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
});

test('unlisted or malformed public file address does not seed arbitrary search or invent a download',async({page})=>{
  const saved=page.getByRole('searchbox',{name:'ابحث في الدروس المحفوظة'});
  await page.goto(pointer);await expect(saved).toHaveValue(filename);
  await page.getByRole('button',{name:'مسح البحث',exact:true}).press('Enter');
  await expect(saved).toHaveValue('');
  await page.reload();await expect(saved).toHaveValue('');
  for(const hash of ['#saved-file/unlisted-fixture.py','#saved-file/%71uantity_lab.py','#saved-file/folder/quantity_lab.py','#saved-file/quantity_lab.py?other=1','#saved-file/quantity_lab.py/extra','#saved-file/runbook.md']){
    await page.goto('/about');await page.goto('/saved'+hash);
    await expect(saved).toHaveValue('');
    await expect(page.locator('button[data-saved-training-download]')).toHaveCount(0);
    await expect(page.getByRole('link',{name:'افتح شرح ملف التدريب على الموقع'})).toHaveCount(0);
  }
});

test('pack, diagram and reviewed supplemental names resolve to their own catalog guidance without a cached copy',async({page})=>{
  await page.setViewportSize({width:320,height:800});
  const finder=page.getByRole('search',{name:'بحث أسماء ملفات التدريب'}),input=finder.getByRole('searchbox');
  const direct=finder.locator('a[data-training-download-exact-saved-result]');
  const saved=page.getByRole('searchbox',{name:'ابحث في الدروس المحفوظة'});
  let count=0;page.on('download',()=>count++);
  for(const [name,target,label] of [
    ['react-row-keys-sources.zip','/learn/react-components-state#react-list-key-identity','افتح شرح ملف التدريب على الموقع'],
    ['broken.mmd','/learn/mermaid-syntax#mermaid-meaning-review-example','افتح شرح ملف التدريب على الموقع'],
    ['response_fields_lab.py','/learn/auth-permissions#auth-response-fields-proof','افتح شرح المثال الإضافي على الموقع'],
  ]){
    await page.goto(route);await input.fill(name);
    await expect(direct).toHaveCount(1);
    await expect(direct).toHaveAttribute('href','/saved#saved-file/'+name);
    await direct.press('Enter');await expect(saved).toHaveValue(name);
    await expect(page.getByRole('link',{name:label,exact:true})).toHaveAttribute('href',target);
    await expect(page.locator('button[data-saved-training-download]')).toHaveCount(0);
    await page.goBack();await expect(input).toHaveValue(name);await expect(direct).toBeFocused();
  }
  expect(count).toBe(0);
});
