import {expect,test,type Browser,type Page} from '@playwright/test';
import {spawnSync} from 'node:child_process';
import {mkdirSync,writeFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {getTopicLearningContent} from '../src/lib/learningContent';

const slug='tailwind-css-responsive',route='/learn/'+slug,id='tailwind-motion-feedback-proof';
const title='مختبر تقليل الحركة: أوقفنا الحركة، ليش اختفت رسالة النتيجة؟';
async function computed(page:Page){
  return page.evaluate(()=>({
    reduced:matchMedia('(prefers-reduced-motion: reduce)').matches,
    feedback:['bad','good'].map(id=>{
      const node=document.getElementById(id)!;
      const style=getComputedStyle(node);
      return {opacity:style.opacity,animation:style.animationName,text:node.textContent};
    }),
  }));
}
async function run(browser:Browser,source:string,folder:string){
  mkdirSync(folder,{recursive:true});
  const file=folder+'/motion_feedback_lab.html';
  writeFileSync(file,source,'utf8');
  const context=await browser.newContext({offline:true,javaScriptEnabled:false,viewport:{width:320,height:800},reducedMotion:'no-preference'});
  try{
    const page=await context.newPage(),network:string[]=[];
    page.on('request',req=>{if(/^https?:/.test(req.url()))network.push(req.url());});
    await page.goto(pathToFileURL(file).href);
    await expect.poll(()=>computed(page)).toEqual({reduced:false,feedback:[
      {opacity:'1',animation:'reveal',text:'تم حفظ الواجب التدريبي'},
      {opacity:'1',animation:'reveal',text:'تم حفظ الواجب التدريبي'},
    ]});
    await page.emulateMedia({reducedMotion:'reduce'});
    await expect.poll(()=>computed(page)).toEqual({reduced:true,feedback:[
      {opacity:'0',animation:'none',text:'تم حفظ الواجب التدريبي'},
      {opacity:'1',animation:'none',text:'تم حفظ الواجب التدريبي'},
    ]});
    await page.emulateMedia({reducedMotion:'no-preference'});
    await expect.poll(async()=>(await computed(page)).feedback.map(item=>item.opacity)).toEqual(['1','1']);
    for(const width of [320,1280]){
      await page.setViewportSize({width,height:800});
      await page.evaluate(()=>document.documentElement.style.fontSize='32px');
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(width);
    }
    const variant=source.replace('.good { opacity: 1;', '.good { opacity: 0;');
    expect(variant).not.toBe(source);
    const badFile=folder+'/wrong_variant.html';writeFileSync(badFile,variant,'utf8');
    await page.emulateMedia({reducedMotion:'reduce'});await page.goto(pathToFileURL(badFile).href);
    await expect.poll(async()=>(await computed(page)).feedback.map(item=>item.opacity)).toEqual(['0','0']);
    expect(network).toEqual([]);
  }finally{await context.close();}
}
for(const javaScriptEnabled of [true,false]){
  test(`the reduced-motion explanation and code are accessible (scripts ${javaScriptEnabled})`,async({browser,baseURL},testInfo)=>{
    const context=await browser.newContext({baseURL,javaScriptEnabled,viewport:{width:320,height:800}});
    try{
      const page=await context.newPage();await page.goto(route+'#'+id);
      const lab=page.getByRole('region',{name:title,exact:true});
      await expect(lab.getByRole('heading',{name:title,exact:true})).toBeFocused();
      const source=(await lab.locator('pre.code-content code').textContent())!;
      expect(source).toContain('prefers-reduced-motion: reduce');
      await run(browser,source,testInfo.outputPath('local'));
      const summary=lab.locator(':scope > details > summary');
      expect((await summary.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await summary.press('Enter');
      await expect(lab).toContainText('للرسالة الأولى 0، وللثانية 1');
      await expect(lab).toContainText('ما اختبرنا إعلان قارئ الشاشة');
      if(javaScriptEnabled){
        await context.grantPermissions(['clipboard-read','clipboard-write']);
        await lab.getByRole('button',{name:'نسخ مختبر تقليل الحركة'}).press('Enter');
        await expect.poll(()=>page.evaluate(()=>navigator.clipboard.readText())).toBe(source);
      }
      await page.evaluate(()=>document.documentElement.style.fontSize='32px');
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس الدرس'}).press('Enter');
      await expect(page.locator('#reader-example-index-link-'+id)).toBeFocused();
    }finally{await context.close();}
  });
}
test('the fresh saved lesson reopens the same CSS source and revision offline',async({page,context})=>{
  await page.setViewportSize({width:320,height:800});await page.goto(route+'#'+id);
  const source=(await page.getByRole('region',{name:title,exact:true}).locator('pre code').textContent())!;
  await expect.poll(()=>page.evaluate(()=>Boolean(navigator.serviceWorker?.controller)),{timeout:20000}).toBe(true);
  await page.getByRole('button',{name:'حفظ للمطالعة بدون إنترنت',exact:true}).press('Enter');
  const saved=page.getByRole('button',{name:'إزالة النسخة المحفوظة بدون إنترنت',exact:true});
  const error=page.getByRole('group',{name:'أدوات قراءة الموضوع'}).getByRole('alert');
  await expect(saved.or(error)).toBeVisible({timeout:90000});
  if(await error.isVisible())throw Error(await error.innerText());
  const fresh=await context.newPage();await fresh.setViewportSize({width:320,height:800});
  const cdp=await context.newCDPSession(fresh);await cdp.send('Network.enable');await cdp.send('Network.setCacheDisabled',{cacheDisabled:true});
  await context.setOffline(true);await page.close();
  expect((await fresh.goto(route+'#'+id))?.fromServiceWorker()).toBe(true);
  const lab=fresh.getByRole('region',{name:title,exact:true});
  await expect(lab.getByRole('heading',{name:title,exact:true})).toBeFocused();
  expect(await lab.locator('pre code').textContent()).toBe(source);
  await expect(fresh.locator('[data-offline-content-version]')).toHaveAttribute('data-offline-content-version',String(getTopicLearningContent(slug)!.contentVersion));
  await lab.locator(':scope > details > summary').press('Enter');
  await expect(lab).toContainText('للرسالة الأولى 0، وللثانية 1');
});
test('both real archives preserve the reduced-motion source for a local scriptless trial',async({page,browser},testInfo)=>{
  await page.goto(route+'#'+id);
  const source=(await page.getByRole('region',{name:title,exact:true}).locator('pre code').textContent())!;
  await page.goto('/dashboard');
  await expect(page.getByTestId('archive-readiness')).toContainText('الحزمتان جاهزتان للتجهيز',{timeout:30000});
  const context=await browser.newContext({offline:true,javaScriptEnabled:false,viewport:{width:320,height:800}});
  try{
    const reader=await context.newPage(),network:string[]=[];
    reader.on('request',req=>{if(/^https?:/.test(req.url()))network.push(req.url());});
    for(const [label,kind] of [['تنزيل مواد المسار فقط','materials'],['تنزيل الحزمة مع سجلاتي','personal']] as const){
      const [download]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:label,exact:true}).press('Enter')]);
      const root=testInfo.outputPath(kind);
      const unzip=spawnSync('python3',['-m','zipfile','-e',await download.path(),root],{encoding:'utf8'});
      expect(unzip.status,unzip.stderr).toBe(0);
      await reader.goto(pathToFileURL(root+'/course/topics/'+slug+'/lesson.html').href);
      const entry=reader.locator('#archive-example-link-'+id);
      await entry.press('Enter');
      const lab=reader.getByRole('region',{name:title,exact:true});
      await expect(lab.getByRole('heading',{name:title,exact:true})).toBeFocused();
      const recovered=(await lab.locator('pre code').textContent())!;
      expect(recovered).toBe(source);await run(browser,recovered,root+'/training');
      await lab.locator(':scope > details > summary').press('Enter');
      await expect(lab).toContainText('للرسالة الأولى 0، وللثانية 1');
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس هذا الملف'}).press('Enter');
      await expect(entry).toBeFocused();
    }
    expect(network).toEqual([]);
  }finally{await context.close();}
});
