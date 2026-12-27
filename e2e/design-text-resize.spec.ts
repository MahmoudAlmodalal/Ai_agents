import {expect,test,type Page} from '@playwright/test';
import {spawnSync} from 'node:child_process';
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {getTopicLearningContent} from '../src/lib/learningContent';

const slug='design-system-rules',route='/learn/'+slug,id='design-text-resize-proof';
const title='مختبر التايبوجرافي: نفس رسالة الخطأ عند تكبير النص';
const ar='تعذّر حفظ الطلب. راجع القيم ثم أعد المحاولة.';
const en='Save failed. Review the fields and try again.';

async function geometry(page:Page,id:string){
  return page.locator('#'+id).evaluate(el=>{
    const node=el.querySelector('span')!,rect=el.getBoundingClientRect(),style=getComputedStyle(el);
    const range=document.createRange();range.selectNodeContents(node);
    const content=Array.from(range.getClientRects());
    return {text:node.textContent,font:parseFloat(style.fontSize),line:parseFloat(style.lineHeight),
      direction:style.direction,width:rect.width,height:rect.height,overflowY:style.overflowY,
      overflowX:style.overflowX,scroll:el.scrollHeight,client:el.clientHeight,
      horizontal:el.scrollWidth<=el.clientWidth+1,
      textInside:content.length>0&&content.every(r=>r.top>=rect.top-1&&r.bottom<=rect.bottom+1&&r.left>=rect.left-1&&r.right<=rect.right+1),
      hasTextBelow:content.some(r=>r.bottom>rect.bottom+1)};
  });
}

async function verifyLab(page:Page){
  for(const [lang,message,direction] of [['ar',ar,'rtl'],['en',en,'ltr']] as const){
    for(const scale of [100,200]){
      const fixed=await geometry(page,lang+'-fixed-'+scale);
      const fluid=await geometry(page,lang+'-fluid-'+scale);
      for(const box of [fixed,fluid]){
        expect(box.text).toBe(message);expect(box.direction).toBe(direction);
        expect(box.font).toBe(scale===100?16:32);expect(box.line).toBe(scale===100?24:48);
        expect(box.width).toBe(280);expect(box.horizontal).toBe(true);
      }
      expect(fixed.height).toBe(72);expect(fixed.overflowY).toBe('hidden');
      expect(fluid.overflowY).toBe('visible');expect(fluid.textInside).toBe(true);
      expect(fluid.scroll).toBeLessThanOrEqual(fluid.client+1);
      if(scale===100){
        expect(fixed.textInside).toBe(true);expect(fixed.scroll).toBeLessThanOrEqual(fixed.client+1);
        expect(fluid.height).toBe(72);
      }else{
        expect(fixed.hasTextBelow).toBe(true);expect(fixed.scroll).toBeGreaterThan(fixed.client);
        expect(fluid.height).toBeGreaterThan(fixed.height);
      }
    }
  }
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe((await page.viewportSize())!.width);
}

for(const javaScriptEnabled of [true,false]){
  test('design text resize is accessible from the exact reader in both script modes '+javaScriptEnabled,async({browser,baseURL})=>{
    const context=await browser.newContext({baseURL,javaScriptEnabled,viewport:{width:320,height:800}});
    try{
      const page=await context.newPage();
      await page.goto(route+'#'+id);
      const example=page.getByRole('region',{name:title,exact:true});
      await expect(example.getByRole('heading')).toBeFocused();
      const source=(await example.locator('pre code').textContent())!;
      expect(source).toContain('.large { font-size: 32px; }');
      const summary=example.locator('summary');expect((await summary.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await summary.press('Enter');
      await expect(example.locator('details')).toContainText('النص الكامل موجود في HTML');
      await expect(example).toContainText('لا تثبت اجتياز أي معيار');
      if(javaScriptEnabled){
        await context.grantPermissions(['clipboard-read','clipboard-write']);
        await example.getByRole('button',{name:'نسخ مختبر تكبير النص'}).press('Enter');
        await expect.poll(()=>page.evaluate(()=>navigator.clipboard.readText())).toBe(source);
      }
      await example.getByRole('link',{name:'ارجع لنفس المثال في فهرس الدرس'}).press('Enter');
      await expect(page.locator('#reader-example-index-link-'+id)).toBeFocused();
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }finally{await context.close();}
  });
}

test('design text resize exact HTML shows actual clipping versus growth in both languages and detects CSS changes',async({page,browser},testInfo)=>{
  await page.goto(route+'#'+id);
  const source=(await page.getByRole('region',{name:title,exact:true}).locator('pre code').textContent())!;
  const root=testInfo.outputPath('training');mkdirSync(root,{recursive:true});
  const context=await browser.newContext({offline:true,javaScriptEnabled:false,viewport:{width:320,height:800}});
  try{
    const lab=await context.newPage(),network:string[]=[];
    lab.on('request',req=>{if(/^https?:/.test(req.url()))network.push(req.url());});
    const file=root+'/design_text_resize_lab.html';writeFileSync(file,source,'utf8');
    await lab.goto(pathToFileURL(file).href);await verifyLab(lab);
    await lab.setViewportSize({width:1280,height:900});await verifyLab(lab);
    await lab.setViewportSize({width:320,height:800});
    const variants=[
      ['fixed-grows',source.replace('.fixed { block-size: 72px; overflow: hidden; }','.fixed { min-block-size: 72px; }')],
      ['fluid-clips',source.replace('.fluid { min-block-size: 72px; }','.fluid { block-size: 72px; overflow: hidden; }')],
      ['not-doubled',source.replace('.large { font-size: 32px; }','.large { font-size: 16px; }')],
    ];
    for(const [name,variant] of variants){
      expect(variant).not.toBe(source);
      const file=root+'/'+name+'.html';writeFileSync(file,variant,'utf8');await lab.goto(pathToFileURL(file).href);
      for(const lang of ['ar','en']){
        const fixed=await geometry(lab,lang+'-fixed-200'),fluid=await geometry(lab,lang+'-fluid-200');
        if(name==='fixed-grows'){expect(fixed.textInside).toBe(true);expect(fixed.height).toBeGreaterThan(72);}
        else if(name==='fluid-clips'){expect(fluid.hasTextBelow).toBe(true);expect(fluid.scroll).toBeGreaterThan(fluid.client);}
        else{expect(fixed.font).toBe(16);expect(fixed.textInside).toBe(true);expect(fluid.height).toBe(72);}
      }
    }
    expect(network).toEqual([]);
  }finally{await context.close();}
});

test('design text resize source reopens offline with the correct saved revision',async({page,context})=>{
  await page.setViewportSize({width:320,height:800});await page.goto(route+'#'+id);
  const source=(await page.getByRole('region',{name:title,exact:true}).locator('pre code').textContent())!;
  await expect.poll(()=>page.evaluate(()=>Boolean(navigator.serviceWorker?.controller)),{timeout:20000}).toBe(true);
  await page.getByRole('button',{name:'حفظ للمطالعة بدون إنترنت',exact:true}).click();
  const saved=page.getByRole('button',{name:'إزالة النسخة المحفوظة بدون إنترنت',exact:true});
  const error=page.locator('[aria-label="أدوات قراءة الموضوع"]').getByRole('alert');
  await expect(saved.or(error)).toBeVisible({timeout:90000});if(await error.isVisible())throw Error('Save refused: '+await error.innerText());
  const fresh=await context.newPage();await fresh.setViewportSize({width:320,height:800});
  const cdp=await context.newCDPSession(fresh);
  await cdp.send('Network.enable');await cdp.send('Network.setCacheDisabled',{cacheDisabled:true});
  await page.close();await context.setOffline(true);
  expect((await fresh.goto(route+'#'+id))?.fromServiceWorker()).toBe(true);
  const example=fresh.getByRole('region',{name:title,exact:true});
  await expect(example.getByRole('heading')).toBeFocused();expect(await example.locator('pre code').textContent()).toBe(source);
  await example.locator('summary').press('Enter');await expect(example.locator('details')).toContainText('النص الكامل موجود في HTML');
  await expect(fresh.locator('.learning-activities')).toHaveAttribute('data-offline-content-version',String(getTopicLearningContent(slug)!.contentVersion));
  expect(await fresh.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
});

test('both archives retain design text resize source, exact measured behavior and blank rubric without network',async({page,browser},testInfo)=>{
  await page.goto(route+'#'+id);
  const source=(await page.getByRole('region',{name:title,exact:true}).locator('pre code').textContent())!;
  await page.goto('/dashboard');await expect(page.getByTestId('archive-readiness')).toContainText('الحزمتان جاهزتان للتجهيز',{timeout:30000});
  const context=await browser.newContext({offline:true,javaScriptEnabled:false,viewport:{width:320,height:800}});
  try{
    const reader=await context.newPage(),runner=await context.newPage(),network:string[]=[];
    for(const tab of [reader,runner])tab.on('request',req=>{if(/^https?:/.test(req.url()))network.push(req.url());});
    for(const [label,kind] of [['تنزيل مواد المسار فقط','materials'],['تنزيل الحزمة مع سجلاتي','personal']] as const){
      const [download]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:label,exact:true}).press('Enter')]);
      const root=testInfo.outputPath(kind);
      const unzip=spawnSync('python3',['-m','zipfile','-e',await download.path(),root],{encoding:'utf8'});expect(unzip.status,unzip.stderr).toBe(0);
      const folder=root+'/course/topics/'+slug+'/';
      await reader.goto(pathToFileURL(folder+'lesson.html').href);
      const entry=reader.locator('#archive-example-link-'+id);await entry.press('Enter');
      const example=reader.getByRole('region',{name:title,exact:true});
      await expect(example.getByRole('heading')).toBeFocused();expect(await example.locator('pre code').textContent()).toBe(source);
      await example.locator(':scope > details > summary').press('Enter');await expect(example).toContainText('النص الكامل موجود في HTML');
      expect(readFileSync(folder+'learning-summary.md','utf8')).toContain('تمدد الحاوية عند مضاعفة حجم النص');
      expect(readFileSync(folder+'rubric-evidence-'+slug+'.md','utf8')).toContain('لم يُفحص بعد');
      const file=root+'/design-text-resize-copy.html';writeFileSync(file,source,'utf8');
      await runner.goto(pathToFileURL(file).href);await verifyLab(runner);
      await example.getByRole('link',{name:'ارجع لنفس المثال في فهرس هذا الملف'}).press('Enter');await expect(entry).toBeFocused();
    }
    expect(network).toEqual([]);
  }finally{await context.close();}
});
