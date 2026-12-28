import { expect,test,type Page } from '@playwright/test';
import { spawnSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';

type Names={key:string;names:string[]};
async function readGlobal(page:Page):Promise<Names[]>{
  return page.locator('a[data-authored-example]').evaluateAll(nodes=>nodes.flatMap(node=>{
    const names=Array.from(node.parentElement!.querySelectorAll('[data-example-code-filename]')).map(el=>el.textContent!);
    return names.length?[{key:node.getAttribute('data-authored-example')!,names}]:[];
  }));
}
async function readLocal(page:Page,slug:string,mode:'reader'|'archive'):Promise<Names[]>{
  const entries=page.locator('a[id^="'+mode+'-example-'+(mode==='reader'?'index-link-':'link-')+'"]');
  return entries.evaluateAll((nodes,slug)=>nodes.flatMap(node=>{
    const names=Array.from(node.parentElement!.querySelectorAll('[data-example-code-filename]')).map(el=>el.textContent!);
    return names.length?[{key:slug+node.getAttribute('href'),names}]:[];
  }),slug);
}

const examples=[
  ['python-backend-foundation','python-iterator-validation-proof','iterator_validation_lab.py','copy'],
  ['python-backend-foundation','python-zip-identity-proof','zip_identity_lab.py','copy'],
  ['python-backend-foundation','python-type-hints-lab','quantity_lab.py','core-files'],
  ['python-backend-foundation','python-csv-roundtrip-proof','csv_roundtrip_lab.py','copy'],
  ['frontend-backend-integration','integration-conditional-write-proof','conditional_write_lab.mjs','supplemental-examples'],
  ['frontend-backend-integration','api-read-revalidation-proof','read_revalidation_lab.mjs','copy'],
  ['database-performance-engineering','db-left-join-filter-proof','outer_join_lab.py','copy'],
  ['vercel-frontend-deployment','next-server-render-env-proof','app/render-dynamic-lab/page.jsx','copy'],
] as const;

for(const javaScriptEnabled of [true,false]){
  test('native local example indexes show real code names separately from material kind (scripts '+javaScriptEnabled+')',async({browser,baseURL})=>{
    const context=await browser.newContext({baseURL,javaScriptEnabled,viewport:{width:320,height:800}});
    try{
      const page=await context.newPage();
      let downloads=0;page.on('download',()=>downloads++);
      await page.goto('/learn/examples');
      const expected=await readGlobal(page);
      for(const [slug,id,filename,kind] of examples){
        await page.goto('/learn/'+slug+'#reader-example-index-open');
        const details=page.locator('#reader-example-index').locator('..');
        if(javaScriptEnabled)await expect(details).toHaveAttribute('open','');
        else if(await details.getAttribute('open')===null)await details.locator('summary').press('Enter');
        expect(await readLocal(page,slug,'reader')).toEqual(expected.filter(item=>item.key.startsWith(slug+'#')));
        const link=page.locator('#reader-example-index-link-'+id);
        const hint=page.locator('#reader-example-hint-'+id);
        await expect(link).toHaveAttribute('aria-describedby','reader-example-hint-'+id);
        await expect(link).toHaveAccessibleDescription(new RegExp(filename.replace('.','\\.')));
        await expect(hint.locator('[data-example-hint-kind="'+kind+'"]')).toBeVisible();
        await expect(hint.locator('[data-example-code-filename]')).toHaveText(filename);
        await expect(hint.locator('[data-example-code-filename]')).toHaveAttribute('dir','ltr');
        await expect(hint).toContainText('ليس رابط تنزيل');
        expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        await link.press('Enter');
        await expect(page).toHaveURL('/learn/'+slug+'#'+id);
        await expect(page.locator('#'+id)).toBeFocused();
        await expect(page.locator('#'+id).locator('..').locator('.code-header .code-lang')).toContainText(filename);
        expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
        await page.emulateMedia({media:'print'});
        await expect(hint).toBeHidden();
        await expect(page.locator('#'+id)).toBeVisible();
        await page.emulateMedia({media:'screen'});
      }
      expect(downloads).toBe(0);
    }finally{await context.close();}
  });
}

test('the exact saved reader shows its own native code filenames without the site index',async({page,context})=>{
  await page.setViewportSize({width:320,height:800});
  const slug='python-backend-foundation';
  const base='/learn/'+slug;
  await page.goto(base+'#reader-example-index-open');
  const index=page.locator('#reader-example-index').locator('..');
  await expect(index).toHaveAttribute('open','');
  const before=await readLocal(page,slug,'reader');
  expect(before.some(row=>row.names.includes('csv_roundtrip_lab.py'))).toBe(true);
  await expect.poll(()=>page.evaluate(()=>Boolean(navigator.serviceWorker?.controller)),{timeout:20000}).toBe(true);
  await page.getByRole('button',{name:'حفظ للمطالعة بدون إنترنت',exact:true}).click();
  const saved=page.getByRole('button',{name:'إزالة النسخة المحفوظة بدون إنترنت',exact:true});
  const error=page.locator('[aria-label="أدوات قراءة الموضوع"]').getByRole('alert');
  await expect(saved.or(error)).toBeVisible({timeout:90000});
  if(await error.isVisible())throw Error(await error.innerText());
  await context.addInitScript(()=>Object.defineProperty(navigator,'onLine',{configurable:true,value:false}));
  const fresh=await context.newPage();
  await fresh.setViewportSize({width:320,height:800});
  const cdp=await context.newCDPSession(fresh);
  await cdp.send('Network.enable');
  await cdp.send('Network.setCacheDisabled',{cacheDisabled:true});
  await page.close();
  await context.setOffline(true);
  expect((await fresh.goto(base+'#reader-example-index-open'))?.fromServiceWorker()).toBe(true);
  await expect(fresh.locator('#reader-example-index').locator('..')).toHaveAttribute('open','');
  expect(await readLocal(fresh,slug,'reader')).toEqual(before);
  const local=fresh.locator('#reader-example-index-link-python-csv-roundtrip-proof');
  await expect(local).toHaveAccessibleDescription(/csv_roundtrip_lab\.py/);
  await expect(fresh.locator('[data-reader-example-directory] a,[data-reader-example-directory] [role=link]')).toHaveAttribute('aria-disabled','true');
  await local.press('Enter');
  await expect(fresh.locator('#python-csv-roundtrip-proof')).toBeFocused();
  expect(await fresh.evaluate(slug=>localStorage.getItem('ai-agents-reader-place-v1:'+slug),slug)).toBeNull();
});

test('all extracted named lesson indexes match the bundled global filenames, both ZIPs',async({page,browser},testInfo)=>{
  await page.goto('/learn/examples');
  const expected=await readGlobal(page);
  expect(expected.length).toBeGreaterThan(100);
  await page.goto('/dashboard');
  await expect(page.getByTestId('archive-readiness')).toContainText('الحزمتان جاهزتان للتجهيز',{timeout:30000});
  const context=await browser.newContext({offline:true,javaScriptEnabled:false,viewport:{width:320,height:800}});
  try{
    const reader=await context.newPage(),network:string[]=[];
    reader.on('request',r=>{if(/^https?:/.test(r.url()))network.push(r.url());});
    for(const [label,kind] of [['تنزيل مواد المسار فقط','materials'],['تنزيل الحزمة مع سجلاتي','personal']] as const){
      const [file]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:label,exact:true}).press('Enter')]);
      const root=testInfo.outputPath(kind);
      const unzip=spawnSync('python3',['-m','zipfile','-e',await file.path(),root],{encoding:'utf8'});
      expect(unzip.status,unzip.stderr).toBe(0);
      await reader.goto(pathToFileURL(root+'/resources/examples.html').href);
      const actual=await reader.locator('a[data-archive-authored-example]').evaluateAll(nodes=>nodes.flatMap(node=>{
        const names=Array.from(node.parentElement!.querySelectorAll('[data-example-code-filename]')).map(el=>el.textContent!);
        return names.length?[{key:node.getAttribute('data-archive-authored-example')!,names}]:[];
      }));
      expect(actual).toEqual(expected);
      const slugs=[...new Set(actual.map(item=>item.key.split('#')[0]))];
      for(const slug of slugs){
        const url=pathToFileURL(root+'/course/topics/'+slug+'/lesson.html').href;
        await reader.goto(url+'#archive-example-index');
        expect(await readLocal(reader,slug,'archive')).toEqual(actual.filter(item=>item.key.startsWith(slug+'#')));
        expect(await reader.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
      }
      console.log(kind,'named lessons',slugs.length,'names',actual.flatMap(row=>row.names).length);
      for(const [slug,id,filename,material] of examples){
        const url=pathToFileURL(root+'/course/topics/'+slug+'/lesson.html').href;
        await reader.goto(url+'#archive-example-index');
        const link=reader.locator('#archive-example-link-'+id);
        const hint=reader.locator('#archive-example-hint-'+id);
        await expect(hint.locator('[data-example-code-filename]')).toHaveText(filename);
        await expect(hint.locator('[data-example-hint-kind="'+material+'"]')).toBeVisible();
        await expect(link).toHaveAccessibleDescription(new RegExp(filename.replace('.','\\.')));
        await link.press('Enter');
        await expect(reader.locator('#'+id)).toBeFocused();
        const back=reader.getByRole('link',{name:'ارجع لنفس المثال في فهرس هذا الملف',exact:true}).and(reader.locator('a[href="#archive-example-link-'+id+'"]'));
        await expect(back).toHaveCount(1);
        await back.press('Enter');
        await expect(link).toBeFocused();
      }
    }
    expect(network).toEqual([]);
  }finally{await context.close();}
});
