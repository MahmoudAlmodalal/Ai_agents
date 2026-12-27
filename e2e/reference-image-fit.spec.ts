import {expect,test,type Page} from '@playwright/test';
import {spawnSync} from 'node:child_process';
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import sharp from 'sharp';
import {getTopicLearningContent} from '../src/lib/learningContent';

const slug='stitch-reference-screen',route='/learn/'+slug,id='reference-image-fit-proof';
const title='مختبر التصميم: نفس مقاس الإطار، هل الصورة نفسها كاملة؟';
const color={white:[255,255,255],dark:[48,48,48],red:[225,29,72],blue:[22,78,174],green:[16,166,80]};

async function pixels(page:Page,id:string){
  const img=page.locator('#'+id);
  await expect.poll(()=>img.evaluate(el=>({ready:(el as HTMLImageElement).complete,w:(el as HTMLImageElement).naturalWidth,h:(el as HTMLImageElement).naturalHeight}))).toEqual({ready:true,w:600,h:300});
  const size=await img.boundingBox();
  expect(size?.width).toBe(240);expect(size?.height).toBe(240);
  const {data,info}=await sharp(await img.screenshot({scale:'css'})).removeAlpha().raw().toBuffer({resolveWithObject:true});
  // A fractional CSS origin can round the captured pixel rectangle outward
  // by one. The measured element is still 240x240; sample interior points.
  expect(info.width).toBeGreaterThanOrEqual(240);
  expect(info.width).toBeLessThanOrEqual(241);
  expect(info.height).toBeGreaterThanOrEqual(240);
  expect(info.height).toBeLessThanOrEqual(241);
  expect(info.channels).toBe(3);
  return (x:number,y:number)=>Array.from(data.subarray((y*info.width+x)*3,(y*info.width+x)*3+3));
}

async function verifyLab(page:Page){
  const sourceUris=await page.locator('img').evaluateAll(imgs=>imgs.map(img=>img.getAttribute('src')));
  expect(sourceUris).toHaveLength(4);
  expect(new Set(sourceUris).size).toBe(1);
  const contain=await pixels(page,'contain');
  expect(contain(120,10)).toEqual(color.white);
  expect(contain(20,120)).toEqual(color.red);
  expect(contain(220,120)).toEqual(color.blue);
  expect(contain(120,120)).toEqual(color.green);
  expect(contain(120,160)).toEqual(color.dark);
  const cover=await pixels(page,'cover');
  expect(cover(120,10)).toEqual(color.dark);
  expect(cover(20,120)).toEqual(color.dark);
  expect(cover(220,120)).toEqual(color.dark);
  expect(cover(120,160)).toEqual(color.green);
  const left=await pixels(page,'cover-left');
  expect(left(20,120)).toEqual(color.red);
  expect(left(220,30)).toEqual(color.dark);
  const fill=await pixels(page,'fill');
  expect(fill(20,120)).toEqual(color.red);
  expect(fill(220,120)).toEqual(color.blue);
  expect(fill(120,10)).toEqual(color.dark);
  expect(fill(120,160)).toEqual(color.green);
  expect(fill(160,120)).toEqual(color.dark);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe((await page.viewportSize())!.width);
}

for(const javaScriptEnabled of [true,false]){
  test('reference image fit example is reachable in the actual reader (scripts '+javaScriptEnabled+')',async({browser,baseURL})=>{
    const context=await browser.newContext({baseURL,javaScriptEnabled,viewport:{width:320,height:800}});
    try{
      const page=await context.newPage();
      await page.goto(route+'#'+id);
      const example=page.getByRole('region',{name:title,exact:true});
      await expect(example.getByRole('heading')).toBeFocused();
      const source=(await example.locator('pre code').textContent())!;
      expect(source).toContain('object-fit: contain');
      expect(source).toContain('object-position: left center');
      const summary=example.locator('summary');
      expect((await summary.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await summary.press('Enter');
      await expect(example.locator('details')).toContainText('فتختفي العلامتان الطرفيتان');
      await expect(example).toContainText('لا تشغيل Google Stitch');
      if(javaScriptEnabled){
        await context.grantPermissions(['clipboard-read','clipboard-write']);
        await example.getByRole('button',{name:'نسخ مختبر مقاس وقص الصورة المرجعية'}).press('Enter');
        await expect.poll(()=>page.evaluate(()=>navigator.clipboard.readText())).toBe(source);
      }
      await example.getByRole('link',{name:'ارجع لنفس المثال في فهرس الدرس'}).press('Enter');
      await expect(page.locator('#reader-example-index-link-'+id)).toBeFocused();
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }finally{await context.close();}
  });
}

test('reference image fit exact HTML paints different pixels despite equal frame dimensions',async({page,browser},testInfo)=>{
  await page.goto(route+'#'+id);
  const source=(await page.getByRole('region',{name:title,exact:true}).locator('pre code').textContent())!;
  const root=testInfo.outputPath('training');mkdirSync(root,{recursive:true});
  const context=await browser.newContext({offline:true,javaScriptEnabled:false,viewport:{width:320,height:800},deviceScaleFactor:1});
  try{
    const lab=await context.newPage(),network:string[]=[];
    lab.on('request',req=>{if(/^https?:/.test(req.url()))network.push(req.url());});
    const file=root+'/reference_image_fit_lab.html';writeFileSync(file,source,'utf8');
    await lab.goto(pathToFileURL(file).href);
    await verifyLab(lab);
    await lab.setViewportSize({width:1280,height:900});
    await verifyLab(lab);
    await lab.setViewportSize({width:320,height:800});
    for(const [name,mutated,target,x,y,expected] of [
      ['crop-entire',source.replace('#contain { object-fit: contain;','#contain { object-fit: cover;'),'contain',120,10,color.dark],
      ['wrong-position',source.replace('object-position: left center;','object-position: center;'),'cover-left',20,120,color.dark],
      ['preserve-when-fill',source.replace('#fill { object-fit: fill;','#fill { object-fit: contain;'),'fill',120,160,color.dark],
    ] as const){
      expect(mutated).not.toBe(source);
      const variant=root+'/'+name+'.html';writeFileSync(variant,mutated,'utf8');
      await lab.goto(pathToFileURL(variant).href);
      expect((await pixels(lab,target))(x,y)).toEqual(expected);
    }
    expect(network).toEqual([]);
  }finally{await context.close();}
});

test('reference image fit example reopens offline with the exact source',async({page,context})=>{
  await page.setViewportSize({width:320,height:800});
  await page.goto(route+'#'+id);
  const source=(await page.getByRole('region',{name:title,exact:true}).locator('pre code').textContent())!;
  await expect.poll(()=>page.evaluate(()=>Boolean(navigator.serviceWorker?.controller)),{timeout:20000}).toBe(true);
  await page.getByRole('button',{name:'حفظ للمطالعة بدون إنترنت',exact:true}).click();
  const saved=page.getByRole('button',{name:'إزالة النسخة المحفوظة بدون إنترنت',exact:true});
  const error=page.locator('[aria-label="أدوات قراءة الموضوع"]').getByRole('alert');
  await expect(saved.or(error)).toBeVisible({timeout:90000});
  if(await error.isVisible())throw Error('Save refused: '+await error.innerText());
  const fresh=await context.newPage();
  await fresh.setViewportSize({width:320,height:800});
  const cdp=await context.newCDPSession(fresh);
  await cdp.send('Network.enable');
  await cdp.send('Network.setCacheDisabled',{cacheDisabled:true});
  await page.close();
  await context.setOffline(true);
  expect((await fresh.goto(route+'#'+id))?.fromServiceWorker()).toBe(true);
  const example=fresh.getByRole('region',{name:title,exact:true});
  await expect(example.getByRole('heading')).toBeFocused();
  expect(await example.locator('pre code').textContent()).toBe(source);
  await example.locator('summary').press('Enter');
  await expect(example.locator('details')).toContainText('فتختفي العلامتان الطرفيتان');
  await expect(fresh.locator('.learning-activities')).toHaveAttribute('data-offline-content-version',String(getTopicLearningContent(slug)!.contentVersion));
  expect(await fresh.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
});

test('both archives preserve reference image fit source and exact rendered pixels without network',async({page,browser},testInfo)=>{
  await page.goto(route+'#'+id);
  const source=(await page.getByRole('region',{name:title,exact:true}).locator('pre code').textContent())!;
  await page.goto('/dashboard');
  await expect(page.getByTestId('archive-readiness')).toContainText('الحزمتان جاهزتان للتجهيز',{timeout:30000});
  const context=await browser.newContext({offline:true,javaScriptEnabled:false,viewport:{width:320,height:800},deviceScaleFactor:1});
  try{
    const reader=await context.newPage(),runner=await context.newPage(),network:string[]=[];
    for(const tab of [reader,runner])tab.on('request',req=>{if(/^https?:/.test(req.url()))network.push(req.url());});
    for(const [label,kind] of [['تنزيل مواد المسار فقط','materials'],['تنزيل الحزمة مع سجلاتي','personal']] as const){
      const [download]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:label,exact:true}).press('Enter')]);
      const root=testInfo.outputPath(kind);
      const unzip=spawnSync('python3',['-m','zipfile','-e',await download.path(),root],{encoding:'utf8'});
      expect(unzip.status,unzip.stderr).toBe(0);
      const folder=root+'/course/topics/'+slug+'/';
      await reader.goto(pathToFileURL(folder+'lesson.html').href);
      const entry=reader.locator('#archive-example-link-'+id);
      await entry.press('Enter');
      const example=reader.getByRole('region',{name:title,exact:true});
      await expect(example.getByRole('heading')).toBeFocused();
      expect(await example.locator('pre code').textContent()).toBe(source);
      await example.locator(':scope > details > summary').press('Enter');
      await expect(example).toContainText('فتختفي العلامتان الطرفيتان');
      expect(readFileSync(folder+'learning-summary.md','utf8')).toContain('contain وcover وfill');
      expect(readFileSync(folder+'rubric-evidence-'+slug+'.md','utf8')).toContain('لم يُفحص بعد');
      const file=root+'/reference-image-fit-copy.html';writeFileSync(file,source,'utf8');
      await runner.goto(pathToFileURL(file).href);await verifyLab(runner);
      await example.getByRole('link',{name:'ارجع لنفس المثال في فهرس هذا الملف'}).press('Enter');
      await expect(entry).toBeFocused();
    }
    expect(network).toEqual([]);
  }finally{await context.close();}
});
