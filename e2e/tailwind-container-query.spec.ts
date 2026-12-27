import {expect,test,type Page} from '@playwright/test';
import {spawnSync} from 'node:child_process';
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {getTopicLearningContent} from '../src/lib/learningContent';

const slug='tailwind-css-responsive',route='/learn/'+slug,id='tailwind-container-query-proof';
const title='مختبر التجاوب: شاشة واسعة، بس البطاقة داخل عمود ضيق';

const ids=['media-narrow','media-wide','local-narrow','local-wide'];
async function verifyLab(page:Page,viewport:number,direction:"rtl"|"ltr",columns:readonly number[]){
  const metrics=await page.evaluate(ids=>ids.map(id=>{
    const frame=document.getElementById(id)!,card=frame.querySelector('.card')!,info=card.querySelector('.info')!,action=card.querySelector('.action')!;
    const r=card.getBoundingClientRect(),a=info.getBoundingClientRect(),b=action.getBoundingClientRect();
    return {id,frameWidth:frame.getBoundingClientRect().width,cardWidth:r.width,
      columns:getComputedStyle(card).gridTemplateColumns.split(' ').length,
      direction:getComputedStyle(frame).direction,containerType:getComputedStyle(frame).containerType,
      sameRow:a.top===b.top,secondBelow:b.top>=a.bottom,
      overflow: Math.max(r.left-Math.min(a.left,b.left),Math.max(a.right,b.right)-r.right,0),
      actionHeight:b.height};
  }),ids);
  for(const [index,item] of metrics.entries()){
    const width=index%2===0?240:Math.min(480,viewport-24);
    expect(item).toMatchObject({id:ids[index],frameWidth:width,cardWidth:width,columns:columns[index],direction,sameRow:columns[index]===2});
    if(columns[index]===1){expect(item.secondBelow).toBe(true);expect(item.overflow).toBe(0);}
    else if(width===240){expect(item.overflow).toBeGreaterThan(30);}
    else expect(item.overflow).toBe(0);
    expect(item.actionHeight).toBeGreaterThanOrEqual(44);
  }
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(viewport);
}

for(const javaScriptEnabled of [true,false]){
  test('Container query layout example is accessible from the actual reader (scripts '+javaScriptEnabled+')',async({browser,baseURL})=>{
    const context=await browser.newContext({baseURL,javaScriptEnabled,viewport:{width:320,height:800}});
    try{
      const page=await context.newPage();await page.goto(route+'#'+id);
      const example=page.getByRole('region',{name:title,exact:true});await expect(example.getByRole('heading',{name:title,exact:true})).toBeFocused();
      const source=(await example.locator('pre code').textContent())!;expect(source).toContain('@container card-frame (min-width: 360px)');
      const summary=example.locator('summary');expect((await summary.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await summary.press('Enter');await expect(example.locator('details')).toContainText('الضيقة تبقى عمودًا واحدًا');
      await expect(example).toContainText('ما اختبرنا بناء Tailwind');
      if(javaScriptEnabled){
        await context.grantPermissions(['clipboard-read','clipboard-write']);await example.getByRole('button',{name:'نسخ مختبر تجاوب الحاوية'}).press('Enter');
        await expect.poll(()=>page.evaluate(()=>navigator.clipboard.readText())).toBe(source);
      }
      await example.getByRole('link',{name:'ارجع لنفس المثال في فهرس الدرس'}).press('Enter');await expect(page.locator('#reader-example-index-link-'+id)).toBeFocused();
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }finally{await context.close();}
  });
}

test('Container query layout exact HTML measures both containers at the same viewport, RTL/LTR and CSS variants',async({page,browser},testInfo)=>{
  await page.goto(route+'#'+id);const source=(await page.getByRole('region',{name:title,exact:true}).locator('pre code').textContent())!;
  const root=testInfo.outputPath('training');mkdirSync(root,{recursive:true});
  const context=await browser.newContext({offline:true,javaScriptEnabled:false,viewport:{width:320,height:800}});
  try{
    const lab=await context.newPage(),network:string[]=[];lab.on('request',req=>{if(/^https?:/.test(req.url()))network.push(req.url());});
    for(const direction of ['rtl','ltr'] as const){
      const file=root+'/'+direction+'.html';writeFileSync(file,source.replace('dir="rtl"','dir="'+direction+'"'),'utf8');
      await lab.setViewportSize({width:320,height:800});await lab.goto(pathToFileURL(file).href);await verifyLab(lab,320,direction,[1,1,1,1]);
      await lab.setViewportSize({width:1280,height:900});await lab.goto(pathToFileURL(file).href);await verifyLab(lab,1280,direction,[2,2,1,2]);
      await lab.locator('#local-narrow .action').press('Enter');await expect(lab.locator('#reference')).toBeFocused();
    }
    for(const [name,variant,columns] of [
      ['no-containment',source.replace('container-type: inline-size','container-type: normal'),[2,2,1,1]],
      ['too-low-threshold',source.replace('@container card-frame (min-width: 360px)','@container card-frame (min-width: 200px)'),[2,2,2,2]],
      ['different-media-threshold',source.replace('@media (min-width: 600px)','@media (min-width: 1500px)'),[1,1,1,2]],
    ] as const){
      expect(variant).not.toBe(source);const file=root+'/'+name+'.html';writeFileSync(file,variant,'utf8');await lab.goto(pathToFileURL(file).href);
      await verifyLab(lab,1280,'rtl',columns);
    }
    expect(network).toEqual([]);
  }finally{await context.close();}
});

test('Container query layout source reopens from a genuine offline saved lesson',async({page,context})=>{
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
  await example.locator('summary').press('Enter');await expect(example.locator('details')).toContainText('الضيقة تبقى عمودًا واحدًا');
  await expect(fresh.locator('.learning-activities')).toHaveAttribute('data-offline-content-version',String(getTopicLearningContent(slug)!.contentVersion));
  expect(await fresh.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
});

test('both archives preserve Container query layout exact source and measured behavior without network',async({page,browser},testInfo)=>{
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
      await example.locator(':scope > details > summary').press('Enter');await expect(example).toContainText('الضيقة تبقى عمودًا واحدًا');
      expect(readFileSync(folder+'learning-summary.md','utf8')).toContain('مختبر عرض الحاوية');
      expect(readFileSync(folder+'rubric-evidence-'+slug+'.md','utf8')).toContain('لم يُفحص بعد');
      const file=root+'/container-query-copy.html';writeFileSync(file,source,'utf8');await runner.goto(pathToFileURL(file).href);await verifyLab(runner,320,"rtl",[1,1,1,1]);
      await example.getByRole('link',{name:'ارجع لنفس المثال في فهرس هذا الملف'}).press('Enter');await expect(entry).toBeFocused();
    }
    expect(network).toEqual([]);
  }finally{await context.close();}
});
