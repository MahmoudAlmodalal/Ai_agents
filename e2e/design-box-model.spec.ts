import {expect,test,type Page} from '@playwright/test';
import {spawnSync} from 'node:child_process';
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {getTopicLearningContent} from '../src/lib/learningContent';

const slug='design-md-spec',route='/learn/'+slug,id='design-box-model-proof';
const title='مختبر مواصفات المكوّن: 240px للداخل ولا للخارج؟';

async function verifyLab(page:Page,padding:number,border:number,mutateB:boolean){
  const geometry=await page.evaluate(()=>['content','border','percent'].map(id=>{
    const sample=document.getElementById(id)!,frame=sample.parentElement!,inner=sample.querySelector('.inner')!;
    const r=sample.getBoundingClientRect(),f=frame.getBoundingClientRect(),i=inner.getBoundingClientRect(),css=getComputedStyle(sample);
    return {id,box:css.boxSizing,width:r.width,height:r.height,innerWidth:i.width,innerHeight:i.height,
      frameWidth:f.width,overflow:f.left-r.left,paddingInline:parseFloat(css.paddingInlineStart),
      paddingBlock:parseFloat(css.paddingBlockStart),border:parseFloat(css.borderInlineStartWidth)};
  }));
  for(const item of geometry){
    const isBorder=item.id==='border'&&!mutateB;
    const outerWidth=isBorder?240:240+2*padding+2*border;
    const outerHeight=isBorder?48:48+16+2*border;
    expect(item).toMatchObject({box:isBorder?'border-box':'content-box',width:outerWidth,height:outerHeight,
      innerWidth:isBorder?240-2*padding-2*border:240,innerHeight:isBorder?48-16-2*border:48,
      frameWidth:240,overflow:outerWidth-240,paddingInline:padding,paddingBlock:8,border});
  }
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe((await page.viewportSize())!.width);
}

for(const javaScriptEnabled of [true,false]){
  test('Design box model example is accessible from the actual reader (scripts '+javaScriptEnabled+')',async({browser,baseURL})=>{
    const context=await browser.newContext({baseURL,javaScriptEnabled,viewport:{width:320,height:800}});
    try{
      const page=await context.newPage();await page.goto(route+'#'+id);
      const example=page.getByRole('region',{name:title,exact:true});await expect(example.getByRole('heading',{name:title,exact:true})).toBeFocused();
      const source=(await example.locator('pre code').textContent())!;expect(source).toContain('#percent { box-sizing: content-box; inline-size: 100%; }');
      const summary=example.locator('summary');expect((await summary.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await summary.press('Enter');await expect(example.locator('details')).toContainText('عرض خارجي 240 وارتفاع 48');
      await expect(example).toContainText('ليس اختبار كل المحتويات');
      if(javaScriptEnabled){
        await context.grantPermissions(['clipboard-read','clipboard-write']);await example.getByRole('button',{name:'نسخ مختبر مقاس صندوق التصميم'}).press('Enter');
        await expect.poll(()=>page.evaluate(()=>navigator.clipboard.readText())).toBe(source);
      }
      await example.getByRole('link',{name:'ارجع لنفس المثال في فهرس الدرس'}).press('Enter');await expect(page.locator('#reader-example-index-link-'+id)).toBeFocused();
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }finally{await context.close();}
  });
}

test('Design box model exact HTML measures content and outer boxes, and detects actual CSS variants',async({page,browser},testInfo)=>{
  await page.goto(route+'#'+id);const source=(await page.getByRole('region',{name:title,exact:true}).locator('pre code').textContent())!;
  const root=testInfo.outputPath('training');mkdirSync(root,{recursive:true});
  const context=await browser.newContext({offline:true,javaScriptEnabled:false,viewport:{width:320,height:800}});
  try{
    const lab=await context.newPage(),network:string[]=[];lab.on('request',req=>{if(/^https?:/.test(req.url()))network.push(req.url());});
    const file=root+'/design_box_model_lab.html';writeFileSync(file,source,'utf8');
    await lab.goto(pathToFileURL(file).href);await verifyLab(lab,16,2,false);
    await lab.setViewportSize({width:1280,height:900});await lab.goto(pathToFileURL(file).href);await verifyLab(lab,16,2,false);
    for(const [name,variant,pad,edge,mutateB] of [
      ['larger-padding',source.replace('--pad-inline: 16px','--pad-inline: 24px'),24,2,false],
      ['no-border',source.replace('--edge: 2px','--edge: 0px'),16,0,false],
      ['wrong-box',source.replace('#border { box-sizing: border-box; }','#border { box-sizing: content-box; }'),16,2,true],
    ] as const){
      expect(variant).not.toBe(source);const file=root+'/'+name+'.html';writeFileSync(file,variant,'utf8');await lab.goto(pathToFileURL(file).href);
      await verifyLab(lab,pad,edge,mutateB);
    }
    expect(network).toEqual([]);
  }finally{await context.close();}
});

test('Design box model source reopens from a genuine offline saved lesson',async({page,context})=>{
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
  await example.locator('summary').press('Enter');await expect(example.locator('details')).toContainText('عرض خارجي 240 وارتفاع 48');
  await expect(fresh.locator('.learning-activities')).toHaveAttribute('data-offline-content-version',String(getTopicLearningContent(slug)!.contentVersion));
  expect(await fresh.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
});

test('both archives preserve Design box model exact source and measured behavior without network',async({page,browser},testInfo)=>{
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
      await example.locator(':scope > details > summary').press('Enter');await expect(example).toContainText('عرض خارجي 240 وارتفاع 48');
      expect(readFileSync(folder+'learning-summary.md','utf8')).toContain('مختبر مواصفات المكوّن');
      expect(readFileSync(folder+'rubric-evidence-'+slug+'.md','utf8')).toContain('لم يُفحص بعد');
      const file=root+'/design-box-model-copy.html';writeFileSync(file,source,'utf8');await runner.goto(pathToFileURL(file).href);await verifyLab(runner,16,2,false);
      await example.getByRole('link',{name:'ارجع لنفس المثال في فهرس هذا الملف'}).press('Enter');await expect(entry).toBeFocused();
    }
    expect(network).toEqual([]);
  }finally{await context.close();}
});
