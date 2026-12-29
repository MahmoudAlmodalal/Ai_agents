import {expect,test} from '@playwright/test';

test('returning from whole-course search restores the same local no-match query and focus',async({page})=>{
  await page.setViewportSize({width:320,height:800});
  const origin='/learn/react-components-state#reader-example-index-open';
  await page.goto(origin);
  const outer=page.locator('#reader-example-index').locator('..');
  const quick=outer.getByText('ابحث ضمن أمثلة هذا الدرس',{exact:true});
  await quick.press('Enter');
  const local=outer.getByRole('search',{name:'بحث محلي في أمثلة الدرس'});
  const field=local.getByRole('searchbox');
  const phrase='mutable_cursor_lab.py';
  await field.fill(phrase);
  const global=outer.getByRole('link',{name:'ابحث في جميع أمثلة المسار عند الاتصال',exact:true});
  const storage=await page.evaluate(()=>JSON.stringify({...localStorage,...sessionStorage}));
  await global.press('Enter');
  await expect(page).toHaveURL('/learn/examples#example-directory-search');
  await expect(page.getByRole('searchbox')).toHaveValue('');
  await page.goBack();await expect(page).toHaveURL(origin);
  await expect(field).toHaveValue(phrase);
  await expect(global).toBeFocused();
  await expect(quick.locator('..')).toHaveAttribute('open','');
  await global.press('Escape');await expect(field).toBeFocused();await expect(field).toHaveValue(phrase);
  expect(await page.evaluate(()=>JSON.stringify({...localStorage,...sessionStorage}))).toBe(storage);
  expect(await page.evaluate(()=>JSON.stringify(history.state))).not.toContain(phrase);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
});

test('local search return opens the disclosure from a plain lesson address and does not persist after reload',async({page})=>{
  await page.setViewportSize({width:320,height:800});
  const route='/learn/react-components-state';
  await page.goto(route);
  const index=page.locator('#reader-example-index');
  const outer=index.locator('..');
  if(await outer.getAttribute('open')===null)await index.press('Enter');
  const summary=outer.getByText('ابحث ضمن أمثلة هذا الدرس',{exact:true});
  await summary.press('Enter');
  const field=outer.getByRole('searchbox',{name:'عنوان المثال أو اسم الكود'});
  const phrase='private-fixture-987.mjs';
  await field.fill(phrase);
  const link=outer.getByRole('link',{name:'ابحث في جميع أمثلة المسار عند الاتصال',exact:true});
  // No actual network drop: expose the observed signal before the offline
  // event arrives, exercise the guard on a middle-button activation.
  await page.evaluate(()=>Object.defineProperty(navigator,'onLine',{configurable:true,value:false}));
  const prevented=await link.evaluate(node=>!node.dispatchEvent(new MouseEvent('auxclick',{bubbles:true,cancelable:true,button:1})));
  expect(prevented).toBe(true);
  await expect(link).toHaveAttribute('aria-disabled','true');
  await expect(link).not.toHaveAttribute('href',/.+/);
  await page.evaluate(()=>{Object.defineProperty(navigator,'onLine',{configurable:true,value:true});window.dispatchEvent(new Event('online'));});
  await expect(link).toHaveAttribute('href','/learn/examples#example-directory-search');
  await link.press('Enter');await expect(page).toHaveURL('/learn/examples#example-directory-search');
  await expect(page.getByRole('searchbox')).toHaveValue('');
  await page.goBack();await expect(page).toHaveURL(route);
  await expect(field).toHaveValue(phrase);await expect(link).toBeFocused();
  await expect(outer).toHaveAttribute('open','');await expect(summary.locator('..')).toHaveAttribute('open','');
  await page.reload();
  if(await outer.getAttribute('open')===null)await index.press('Enter');
  if(await summary.locator('..').getAttribute('open')===null)await summary.press('Enter');
  await expect(field).toHaveValue('');await expect(link).toHaveCount(0);
});

test('a genuinely cached reader reconnects, opens the online directory, and restores the local search on Back',async({page,context})=>{
  await page.setViewportSize({width:320,height:800});
  const route='/learn/react-components-state';
  const origin=route+'#reader-example-index-open';
  await page.goto(route);
  await expect.poll(()=>page.evaluate(()=>Boolean(navigator.serviceWorker?.controller)),{timeout:20000}).toBe(true);
  const save=page.getByRole('button',{name:'حفظ للمطالعة بدون إنترنت',exact:true});
  await expect(save).toBeEnabled();await save.press('Enter');
  await expect(page.getByRole('button',{name:'إزالة النسخة المحفوظة بدون إنترنت',exact:true})).toBeVisible({timeout:90000});
  const fresh=await context.newPage();await fresh.setViewportSize({width:320,height:800});
  const cdp=await context.newCDPSession(fresh);await cdp.send('Network.enable');await cdp.send('Network.setCacheDisabled',{cacheDisabled:true});
  await page.close();await context.setOffline(true);
  // A fresh Chromium page created under network emulation does not always
  // expose an offline navigator signal; model the signal independently of
  // the actual disconnected navigation, as the reader's contract does.
  await fresh.addInitScript(()=>Object.defineProperty(navigator,'onLine',{configurable:true,value:false}));
  expect((await fresh.goto(origin))?.fromServiceWorker()).toBe(true);
  const outer=fresh.locator('#reader-example-index').locator('..');
  await outer.getByText('ابحث ضمن أمثلة هذا الدرس',{exact:true}).press('Enter');
  const field=outer.getByRole('searchbox',{name:'عنوان المثال أو اسم الكود'});
  const phrase='mutable_cursor_lab.py';
  await field.fill(phrase);
  const link=outer.getByRole('link',{name:'ابحث في جميع أمثلة المسار عند الاتصال',exact:true});
  await expect(link).toHaveAttribute('aria-disabled','true');
  await field.press('Enter');await expect(link).toBeFocused();
  await context.setOffline(false);
  await fresh.evaluate(()=>{Object.defineProperty(navigator,'onLine',{configurable:true,value:true});window.dispatchEvent(new Event('online'));});
  await expect(link).toHaveAttribute('href','/learn/examples#example-directory-search');
  await expect(link).toBeFocused();
  await link.press('Enter');await expect(fresh).toHaveURL('/learn/examples#example-directory-search');
  await expect(fresh.getByRole('searchbox')).toHaveValue('');
  await fresh.goBack();await expect(fresh).toHaveURL(origin);
  await expect(field).toHaveValue(phrase);await expect(link).toBeFocused();
  await fresh.evaluate(()=>document.documentElement.style.fontSize='32px');
  expect(await fresh.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
  await link.press('Escape');await expect(field).toBeFocused();
});
