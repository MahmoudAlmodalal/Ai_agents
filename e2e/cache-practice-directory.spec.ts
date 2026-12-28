import {expect,test,type Page} from '@playwright/test';
import {spawnSync} from 'node:child_process';
import {existsSync,readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {CACHE_PRACTICE_CANDIDATES,CACHE_PRACTICE_ID,CACHE_PRACTICE_TITLE,CACHE_PRACTICE_LINK,CACHE_PRACTICE_ARCHIVE_ENTRY_ID} from '../src/lib/cachePracticeExamples';

const route='/learn/examples#'+CACHE_PRACTICE_ID;
const rootRoute='/learn#learn-lab-runtime-python';
const literal=(s:string)=>new RegExp(s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'));

async function inspect(page:Page){
  const catalog=page.getByRole('region',{name:CACHE_PRACTICE_TITLE+' (6)'});
  await expect(catalog.getByRole('heading',{level:2})).toBeFocused();
  await expect(catalog).toContainText('لا تحتاج تثبيت Redis');
  await expect(catalog).toContainText('مهام asyncio داخل عملية واحدة');
  await expect(catalog).toContainText('لا تنزيل مستقل');
  await expect(catalog).toContainText('لا تعتبر المحاكاة إثباتًا لأداء Redis');
  const links=catalog.locator('a[data-cache-practice]');
  await expect(links).toHaveCount(6);
  for(const [index,item] of CACHE_PRACTICE_CANDIDATES.entries()){
    const link=links.nth(index);
    await expect(link).toHaveAccessibleDescription(literal(item.runtime));
    await expect(link).toHaveAccessibleDescription(literal(item.limit));
    await expect(link).toHaveAccessibleDescription(literal(item.filename));
    expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await expect(link).not.toHaveAttribute('download');
  }
  for(const width of [320,1280]){
    await page.setViewportSize({width,height:800});
    for(const size of [16,32]){
      await page.evaluate(size=>document.documentElement.style.setProperty('font-size',size+'px','important'),size);
      for(const link of await links.all()){
        const box=(await link.boundingBox())!;
        expect(box.x).toBeGreaterThanOrEqual(0);
        expect(box.x+box.width).toBeLessThanOrEqual(width+.1);
        expect(box.height).toBeGreaterThanOrEqual(44);
      }
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(width);
    }
  }
  await page.setViewportSize({width:320,height:800});
  await page.evaluate(()=>document.documentElement.style.removeProperty('font-size'));
  return catalog;
}

for(const javaScriptEnabled of [true,false]){
  test('six cache simulations need Python stdlib, not Redis, scripts '+javaScriptEnabled,async({browser,baseURL})=>{
    const context=await browser.newContext({baseURL,javaScriptEnabled,viewport:{width:320,height:800}});
    try{
      const page=await context.newPage();let downloads=0;page.on('download',()=>downloads++);
      await page.goto(rootRoute);
      const runtime=page.locator('section[aria-labelledby="learn-lab-runtime-python"]');
      const before=await runtime.getByRole('listitem').count();
      expect(before).toBeGreaterThan(0);
      await expect(runtime).toContainText('6 تجارب Cache والصلاحيات');
      await expect(page.getByRole('region',{name:'مختبرات برمجية للتشغيل المحلي (56)'}).getByRole('listitem')).toHaveCount(56);
      await runtime.getByRole('link',{name:CACHE_PRACTICE_LINK,exact:true}).press('Enter');
      await expect(page).toHaveURL(route);
      const catalog=await inspect(page);
      for(const item of CACHE_PRACTICE_CANDIDATES){
        const link=catalog.locator('a[data-cache-practice="'+item.slug+'#'+item.anchor+'"]');
        await expect(link).toHaveAttribute('href','/learn/'+item.slug+'#'+item.anchor);
        await link.press('Enter');
        await expect(page.locator('#'+item.anchor)).toBeFocused();
        const region=page.locator('#'+item.anchor).locator('..');
        await expect(region.locator('.code-lang')).toContainText(item.filename);
        if(javaScriptEnabled){
          const source=(await region.locator('pre.code-content code').textContent())!;
          const result=spawnSync('python3',['-I','-B','-c',source],{encoding:'utf8',timeout:15000});
          expect(result.status,item.filename+' '+result.stderr).toBe(0);
          expect(result.stdout.trim(),item.filename).not.toBe('');
        }
        await page.goBack();
        await expect(page).toHaveURL(route);
      }
      await catalog.getByRole('link',{name:'ارجع لفحص بيئة Python لمحاكاة Cache'}).press('Enter');
      await expect(page).toHaveURL(rootRoute);
      await expect(page.locator('#learn-lab-runtime-python')).toBeFocused();
      expect(downloads).toBe(0);
    }finally{await context.close();}
  });
}
test('the same cache simulation directory works from both extracted offline archives without adding files',async({page,browser},testInfo)=>{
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
      const manifest=JSON.parse(readFileSync(root+'/resources/availability-manifest.json','utf8'));
      expect(manifest.trainingFileIndex.entries).toBe(77);
      expect(manifest.includedStandalonePythonLabs).toHaveLength(30);
      const target=pathToFileURL(root+'/resources/examples.html').href;
      if(kind==='materials'){
        await reader.goto(pathToFileURL(root+'/index.html').href);
        await reader.locator('#'+CACHE_PRACTICE_ARCHIVE_ENTRY_ID).press('Enter');
      }else{
        expect(existsSync(root+'/index.html')).toBe(false);
        await reader.goto(target);
        await reader.getByRole('link',{name:CACHE_PRACTICE_LINK,exact:true}).press('Enter');
      }
      await expect(reader).toHaveURL(target+'#'+CACHE_PRACTICE_ID);
      const catalog=await inspect(reader);
      for(const item of CACHE_PRACTICE_CANDIDATES){
        const folder=root+'/course/topics/'+item.slug+'/';
        const link=catalog.locator('a[data-cache-practice="'+item.slug+'#'+item.anchor+'"]');
        expect(existsSync(folder+'labs/'+item.filename)).toBe(false);
        expect(existsSync(folder+'examples/'+item.filename)).toBe(false);
        await link.press('Enter');
        await expect(reader).toHaveURL(pathToFileURL(folder+'lesson.html').href+'#'+item.anchor);
        await expect(reader.locator('#'+item.anchor)).toBeFocused();
        await expect(reader.locator('#'+item.anchor).locator('..').locator('.code-lang')).toContainText(item.filename);
        await reader.goBack();
      }
      const back=catalog.getByRole('link',{name:'ارجع لاختيار تجارب Cache في الحزمة'});
      await expect(back).toHaveCount(kind==='materials'?1:0);
      if(kind==='materials'){
        await back.press('Enter');
        await expect(reader.locator('#'+CACHE_PRACTICE_ARCHIVE_ENTRY_ID)).toBeFocused();
      }
    }
    expect(network).toEqual([]);
  }finally{await context.close();}
});
