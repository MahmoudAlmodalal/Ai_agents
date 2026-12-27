import {expect,test,type Page} from '@playwright/test';
import {spawnSync} from 'node:child_process';
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import sharp from 'sharp';
import {getTopicLearningContent} from '../src/lib/learningContent';

const slug='stitch-mcp-integration',route='/learn/'+slug,id='stitch-screenshot-scale-proof';
const title='مختبر لقطة التصميم: عرض الصورة مش دائمًا عرض الواجهة';

async function verifyLab(page:Page,width:number,dpr:number,padding:number,twoColumns:boolean){
  const metrics=await page.evaluate(()=>{
    const main=document.querySelector('main')!,cards=[...main.querySelectorAll('article')].map(el=>el.getBoundingClientRect());
    const style=getComputedStyle(main);
    return {viewport:innerWidth,dpr:devicePixelRatio,padding:parseFloat(style.paddingLeft),
      gap:parseFloat(style.columnGap),columns:style.gridTemplateColumns.split(' ').length,
      firstTop:cards[0].top,secondTop:cards[1].top,minLeft:Math.min(...cards.map(r=>r.left)),
      scrollWidth:document.documentElement.scrollWidth};
  });
  expect(metrics).toMatchObject({viewport:width,dpr,padding,gap:16,columns:twoColumns?2:1,minLeft:padding,scrollWidth:width});
  if(twoColumns)expect(metrics.secondTop).toBe(metrics.firstTop);
  else expect(metrics.secondTop).toBeGreaterThan(metrics.firstTop);
  for(const scale of ['device','css'] as const){
    const {data,info}=await sharp(await page.screenshot({scale})).removeAlpha().raw().toBuffer({resolveWithObject:true});
    const multiplier=scale==='device'?dpr:1;
    expect(info.width).toBe(width*multiplier);
    expect(info.height).toBe(page.viewportSize()!.height*multiplier);
    expect(info.channels).toBe(3);
    const pixel=(x:number,y:number)=>Array.from(data.subarray((y*info.width+x)*3,(y*info.width+x)*3+3));
    const edge=padding*multiplier,y=(padding+4)*multiplier;
    expect(pixel(edge-1,y)).toEqual([219,234,254]);
    expect(pixel(edge,y)).toEqual([255,255,255]);
  }
}

for(const javaScriptEnabled of [true,false]){
  test('Stitch screenshot scale example is accessible from the actual reader (scripts '+javaScriptEnabled+')',async({browser,baseURL})=>{
    const context=await browser.newContext({baseURL,javaScriptEnabled,viewport:{width:320,height:800}});
    try{
      const page=await context.newPage();await page.goto(route+'#'+id);
      const example=page.getByRole('region',{name:title,exact:true});await expect(example.getByRole('heading',{name:title,exact:true})).toBeFocused();
      const source=(await example.locator('pre code').textContent())!;expect(source).toContain('@media (min-width: 600px)');
      const summary=example.locator('summary');expect((await summary.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await summary.press('Enter');await expect(example.locator('details')).toContainText('لقطة بمقياس CSS بدل مقياس الجهاز');
      await expect(example).toContainText('لا تصديرًا من Stitch');
      if(javaScriptEnabled){
        await context.grantPermissions(['clipboard-read','clipboard-write']);await example.getByRole('button',{name:'نسخ مختبر مقياس لقطة التصميم'}).press('Enter');
        await expect.poll(()=>page.evaluate(()=>navigator.clipboard.readText())).toBe(source);
      }
      await example.getByRole('link',{name:'ارجع لنفس المثال في فهرس الدرس'}).press('Enter');await expect(page.locator('#reader-example-index-link-'+id)).toBeFocused();
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }finally{await context.close();}
  });
}

test('Stitch screenshot scale exact HTML verifies actual CSS layout and PNG sizes, and catches spacing/breakpoint changes',async({page,browser},testInfo)=>{
  await page.goto(route+'#'+id);const source=(await page.getByRole('region',{name:title,exact:true}).locator('pre code').textContent())!;
  const root=testInfo.outputPath('training');mkdirSync(root,{recursive:true});
  for(const [width,dpr,two] of [[390,1,false],[390,2,false],[780,1,true]] as const){
    const context=await browser.newContext({offline:true,javaScriptEnabled:false,viewport:{width,height:800},deviceScaleFactor:dpr});
    try{
      const lab=await context.newPage(),network:string[]=[];
      lab.on('request',req=>{if(/^https?:/.test(req.url()))network.push(req.url());});
      const file=root+'/stitch_screenshot_scale_lab.html';writeFileSync(file,source,'utf8');
      await lab.goto(pathToFileURL(file).href);await verifyLab(lab,width,dpr,16,two);
      if(width===390&&dpr===2){
        const variant=source.replace('padding: 16px;\n    gap: 16px;','padding: 32px;\n    gap: 16px;');
        expect(variant).not.toBe(source);const variantFile=root+'/padding.html';writeFileSync(variantFile,variant,'utf8');await lab.goto(pathToFileURL(variantFile).href);await verifyLab(lab,width,dpr,32,false);
      }
      if(width===780){
        const variant=source.replace('min-width: 600px','min-width: 900px');
        expect(variant).not.toBe(source);const variantFile=root+'/breakpoint.html';writeFileSync(variantFile,variant,'utf8');await lab.goto(pathToFileURL(variantFile).href);await verifyLab(lab,width,dpr,16,false);
      }
      expect(network).toEqual([]);
    }finally{await context.close();}
  }
});

test('Stitch screenshot scale source reopens from a genuine offline saved lesson',async({page,context})=>{
  await page.setViewportSize({width:320,height:800});await page.goto(route+'#'+id);
  const source=(await page.getByRole('region',{name:title,exact:true}).locator('pre code').textContent())!;
  await expect.poll(()=>page.evaluate(()=>Boolean(navigator.serviceWorker?.controller)),{timeout:20000}).toBe(true);
  await page.getByRole('button',{name:'حفظ للمطالعة بدون إنترنت',exact:true}).click();
  const saved=page.getByRole('button',{name:'إزالة النسخة المحفوظة بدون إنترنت',exact:true});
  const error=page.locator('[aria-label="أدوات قراءة الموضوع"]').getByRole('alert');
  await expect(saved.or(error)).toBeVisible({timeout:90000});if(await error.isVisible())throw Error('Save refused: '+await error.innerText());
  const fresh=await context.newPage();await fresh.setViewportSize({width:320,height:800});
  const cdp=await context.newCDPSession(fresh);await cdp.send('Network.enable');await cdp.send('Network.setCacheDisabled',{cacheDisabled:true});
  await page.close();await context.setOffline(true);
  expect((await fresh.goto(route+'#'+id))?.fromServiceWorker()).toBe(true);
  const example=fresh.getByRole('region',{name:title,exact:true});await expect(example.getByRole('heading',{name:title,exact:true})).toBeFocused();expect(await example.locator('pre code').textContent()).toBe(source);
  await example.locator('summary').press('Enter');await expect(example.locator('details')).toContainText('لقطة بمقياس CSS بدل مقياس الجهاز');
  await expect(fresh.locator('.learning-activities')).toHaveAttribute('data-offline-content-version',String(getTopicLearningContent(slug)!.contentVersion));
  expect(await fresh.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
});

test('both archives preserve Stitch screenshot scale exact source and measured PNG behavior without network',async({page,browser},testInfo)=>{
  await page.goto(route+'#'+id);const source=(await page.getByRole('region',{name:title,exact:true}).locator('pre code').textContent())!;
  await page.goto('/dashboard');await expect(page.getByTestId('archive-readiness')).toContainText('الحزمتان جاهزتان للتجهيز',{timeout:30000});
  const context=await browser.newContext({offline:true,javaScriptEnabled:false,viewport:{width:320,height:800}});
  try{
    const reader=await context.newPage(),runner=await context.newPage(),network:string[]=[];
    for(const tab of [reader,runner])tab.on('request',req=>{if(/^https?:/.test(req.url()))network.push(req.url());});
    for(const [label,kind] of [['تنزيل مواد المسار فقط','materials'],['تنزيل الحزمة مع سجلاتي','personal']] as const){
      const [download]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:label,exact:true}).press('Enter')]);
      const root=testInfo.outputPath(kind);const unzip=spawnSync('python3',['-m','zipfile','-e',await download.path(),root],{encoding:'utf8'});expect(unzip.status,unzip.stderr).toBe(0);
      const folder=root+'/course/topics/'+slug+'/';await reader.goto(pathToFileURL(folder+'lesson.html').href);
      const entry=reader.locator('#archive-example-link-'+id);await entry.press('Enter');
      const example=reader.getByRole('region',{name:title,exact:true});await expect(example.getByRole('heading',{name:title,exact:true})).toBeFocused();expect(await example.locator('pre code').textContent()).toBe(source);
      await example.locator(':scope > details > summary').press('Enter');await expect(example).toContainText('لقطة بمقياس CSS بدل مقياس الجهاز');
      expect(readFileSync(folder+'learning-summary.md','utf8')).toContain('مختبر مقياس لقطة التصميم');
      expect(readFileSync(folder+'rubric-evidence-'+slug+'.md','utf8')).toContain('لم يُفحص بعد');
      const file=root+'/stitch-scale-copy.html';writeFileSync(file,source,'utf8');await runner.goto(pathToFileURL(file).href);await verifyLab(runner,320,1,16,false);
      await example.getByRole('link',{name:'ارجع لنفس المثال في فهرس هذا الملف'}).press('Enter');await expect(entry).toBeFocused();
    }
    expect(network).toEqual([]);
  }finally{await context.close();}
});
