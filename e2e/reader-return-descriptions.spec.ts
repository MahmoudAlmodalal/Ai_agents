import {expect,test,type Page} from '@playwright/test';
import {spawnSync} from 'node:child_process';
import {pathToFileURL} from 'node:url';
import {getAllTopics} from '../src/lib/topicRegistry';
import {authoredHeadingSections} from '../src/lib/readerPlace';

const sampleSlugs=['mermaid-syntax','ux-blueprint','screen-inventory','frontend-backend-integration'];
const normalize=(text:string)=>(text??'').replace(/\s+/g,' ').trim();

async function verifyReturns(page:Page,mode:'reader'|'archive',exerciseKeyboard:boolean){
  const prefix=mode==='reader'?'reader-example-index-link-':'archive-example-link-';
  const name=mode==='reader'?'ارجع لنفس المثال في فهرس الدرس':'ارجع لنفس المثال في فهرس هذا الملف';
  const links=page.locator('a[href^="#'+prefix+'"]');
  const ids=await links.evaluateAll((nodes,prefix)=>nodes.map(el=>el.getAttribute('href')!.slice(1+prefix.length)),prefix);
  expect(ids.length).toBeGreaterThan(0);
  expect(new Set(ids).size).toBe(ids.length);
  for(const id of ids){
    const link=page.locator('a[href="#'+prefix+id+'"]');
    const heading=page.locator('#'+id);
    const description=normalize(await heading.textContent()??'');
    expect(description.length).toBeGreaterThan(0);
    await expect(link).toHaveAccessibleName(name);
    await expect(link).toHaveAccessibleDescription(description);
    await expect(link).toHaveAttribute('aria-describedby',id);
    await expect(heading).toHaveCount(1);
    expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    if(exerciseKeyboard){
      await link.press('Enter');
      await expect(page.locator('#'+prefix+id)).toBeFocused();
      await expect(page.locator('#'+prefix+id)).toBeInViewport();
      await page.goBack();
    }
  }
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
  return ids.length;
}

for(const javaScriptEnabled of [true,false]){
  test('actual example return controls retain their names and describe the exact example (scripts '+javaScriptEnabled+')',async({browser,baseURL})=>{
    const context=await browser.newContext({baseURL,javaScriptEnabled,viewport:{width:320,height:800}});
    try{
      const page=await context.newPage();
      for(const slug of sampleSlugs){
        await page.goto('/learn/'+slug);
        expect(await verifyReturns(page,'reader',true)).toBeGreaterThan(1);
        expect(await page.evaluate(slug=>localStorage.getItem('ai-agents-reader-place-v1:'+slug),slug)).toBeNull();
      }
    }finally{await context.close();}
  });
}

test('fresh offline saved reader describes the actual return destination without network',async({page,context})=>{
  await page.setViewportSize({width:320,height:800});
  const route='/learn/ux-blueprint';
  await page.goto(route);
  await expect.poll(()=>page.evaluate(()=>Boolean(navigator.serviceWorker?.controller)),{timeout:20000}).toBe(true);
  await page.getByRole('button',{name:'حفظ للمطالعة بدون إنترنت',exact:true}).click();
  const saved=page.getByRole('button',{name:'إزالة النسخة المحفوظة بدون إنترنت',exact:true});
  const error=page.locator('[aria-label="أدوات قراءة الموضوع"]').getByRole('alert');
  await expect(saved.or(error)).toBeVisible({timeout:90000});if(await error.isVisible())throw Error('Save refused: '+await error.innerText());
  const fresh=await context.newPage();await fresh.setViewportSize({width:320,height:800});
  const cdp=await context.newCDPSession(fresh);await cdp.send('Network.enable');await cdp.send('Network.setCacheDisabled',{cacheDisabled:true});
  await page.close();await context.setOffline(true);
  expect((await fresh.goto(route))?.fromServiceWorker()).toBe(true);
  expect(await verifyReturns(fresh,'reader',true)).toBeGreaterThan(1);
});

test('all authored return descriptors in both extracted archives identify unique actual headings',async({page,browser},testInfo)=>{
  await page.goto('/dashboard');await expect(page.getByTestId('archive-readiness')).toContainText('الحزمتان جاهزتان للتجهيز',{timeout:30000});
  const context=await browser.newContext({offline:true,javaScriptEnabled:false,viewport:{width:320,height:800}});
  const topics=getAllTopics().filter(topic=>authoredHeadingSections(topic.htmlContent).some(([id])=>topic.htmlContent.includes('<!-- reader-example-return:'+id+' -->')));
  try{
    const reader=await context.newPage(),network:string[]=[];
    reader.on('request',req=>{if(/^https?:/.test(req.url()))network.push(req.url());});
    for(const [label,kind] of [['تنزيل مواد المسار فقط','materials'],['تنزيل الحزمة مع سجلاتي','personal']] as const){
      const [download]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:label,exact:true}).press('Enter')]);
      const root=testInfo.outputPath(kind);
      const unzip=spawnSync('python3',['-m','zipfile','-e',await download.path(),root],{encoding:'utf8'});expect(unzip.status,unzip.stderr).toBe(0);
      let count=0;
      for(const topic of topics){
        await reader.goto(pathToFileURL(root+'/course/topics/'+topic.slug+'/lesson.html').href);
        const targets=await reader.locator('a.archive-example-return[href^="#archive-example-link-"]').evaluateAll(links=>links.map(link=>{
          const id=link.getAttribute('href')!.slice('#archive-example-link-'.length);
          const heading=document.getElementById(id);
          return {id,description:link.getAttribute('aria-describedby'),valid:heading?.matches('h3,h4')===true&&document.querySelectorAll('#'+CSS.escape(id)).length===1&&!!heading.textContent?.trim()};
        }));
        const expected=authoredHeadingSections(topic.htmlContent).map(([id])=>id).filter(id=>topic.htmlContent.includes('<!-- reader-example-return:'+id+' -->'));
        expect(targets.map(t=>t.id)).toEqual(expected);
        for(const target of targets){expect(target.description).toBe(target.id);expect(target.valid).toBe(true);}
        count+=targets.length;
        if(sampleSlugs.includes(topic.slug))await verifyReturns(reader,'archive',true);
      }
      expect(count).toBeGreaterThan(150);console.log(kind,'verified return descriptors',count);
    }
    expect(network).toEqual([]);
  }finally{await context.close();}
});
