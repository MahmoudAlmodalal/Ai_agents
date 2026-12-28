import { expect, test } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { getAllTopics } from '../src/lib/topicRegistry';
import { onlineTopicTrainingFiles } from '../src/lib/onlineTrainingFiles';
import { readerTrainingFileIndexId,readerTrainingFileLinkId } from '../src/lib/readerTrainingFileLinks';
import { trainingFileEntryId } from '../src/lib/trainingFileIndex';

const entries = onlineTopicTrainingFiles(getAllTopics());
const names=['quantity_lab.py','next-layout-lab-sources.zip','expected-meaning.mmd','broken.mmd','wrong-meaning.mmd','borrowhub-use-case.puml'];
const selected=names.map(name=>entries.find(entry=>entry.filename===name)).filter((entry):entry is NonNullable<typeof entry>=>Boolean(entry));
for (const javascriptEnabled of [true,false]) {
  test(`reader exact file links are native and focus their real source (scripts ${javascriptEnabled})`,async({browser,baseURL})=>{
    const context=await browser.newContext({baseURL,javaScriptEnabled:javascriptEnabled,viewport:{width:320,height:800}});
    try {
      const page=await context.newPage();
      let downloads=0;
      page.on('download',()=>downloads++);
      expect(selected.length).toBe(names.length);
      for(const file of selected){
        await page.goto(file.href.split('#')[0]);
        const nav=page.getByRole('navigation',{name:'ملفات التدريب في هذا الدرس'});
        const entry=nav.getByRole('link',{name:'اعرض خيار تنزيل: '+file.filename,exact:true});
        const id=readerTrainingFileLinkId(file.filename);
        const openerId=readerTrainingFileIndexId(file.filename);
        await expect(entry).toHaveAttribute('href','#'+id);
        await expect(entry).toHaveAttribute('id',openerId);
        await expect(entry).toHaveAccessibleDescription(/لا يبدأ تنزيل أو تشغيل تلقائيًا/);
        expect((await entry.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        const before=downloads;
        await entry.press('Enter');
        const target=page.locator('[id="'+id+'"]');
        await expect(target).toBeFocused();
        await expect(target).toBeInViewport();
        await expect(target).toHaveAttribute('download',file.filename);
        expect(downloads).toBe(before);
        const source=(await target.getAttribute('href'))!;
        const expected=source.includes(';base64,')?Buffer.from(source.split(',')[1],'base64'):Buffer.from(decodeURIComponent(source.slice(source.indexOf(',')+1)));
        const [download]=await Promise.all([page.waitForEvent('download'),target.press('Enter')]);
        expect(download.suggestedFilename()).toBe(file.filename);
        expect(readFileSync(await download.path())).toEqual(expected);
        const back=page.getByRole('link',{name:'ارجع لاختصار الملف في هذا الدرس: '+file.filename,exact:true});
        await back.press('Enter');
        await expect(entry).toBeFocused();
        expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
        if(javascriptEnabled) expect(await page.evaluate(key=>localStorage.getItem(key),'ai-agents-reader-place-v1:'+file.href.split('/')[2].split('#')[0])).toBeNull();
        const directory=page.getByRole('link',{name:'ارجع لمدخل الملف في فهرس التدريب عند الاتصال: '+file.filename,exact:true});
        await directory.press('Enter');
        const directoryTarget=page.locator('#'+trainingFileEntryId(file.path));
        await expect(directoryTarget).toBeFocused();
        await expect.poll(()=>directoryTarget.evaluate(el=>{
          const bounds=el.getBoundingClientRect();
          const header=document.querySelector('.site-header-main')?.getBoundingClientRect().bottom??0;
          return bounds.top>=header-1&&bounds.bottom<=innerHeight+1;
        })).toBe(true);
      }
      await page.goto('/learn/plantuml');
      const nav=page.getByRole('navigation',{name:'ملفات التدريب في هذا الدرس'});
      await expect(nav.getByRole('link')).toHaveCount(1);
      await page.emulateMedia({media:'print'});
      await expect(nav).toBeHidden();
    }finally{await context.close();}
  });
}

test('a fresh genuinely offline reader can still reach and download a contained training source',async({page,context})=>{
  const slug='python-backend-foundation', filename='quantity_lab.py';
  await page.setViewportSize({width:320,height:800});
  await page.goto('/learn/'+slug);
  await expect.poll(()=>page.evaluate(()=>Boolean(navigator.serviceWorker?.controller)),{timeout:20000}).toBe(true);
  const save=page.getByRole('button',{name:'حفظ للمطالعة بدون إنترنت',exact:true});
  await expect(save).toBeEnabled();
  await save.press('Enter');
  await expect(page.getByRole('button',{name:'إزالة النسخة المحفوظة بدون إنترنت',exact:true})).toBeVisible({timeout:60000});
  await context.setOffline(true);
  const fresh=await context.newPage();
  await fresh.setViewportSize({width:320,height:800});
  expect((await fresh.goto('/learn/'+slug))?.fromServiceWorker()).toBe(true);
  const shortcut=fresh.getByRole('link',{name:'اعرض خيار تنزيل: '+filename,exact:true});
  await shortcut.press('Enter');
  const source=fresh.locator('[id="'+readerTrainingFileLinkId(filename)+'"]');
  await expect(source).toBeFocused();
  const href=(await source.getAttribute('href'))!;
  const expected=href.includes(';base64,')?Buffer.from(href.split(',')[1],'base64'):Buffer.from(decodeURIComponent(href.slice(href.indexOf(',')+1)));
  const [download]=await Promise.all([fresh.waitForEvent('download'),source.press('Enter')]);
  expect(download.suggestedFilename()).toBe(filename);
  expect(readFileSync(await download.path())).toEqual(expected);
  await fresh.getByRole('link',{name:'ارجع لاختصار الملف في هذا الدرس: '+filename,exact:true}).press('Enter');
  await expect(shortcut).toBeFocused();
  expect(await fresh.evaluate(()=>localStorage.getItem('ai-agents-reader-place-v1:python-backend-foundation'))).toBeNull();
  expect(await fresh.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
});
