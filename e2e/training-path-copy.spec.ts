import {expect,test} from '@playwright/test';

const route='/learn/training-files';
const quantityPath='course/topics/python-backend-foundation/labs/quantity_lab.py';
const packPath='course/topics/nextjs-app-router/build-sources/README.md';
const searchName='بحث أسماء ملفات التدريب';
test.use({viewport:{width:320,height:800}});

test('copies only the published relative file or README path, never the search phrase, URL or ZIP name',async({page,context})=>{
  await context.grantPermissions(['clipboard-read','clipboard-write']);
  let downloads=0;page.on('download',()=>downloads++);
  await page.goto(route);
  const search=page.getByRole('search',{name:searchName}),field=search.getByRole('searchbox');
  const list=search.getByRole('list',{name:'نتائج بحث أسماء الملفات'});
  await field.fill('«QUANTITY_LAB.PY»،');
  const details=list.locator('details');
  await details.locator('summary').press('Enter');
  const copy=details.getByRole('button',{name:'نسخ المسار: quantity_lab.py',exact:true});
  await expect(copy).toBeEnabled();
  expect((await copy.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await copy.press('Enter');
  await expect.poll(()=>page.evaluate(()=>navigator.clipboard.readText())).toBe(quantityPath);
  await expect(copy).toBeFocused();
  await expect(details.getByText('تم نسخ المسار.',{exact:true})).toBeVisible();
  await expect(details.getByText('مش مسار جهازك ولا أمر تشغيل',{exact:false})).toBeVisible();
  await field.fill(packPath);
  const publishedCopy=details.getByRole('button',{name:'نسخ المسار: next-layout-lab-sources.zip',exact:true});
  await expect(publishedCopy).toHaveCount(1);
  await expect(publishedCopy).toBeEnabled();
  await publishedCopy.press('Enter');
  await expect.poll(()=>page.evaluate(()=>navigator.clipboard.readText())).toBe(packPath);
  await expect(details.locator('[data-extracted-path]')).toHaveText(packPath);
  await expect(details).toContainText('وليس ZIP آخر');
  await expect(page).toHaveURL(route);
  await expect(field).toHaveValue(packPath);
  expect(downloads).toBe(0);
  await page.evaluate(()=>document.documentElement.style.fontSize='32px');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
});

test('a refused path copy provides exact LTR manual text and restores keyboard focus',async({page})=>{
  await page.addInitScript(()=>Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:()=>Promise.reject(new DOMException('Denied','NotAllowedError'))}}));
  await page.goto(route);
  const search=page.getByRole('search',{name:searchName}),field=search.getByRole('searchbox');
  await field.fill(quantityPath);
  const details=search.getByRole('list',{name:'نتائج بحث أسماء الملفات'}).locator('details');
  const copy=details.getByRole('button',{name:'نسخ المسار: quantity_lab.py',exact:true});
  await expect(copy).toBeEnabled();
  await copy.press('Enter');
  await expect(details.getByText('تعذر النسخ التلقائي.',{exact:false})).toBeVisible();
  await expect(details.getByText('تم نسخ المسار.',{exact:true})).toHaveCount(0);
  const manual=details.getByRole('textbox',{name:'نص المسار للنسخ اليدوي : quantity_lab.py'});
  await expect(manual).toHaveValue(quantityPath);
  await expect(manual).toHaveAttribute('dir','ltr');
  await expect(manual).toHaveAttribute('readonly','');
  await details.getByRole('button',{name:'تحديد نص المسار : quantity_lab.py'}).press('Enter');
  await expect(manual).toBeFocused();
  expect(await manual.evaluate((el:HTMLTextAreaElement)=>[el.selectionStart,el.selectionEnd])).toEqual([0,quantityPath.length]);
  await manual.press('Escape');
  await expect(manual).toHaveCount(0);
  await expect(copy).toBeFocused();
  await expect(field).toHaveValue(quantityPath);
  await copy.press('Escape');
  await expect(field).toBeFocused();
  await expect(field).toHaveValue(quantityPath);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
});

test('changing the search while a clipboard write is pending cannot race the next path copy',async({page})=>{
  await page.addInitScript(()=>{
    const writes:string[]=[];
    let release:()=>void;
    Object.defineProperty(window,'testPathClipboard',{value:{writes,release:()=>release()}});
    Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:(text:string)=>{
      writes.push(text);
      return writes.length===1?new Promise<void>(resolve=>{release=resolve;}):Promise.resolve();
    }}});
  });
  await page.goto(route);
  const search=page.getByRole('search',{name:searchName}),field=search.getByRole('searchbox');
  const list=search.getByRole('list',{name:'نتائج بحث أسماء الملفات'});
  await field.fill(quantityPath);
  const first=list.getByRole('button',{name:'نسخ المسار: quantity_lab.py',exact:true});
  await expect(first).toBeEnabled();await first.press('Enter');
  await expect(first).toHaveAttribute('aria-disabled','true');
  await field.fill(packPath);
  const next=list.getByRole('button',{name:'نسخ المسار: next-layout-lab-sources.zip',exact:true});
  await expect(first).toHaveCount(0);
  await expect(next).toHaveAttribute('aria-disabled','true');
  await next.press('Enter');
  expect(await page.evaluate(()=>(window as unknown as {testPathClipboard:{writes:string[]}}).testPathClipboard.writes)).toEqual([quantityPath]);
  await page.evaluate(()=>(window as unknown as {testPathClipboard:{release:()=>void}}).testPathClipboard.release());
  await expect(next).not.toHaveAttribute('aria-disabled','true');
  await next.press('Enter');
  await expect.poll(()=>page.evaluate(()=>(window as unknown as {testPathClipboard:{writes:string[]}}).testPathClipboard.writes)).toEqual([quantityPath,packPath]);
  await expect(list.getByText('تم نسخ المسار.',{exact:true})).toBeVisible();
});

test('native static archive paths remain readable without scripts and no copy is claimed',async({browser,baseURL})=>{
  const context=await browser.newContext({baseURL,javaScriptEnabled:false,viewport:{width:320,height:800}});
  try{
    const page=await context.newPage();await page.goto(route);
    const row=page.locator('[data-training-path="'+quantityPath+'"]');
    await row.locator('summary').press('Enter');
    await expect(row.locator('[data-extracted-path]')).toHaveText(quantityPath);
    await expect(row.locator('[data-extracted-path]')).toBeVisible();
    await expect(row.getByRole('button',{name:/نسخ المسار/})).toHaveCount(0);
    await expect(page.getByText('تم نسخ المسار.',{exact:true})).toHaveCount(0);
  }finally{await context.close();}
});
