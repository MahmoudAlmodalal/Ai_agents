import {expect,test,type Page} from '@playwright/test';
import {spawnSync} from 'node:child_process';
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {getTopicLearningContent} from '../src/lib/learningContent';

const slug='ui-ux-pro-max-review',route='/learn/'+slug,id='ux-focus-obscured-proof';
const title='مختبر المراجعة: الرابط عليه تركيز، بس وينه على الشاشة؟';

async function focusState(page:Page,target:string){
  return page.locator('#'+target).evaluate(el=>{
    const rect=el.getBoundingClientRect(),bar=document.getElementById('bar')!;
    const header=bar.getBoundingClientRect(),style=getComputedStyle(el);
    const point=(x:number,y:number)=>{
      const hit=document.elementFromPoint(x,y);
      return el.contains(hit)?'target':bar.contains(hit)?'header':'other';
    };
    const x=(rect.left+rect.right)/2;
    return {focused:document.activeElement===el,top:rect.top,bottom:rect.bottom,width:rect.width,height:rect.height,
      barTop:header.top,barBottom:header.bottom,barHeight:header.height,margin:parseFloat(style.scrollMarginBlockStart),outline:style.outlineWidth,outlineStyle:style.outlineStyle,
      topHit:point(x,rect.top+2),middleHit:point(x,(rect.top+rect.bottom)/2),bottomHit:point(x,rect.bottom-2)};
  });
}
async function jump(page:Page,target:'covered'|'clear'){
  await page.locator('#jump-'+target).press('Enter');
  await expect(page.locator('#'+target)).toBeFocused();
  await expect(page).toHaveURL(new RegExp('#'+target+'$'));
  return focusState(page,target);
}

async function verifyLab(page:Page,barHeight:number){
  const bad=await jump(page,'covered');
  expect(bad).toMatchObject({focused:true,width:240,height:44,barTop:0,barHeight,barBottom:barHeight,outline:'3px',outlineStyle:'solid',topHit:'header',middleHit:'header',bottomHit:'header'});
  expect(Math.abs(bad.top)).toBeLessThanOrEqual(1);expect(bad.bottom).toBeLessThanOrEqual(bad.barBottom);
  const good=await jump(page,'clear');
  expect(good).toMatchObject({focused:true,width:240,height:44,barHeight,outline:'3px',outlineStyle:'solid',topHit:'target',middleHit:'target',bottomHit:'target'});
  expect(good.margin).toBe(barHeight+12);
  expect(good.top).toBeGreaterThanOrEqual(good.barBottom+10);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe((await page.viewportSize())!.width);
  await page.locator('#clear').press('Enter');
  await expect(page).toHaveURL(/#done$/);await expect(page.locator('#done')).toBeFocused();
}

for(const javaScriptEnabled of [true,false]){
  test('UX obscured focus example is accessible from the actual reader (scripts '+javaScriptEnabled+')',async({browser,baseURL})=>{
    const context=await browser.newContext({baseURL,javaScriptEnabled,viewport:{width:320,height:800}});
    try{
      const page=await context.newPage();await page.goto(route+'#'+id);
      const example=page.getByRole('region',{name:title,exact:true});await expect(example.getByRole('heading')).toBeFocused();
      const source=(await example.locator('pre code').textContent())!;expect(source).toContain('scroll-margin-block-start: calc(var(--bar-height) + 12px)');
      const summary=example.locator('summary');expect((await summary.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await summary.press('Enter');await expect(example.locator('details')).toContainText('يغطّي جزءًا من العنصر عند 96px');
      await expect(example).toContainText('ليست اختبار قارئ شاشة');
      if(javaScriptEnabled){
        await context.grantPermissions(['clipboard-read','clipboard-write']);await example.getByRole('button',{name:'نسخ مختبر ظهور التركيز'}).press('Enter');
        await expect.poll(()=>page.evaluate(()=>navigator.clipboard.readText())).toBe(source);
      }
      await example.getByRole('link',{name:'ارجع لنفس المثال في فهرس الدرس'}).press('Enter');await expect(page.locator('#reader-example-index-link-'+id)).toBeFocused();
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }finally{await context.close();}
  });
}

test('UX obscured focus exact HTML measures actual native fragment focus and overlay at both widths and detects CSS variations',async({page,browser},testInfo)=>{
  await page.goto(route+'#'+id);const source=(await page.getByRole('region',{name:title,exact:true}).locator('pre code').textContent())!;
  const root=testInfo.outputPath('training');mkdirSync(root,{recursive:true});
  const context=await browser.newContext({offline:true,javaScriptEnabled:false,viewport:{width:320,height:800}});
  try{
    const lab=await context.newPage(),network:string[]=[];lab.on('request',req=>{if(/^https?:/.test(req.url()))network.push(req.url());});
    const file=root+'/ux_focus_obscured_lab.html';writeFileSync(file,source,'utf8');
    await lab.goto(pathToFileURL(file).href);await verifyLab(lab,96);
    await lab.setViewportSize({width:1280,height:900});await lab.goto(pathToFileURL(file).href);await verifyLab(lab,64);
    await lab.setViewportSize({width:320,height:800});
    for(const [name,variant] of [
      ['no-offset',source.replace('scroll-margin-block-start: calc(var(--bar-height) + 12px);','scroll-margin-block-start: 0;')],
      ['constant-offset',source.replace('scroll-margin-block-start: calc(var(--bar-height) + 12px);','scroll-margin-block-start: 72px;')],
      ['static-bar',source.replace('position: fixed;','position: static;')],
    ] as const){
      expect(variant).not.toBe(source);const file=root+'/'+name+'.html';writeFileSync(file,variant,'utf8');await lab.goto(pathToFileURL(file).href);
      const state=await jump(lab,name==='static-bar'?'covered':'clear');
      if(name==='no-offset'){expect(state.margin).toBe(0);expect(state.topHit).toBe('header');expect(state.top).toBeLessThan(state.barBottom);}
      else if(name==='constant-offset'){expect(state.margin).toBe(72);expect(state.margin).toBeLessThan(state.barHeight);expect(state.topHit).toBe('header');expect(state.bottomHit).toBe('target');}
      else {expect(state.topHit).toBe('target');expect(state.bottomHit).toBe('target');expect(state.barBottom).toBeLessThanOrEqual(state.top);}
    }
    expect(network).toEqual([]);
  }finally{await context.close();}
});

test('UX obscured focus source reopens from a genuine offline saved lesson',async({page,context})=>{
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
  const example=fresh.getByRole('region',{name:title,exact:true});await expect(example.getByRole('heading')).toBeFocused();expect(await example.locator('pre code').textContent()).toBe(source);
  await example.locator('summary').press('Enter');await expect(example.locator('details')).toContainText('يغطّي جزءًا من العنصر عند 96px');
  await expect(fresh.locator('.learning-activities')).toHaveAttribute('data-offline-content-version',String(getTopicLearningContent(slug)!.contentVersion));
  expect(await fresh.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
});

test('both archives preserve UX obscured focus exact source and measured behavior without network',async({page,browser},testInfo)=>{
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
      const example=reader.getByRole('region',{name:title,exact:true});await expect(example.getByRole('heading')).toBeFocused();expect(await example.locator('pre code').textContent()).toBe(source);
      await example.locator(':scope > details > summary').press('Enter');await expect(example).toContainText('يغطّي جزءًا من العنصر عند 96px');
      expect(readFileSync(folder+'learning-summary.md','utf8')).toContain('مؤشر التركيز وحده لا يكفي');
      expect(readFileSync(folder+'rubric-evidence-'+slug+'.md','utf8')).toContain('لم يُفحص بعد');
      const file=root+'/ux-focus-obscured-copy.html';writeFileSync(file,source,'utf8');await runner.goto(pathToFileURL(file).href);await verifyLab(runner,96);
      await example.getByRole('link',{name:'ارجع لنفس المثال في فهرس هذا الملف'}).press('Enter');await expect(entry).toBeFocused();
    }
    expect(network).toEqual([]);
  }finally{await context.close();}
});
