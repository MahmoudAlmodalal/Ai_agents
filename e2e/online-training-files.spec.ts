import { expect,test,type Locator } from '@playwright/test';
import {trainingFileEntryId} from '../src/lib/trainingFileIndex';

const route='/learn/training-files';
const kinds=['core-files','core-packs','diagram-files','production-files','production-worksheets','training-log','next-action-card'];
const counts=[53,3,5,7,7,1,1];

for(const javaScriptEnabled of [true,false]){
  test(`online training filename index opens exact explanations, not automatic downloads (scripts ${javaScriptEnabled})`,async({browser,baseURL},testInfo)=>{
    const context=await browser.newContext({baseURL,javaScriptEnabled,viewport:{width:320,height:800}});
    try{
      const page=await context.newPage();
      let downloads=0;
      page.on('download',()=>downloads++);
      await page.goto('/learn');
      await page.locator('#learn-quick-training-files').press('Enter');
      await expect(page).toHaveURL(route);
      await expect(page.getByRole('heading',{level:1})).toHaveText('فهرس أسماء ملفات التدريب');
      await expect(page.getByText('فتح الاسم يوصلك',{exact:false})).toBeVisible();
      const nav=page.getByRole('navigation',{name:'أنواع ملفات التدريب',exact:true});
      await expect(nav.getByRole('link')).toHaveCount(7);
      for(const [index,kind] of kinds.entries()){
        await nav.getByRole('link').nth(index).press('Enter');
        await expect(page.locator('#'+kind)).toBeFocused();
        const section=page.locator('section[aria-labelledby="'+kind+'"]');
        const rows=section.locator('[data-training-kind]');
        await expect(rows).toHaveCount(counts[index]);
        const texts=await rows.locator('a bdi').allTextContents();
        expect(texts).toEqual([...texts].sort((a,b)=>a.localeCompare(b,'en')));
        for(const link of await rows.getByRole('link').all()){
          expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
          await expect(link).not.toHaveAttribute('download');
          expect(await link.locator('bdi').evaluate(el=>{
            const range=document.createRange();range.selectNodeContents(el);return range.getClientRects().length;
          })).toBe(1);
        }
        const pathPairs=await rows.evaluateAll(items=>items.map(row=>({
          expected:row.getAttribute('data-training-path'),
          shown:row.querySelector('[data-extracted-path]')?.textContent,
        })));
        expect(pathPairs.every(pair=>pair.expected===pair.shown)).toBe(true);
        const firstRow=rows.first();
        const disclosure=firstRow.locator('details summary');
        const exactPath=firstRow.locator('[data-extracted-path]');
        await expect(exactPath).toBeHidden();
        expect((await disclosure.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        await disclosure.press('Enter');
        await expect(disclosure).toBeFocused();
        await expect(exactPath).toBeVisible();
        expect(await exactPath.textContent()).toBe(await firstRow.getAttribute('data-training-path'));
        if(kind==='core-packs'){
          await expect(firstRow).toContainText('وليس ZIP آخر');
          await section.screenshot({path:testInfo.outputPath('online-training-packs-320.png')});
        }
        expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
        await disclosure.press('Enter');
        await expect(exactPath).toBeHidden();
        await section.getByRole('link',{name:'ارجع لفهرس الأنواع'}).press('Enter');
        await expect(nav).toBeFocused();
      }
      expect(downloads).toBe(0);
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
      await page.getByRole('link',{name:'افتح شرح الملف: quantity_lab.py',exact:true}).press('Enter');
      await expect(page).toHaveURL('/learn/python-backend-foundation#python-type-hints-lab');
      await expect(page.locator('#python-type-hints-lab')).toBeFocused();
      const link=page.locator('a[download="quantity_lab.py"]');
      await expect(link).toHaveCount(1);
      expect(downloads).toBe(0);
      const [file]=await Promise.all([page.waitForEvent('download'),link.press('Enter')]);
      expect(file.suggestedFilename()).toBe('quantity_lab.py');
      await page.goBack();
      await page.getByRole('link',{name:'ارجع لمسار التعلم'}).press('Enter');
      await expect(page.locator('#learn-quick-training-files')).toBeFocused();
      await page.goto('/templates');
      await page.getByRole('link',{name:'افتح فهرس أسماء ملفات التدريب',exact:true}).press('Enter');
      await expect(page).toHaveURL(route);
      expect(downloads).toBe(1);
    }finally{await context.close();}
  });
}

test('all 77 online filename links resolve to their actual native download on the lesson or shared resource page',async({page,request})=>{
  await page.goto(route);
  const entries=await page.locator('[data-training-kind]').evaluateAll(rows=>rows.map(row=>({filename:row.querySelector('bdi')!.textContent!,href:row.querySelector('a')!.getAttribute('href')!})));
  expect(entries).toHaveLength(77);
  const paths=[...new Set(entries.map(e=>e.href.split('#')[0]))];
  for(let i=0;i<paths.length;i+=5){
    const results=await Promise.all(paths.slice(i,i+5).map(async path=>{
      const response=await request.get(path);
      expect(response.status(),path).toBe(200);
      return {path,html:await response.text()};
    }));
    for(const {path,html} of results){
      const matches=entries.filter(e=>e.href.split('#')[0]===path);
      const checks=await page.evaluate(({html,matches})=>{
        const doc=new DOMParser().parseFromString(html,'text/html');
        return matches.map(({filename,href})=>({filename,anchor:!!doc.getElementById(href.split('#')[1]),download:Array.from(doc.querySelectorAll('a[download]')).some(a=>a.getAttribute('download')===filename&&a.getAttribute('href')?.startsWith('data:'))}));
      },{html,matches});
      for(const check of checks)expect(check,`${path}: ${check.filename}`).toEqual({filename:check.filename,anchor:true,download:true});
    }
  }
});

test('filename finder supports partial names, exact archive paths, keyboard return and private local query',async({page},testInfo)=>{
  await page.setViewportSize({width:320,height:800});
  await page.goto(route);
  const search=page.getByRole('search',{name:'بحث أسماء ملفات التدريب'});
  const field=search.getByRole('searchbox',{name:'ابحث باسم ملف التدريب'});
  const results=search.getByRole('list',{name:'نتائج بحث أسماء الملفات'});
  let downloads=0;
  page.on('download',()=>downloads++);
  await expect(field).toBeVisible();
  await expect(page.locator('[data-training-kind]')).toHaveCount(77);
  await field.fill('sources zip');
  await expect(search.getByRole('status')).toHaveText('أسماء ملفات مطابقة: 3');
  await expect(results.locator('a[data-file-result]')).toHaveCount(3);
  await expect(results.locator('a[data-training-download-saved-result]')).toHaveCount(3);
  expect(await results.locator('a bdi').allTextContents()).toEqual(['next-layout-lab-sources.zip','next-public-build-sources.zip','react-row-keys-sources.zip']);
  await field.press('Enter');
  const first=results.locator('a[data-file-result]').first();
  await expect(first).toBeFocused();
  await expect(page).toHaveURL(route);
  await first.press('Escape');
  await expect(field).toBeFocused();
  await expect(field).toHaveValue('sources zip');
  await field.press('Escape');
  await expect(field).toHaveValue('');
  await expect(results).toHaveCount(0);

  const packPath='course/topics/nextjs-app-router/build-sources/README.md';
  await field.fill(packPath);
  await expect(search.getByRole('status')).toHaveText('مطابقة مسار داخل الحزمة: 1');
  await expect(results).toContainText(packPath);
  await expect(results.locator('[data-extracted-path]')).toBeVisible();
  await expect(results.locator('[data-extracted-path]')).toHaveText(packPath);
  await expect(results).toContainText('وليس ZIP آخر');

  await expect(results.locator('a[data-file-result]')).toHaveAttribute('href','/learn/nextjs-app-router#next-navigation-state-example');
  await expect(page).toHaveURL(route);
  await search.screenshot({path:testInfo.outputPath('training-file-search-320.png')});
  await field.fill('«QUANTITY_LAB.PY»،');
  await expect(search.getByRole('status')).toHaveText('مطابقة اسم الملف: 1');
  const pathDisclosure=results.locator('summary');
  await expect(pathDisclosure).toHaveAccessibleName('مسار الملف بعد فك الحزمة: quantity_lab.py');
  await expect(results.locator('[data-extracted-path]')).toBeHidden();
  await pathDisclosure.press('Enter');
  await expect(results.locator('[data-extracted-path]')).toBeVisible();
  await expect(results.locator('[data-extracted-path]')).toHaveText('course/topics/python-backend-foundation/labs/quantity_lab.py');
  await expect(pathDisclosure).toBeFocused();
  await pathDisclosure.press('Escape');
  await expect(field).toBeFocused();

  const link=results.getByRole('link',{name:'افتح شرح نتيجة البحث: quantity_lab.py'});
  await field.press('Enter');
  await expect(link).toBeFocused();
  await expect(page).toHaveURL(route);
  await link.press('Enter');
  await expect(page).toHaveURL('/learn/python-backend-foundation#python-type-hints-lab');
  await expect(page.locator('#python-type-hints-lab')).toBeFocused();
  await page.goBack();
  await expect(page).toHaveURL(route);
  await expect(field).toHaveValue('«QUANTITY_LAB.PY»،');
  await expect(link).toBeFocused();
  await expect(pathDisclosure.locator('..')).toHaveAttribute('open','');
  await expect(results.locator('[data-extracted-path]')).toBeVisible();

  const privateQuery='/tmp/private-project-8493/quantity_lab.py';
  await field.fill(privateQuery);
  await expect(search.getByRole('status')).toHaveText('ما لقينا اسم ملف مطابق في فهرس التدريب.');
  await expect(results).toHaveCount(0);
  await field.press('Enter');
  await expect(page).toHaveURL(route);
  expect(await page.evaluate(value=>[JSON.stringify(localStorage),JSON.stringify(sessionStorage),location.href].some(text=>text.includes(value)),privateQuery)).toBe(false);
  await expect(page.locator('[data-training-kind]')).toHaveCount(77);
  await search.getByRole('button',{name:'runbook.md',exact:true}).press('Enter');
  await expect(field).toHaveValue('runbook.md');
  await expect(field).toBeFocused();
  await expect(results.getByRole('link')).toHaveAttribute('href','/learn/production/19#incident-runbook-worksheet');
  await search.getByRole('button',{name:'امسح البحث'}).press('Enter');
  await expect(field).toBeFocused();
  await expect(field).toHaveValue('');
  await expect(results).toHaveCount(0);
  expect(downloads).toBe(0);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
});

test('training directory remains fully usable with scripts disabled',async({browser,baseURL})=>{
  const context=await browser.newContext({baseURL,javaScriptEnabled:false,viewport:{width:320,height:800}});
  try{
    const page=await context.newPage();
    await page.goto(route);
    await expect(page.getByText('الفهرس الكامل متاح بالأسفل حتى بدون JavaScript.',{exact:false})).toBeVisible();
    await expect(page.getByRole('searchbox',{name:'ابحث باسم ملف التدريب'})).toHaveCount(0);
    await expect(page.locator('[data-training-kind]')).toHaveCount(77);
    await page.getByRole('link',{name:'افتح شرح الملف: runbook.md',exact:true}).press('Enter');
    await expect(page).toHaveURL('/learn/production/19#incident-runbook-worksheet');
    await expect(page.locator('a[download="runbook.md"]')).toHaveCount(1);
  }finally{await context.close();}
});

async function expectUncovered(target:Locator){
  await expect(target).toBeFocused();
  await expect.poll(()=>target.evaluate(el=>{
    const bounds=el.getBoundingClientRect();
    const header=document.querySelector('.site-header-main')?.getBoundingClientRect().bottom??0;
    return bounds.top>=header-1&&bounds.bottom<=innerHeight+1;
  })).toBe(true);
}

const quantityEntry=trainingFileEntryId('course/topics/python-backend-foundation/labs/quantity_lab.py');

for(const javaScriptEnabled of [true,false]){
  test('training directory direct file and group fragments clear the sticky header (scripts '+javaScriptEnabled+')',async({browser,baseURL})=>{
    const context=await browser.newContext({baseURL,javaScriptEnabled,viewport:{width:320,height:800}});
    try{
      const page=await context.newPage();
      let downloads=0;page.on('download',()=>downloads++);
      await page.goto(route+'#'+quantityEntry);
      if(javaScriptEnabled)await expect(page.getByRole('searchbox',{name:'ابحث باسم ملف التدريب'})).toBeVisible();
      const file=page.locator('[id="'+quantityEntry+'"]');
      await expectUncovered(file);
      await expect(file).toHaveAttribute('href','/learn/python-backend-foundation#python-type-hints-lab');
      await expect(file).not.toHaveAttribute('download');
      for(const id of ['production-worksheets','next-action-card',quantityEntry]){
        await page.goto(route+'#'+id);
        await expectUncovered(page.locator('[id="'+id+'"]'));
      }
      await page.evaluate(()=>document.documentElement.style.setProperty('font-size','32px','important'));
      await page.goto(route+'#production-worksheets');
      await expectUncovered(page.locator('#production-worksheets'));
      await page.goto(route+'#'+quantityEntry);
      await expectUncovered(file);
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
      expect(downloads).toBe(0);
    }finally{await context.close();}
  });
}

test('delayed training finder hydration preserves the exact file target or leaves a newly focused control alone',async({browser,baseURL})=>{
  for(const leaveFile of [false,true]){
    const context=await browser.newContext({baseURL,serviceWorkers:'block',viewport:{width:320,height:800}});
    let release=()=>{};
    const gate=new Promise<void>(resolve=>{release=resolve;});
    try{
      const page=await context.newPage();
      let delayed=0;
      await page.route(url=>/\/_next\/static\/chunks\/app\/learn\/training-files\/page-[^/]+\.js$/.test(url.pathname),async route=>{
        delayed++;
        await gate;
        await route.continue();
      });
      await page.goto(route+'#'+quantityEntry,{waitUntil:'commit'});
      const file=page.locator('[id="'+quantityEntry+'"]');
      const search=page.getByRole('search',{name:'بحث أسماء ملفات التدريب'});
      await expect.poll(()=>delayed).toBeGreaterThan(0);
      await expectUncovered(file);
      await expect(search).toHaveCount(0);
      const other=page.getByRole('link',{name:'ارجع لمسار التعلم',exact:true});
      if(leaveFile){
        await other.focus();
        await expect(other).toBeFocused();
      }
      release();
      await expect(search).toBeVisible();
      if(leaveFile){
        await expect(other).toBeFocused();
        await expect(other).toBeInViewport();
      }else{
        await expectUncovered(file);
      }
    }finally{release();await context.close();}
  }
});

test('downloadable training search offers the exact saved lesson card and restores the result independently of file presence',async({page,context})=>{
  test.setTimeout(120000);
  await page.setViewportSize({width:320,height:800});
  const filename='quantity_lab.py',slug='python-backend-foundation';
  const target='/saved#saved-lesson-'+slug;
  const filePath='course/topics/'+slug+'/labs/'+filename;
  const search=page.getByRole('search',{name:'بحث أسماء ملفات التدريب'});
  const field=search.getByRole('searchbox');
  const shortcut=search.locator('a[data-training-download-saved-result]');
  const results=search.getByRole('list',{name:'نتائج بحث أسماء الملفات'});
  let downloads=0;page.on('download',()=>downloads++);
  await page.goto(route);
  await field.fill(filePath);
  await expect(shortcut).toHaveCount(1);
  await expect(shortcut).toHaveAttribute('href',target);
  await expect(shortcut).toHaveAccessibleDescription(/لا يؤكد وجود الملف ولا ينزّله.*بدون بادئة «كود:»/);
  expect((await shortcut.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await expect(results.locator('details')).toHaveAttribute('open','');
  await results.locator('summary').press('Enter');
  await expect(results.locator('details')).not.toHaveAttribute('open','');
  await shortcut.press('Enter');
  await expect(page).toHaveURL(target);
  const missing=page.getByRole('region',{name:'النسخة المطلوبة مش موجودة هون'});
  await expect(missing).toBeFocused();
  await expect(missing).toContainText('الرابط بحدّ ذاته ما بينقل النسخة');
  expect(downloads).toBe(0);
  await page.goBack();
  await expect(field).toHaveValue(filePath);
  await expect(shortcut).toBeFocused();
  await expect(results.locator('details')).not.toHaveAttribute('open','');
  for(const [query,expected] of [
    ['next-layout-lab-sources.zip','/saved#saved-lesson-nextjs-app-router'],
    ['runbook.md',''],
    ['model-comparison.md',''],
    ['borrowhub-acceptance-drafts.md',''],
  ]){
    await field.fill(query);
    await expect(results.locator('a[data-file-result]')).toHaveCount(1);
    if(expected)await expect(shortcut).toHaveAttribute('href',expected);
    else await expect(shortcut).toHaveCount(0);
  }
  await page.goto('/learn/'+slug+'#python-type-hints-lab');
  const native=page.locator('a[download="'+filename+'"]');
  const href=(await native.getAttribute('href'))!;
  expect(href).toMatch(/^data:application\/octet-stream;charset=utf-8,/i);
  const bytes=Buffer.from(decodeURIComponent(href.slice(href.indexOf(',')+1)),'utf8');
  await expect.poll(()=>page.evaluate(()=>Boolean(navigator.serviceWorker?.controller)),{timeout:20000}).toBe(true);
  await page.getByRole('button',{name:'حفظ للمطالعة بدون إنترنت',exact:true}).press('Enter');
  await expect(page.getByRole('button',{name:'إزالة النسخة المحفوظة بدون إنترنت',exact:true})).toBeVisible({timeout:90000});
  await page.goto(route);
  await field.fill(filename);
  await shortcut.press('Enter');
  await expect(page).toHaveURL(target);
  await expect(page.locator('#saved-lesson-'+slug)).toBeFocused();
  const savedQuery=page.getByRole('searchbox',{name:'ابحث في الدروس المحفوظة'});
  await expect(savedQuery).toHaveValue('');
  await expect(missing).toHaveCount(0);
  expect(downloads).toBe(0);
  await page.goBack();
  await expect(shortcut).toBeFocused();
  await expect(field).toHaveValue(filename);
  await shortcut.press('Enter');
  await expect(page.locator('#saved-lesson-'+slug)).toBeFocused();
  await context.setOffline(true);
  await savedQuery.fill(filename);
  const download=page.getByRole('button',{name:'نزّل الملف من النسخة المحفوظة: '+filename,exact:true});
  const [file]=await Promise.all([page.waitForEvent('download'),download.press('Enter')]);
  const {readFile}=await import('node:fs/promises');
  expect(file.suggestedFilename()).toBe(filename);
  expect(await readFile(await file.path())).toEqual(bytes);
  expect(downloads).toBe(1);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
});
