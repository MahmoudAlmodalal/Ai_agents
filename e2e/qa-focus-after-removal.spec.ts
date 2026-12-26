import {expect,test,type Browser,type Page} from '@playwright/test';
import {spawnSync} from 'node:child_process';
import {existsSync,readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {getTopicLearningContent} from '../src/lib/learningContent';

const slug='integrated-project-qa', route='/learn/'+slug;
const id='qa-focus-after-removal-proof';
const title='مختبر QA: وين يروح التركيز لما يختفي الصف؟';
const names=(page:Page,section:string)=>page.locator(section+' button').evaluateAll(buttons=>buttons.map(button=>(button as HTMLElement).dataset.id));
async function exercise(browser:Browser,source:string){
  const context=await browser.newContext({offline:true,viewport:{width:320,height:800}});
  try{
    const page=await context.newPage(), requests:string[]=[];
    page.on('request',r=>requests.push(r.url()));
    await page.setContent(source);
    const before=page.locator('section[data-policy="none"]'),after=page.locator('section[data-policy="restore"]');
    const focusToken=()=>page.evaluate(()=>{const a=document.activeElement as HTMLElement;return a.dataset.id||a.id||a.tagName;});
    expect(await names(page,'section[data-policy="none"]')).toEqual(['CAM-01','CAM-02','CAM-03']);
    await page.keyboard.press('Tab');
    await expect(before.getByRole('button',{name:'إزالة CAM-01',exact:true})).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(before.getByRole('button',{name:'إزالة CAM-02',exact:true})).toBeFocused();
    await page.keyboard.press('Enter');
    expect(await names(page,'section[data-policy="none"]')).toEqual(['CAM-01','CAM-03']);
    await expect(before.getByRole('status')).toHaveText('أزيل CAM-02؛ المتبقي 2');
    expect(await focusToken()).toBe('BODY');
    // Re-enter the repaired group deliberately; subsequent actions are keyboard-only.
    await after.getByRole('button',{name:'إزالة CAM-01',exact:true}).focus();
    await page.keyboard.press('Tab');
    await expect(after.getByRole('button',{name:'إزالة CAM-02',exact:true})).toBeFocused();
    const observed:string[]=[];
    await page.keyboard.press('Enter');
    observed.push(await focusToken());
    expect(await names(page,'section[data-policy="restore"]')).toEqual(['CAM-01','CAM-03']);
    await expect(after.getByRole('status')).toHaveText('أزيل CAM-02؛ المتبقي 2');
    // If this variant lost focus, diagnose the exact first failure without deleting an unrelated row.
    if(observed[0]!=='CAM-03')return observed;
    await expect(after.getByRole('button',{name:'إزالة CAM-03',exact:true})).toBeFocused();
    const outline=await after.getByRole('button',{name:'إزالة CAM-03',exact:true}).evaluate(el=>getComputedStyle(el).outlineStyle);
    expect(outline).toBe('solid');
    await page.keyboard.press('Space');
    observed.push(await focusToken());
    expect(await names(page,'section[data-policy="restore"]')).toEqual(['CAM-01']);
    await expect(after.getByRole('status')).toHaveText('أزيل CAM-03؛ المتبقي 1');
    if(observed[1]!=='CAM-01')return observed;
    await page.keyboard.press('Enter');
    observed.push(await focusToken());
    expect(await names(page,'section[data-policy="restore"]')).toEqual([]);
    await expect(after.getByRole('status')).toHaveText('أزيل CAM-01؛ المتبقي 0');
    // The unchanged baseline group is still present and unaffected.
    expect(await names(page,'section[data-policy="none"]')).toEqual(['CAM-01','CAM-03']);
    if(observed[2]!=='after')return observed;
    await expect(after.getByRole('heading')).toBeFocused();
    expect(await after.getByRole('heading').evaluate(el=>getComputedStyle(el).outlineStyle)).toBe('solid');
    expect(await after.getByRole('heading').getAttribute('tabindex')).toBe('-1');
    // A new fixture: first row removal selects the next, not a global index.
    await page.setContent(source);
    await page.locator('#after').focus();
    await page.keyboard.press('Tab');
    await expect(after.getByRole('button',{name:'إزالة CAM-01',exact:true})).toBeFocused();
    await page.keyboard.press('Enter');
    observed.push(await focusToken());
    expect(await names(page,'section[data-policy="restore"]')).toEqual(['CAM-02','CAM-03']);
    await expect(after.getByRole('status')).toHaveText('أزيل CAM-01؛ المتبقي 2');
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    expect(requests).toEqual([]);
    return observed;
  }finally{await context.close();}
}

for(const javaScriptEnabled of [true,false]){
  test('QA focus restoration reader and exact copied fixture scripts '+javaScriptEnabled,async({browser,baseURL})=>{
    const ctx=await browser.newContext({baseURL,viewport:{width:320,height:800},javaScriptEnabled});
    try{
      const page=await ctx.newPage();
      await page.goto(route+'#'+id);
      const lab=page.getByRole('region',{name:title,exact:true});
      await expect(lab.getByRole('heading')).toBeFocused();
      const code=(await lab.locator('pre code').textContent())!;
      expect(await exercise(browser,code)).toEqual(['CAM-03','CAM-01','after','CAM-02']);
      const summary=lab.locator(':scope > details > summary');
      expect((await summary.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await summary.press('Enter');
      await expect(lab).toContainText('التحقق من عدد الصفوف وحده لا يكفي');
      if(javaScriptEnabled){
        await ctx.grantPermissions(['clipboard-read','clipboard-write']);
        await lab.getByRole('button',{name:'نسخ مختبر التركيز بعد إزالة الصف'}).press('Enter');
        await expect.poll(()=>page.evaluate(()=>navigator.clipboard.readText())).toBe(code);
      }
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس الدرس'}).press('Enter');
      await expect(page.locator('#reader-example-index-link-'+id)).toBeFocused();
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }finally{await ctx.close();}
  });
}
test('QA focus restoration detects removed restoration, missing previous fallback, and missing empty heading',async({page,browser})=>{
  await page.goto(route+'#'+id);
  const source=(await page.getByRole('region',{name:title,exact:true}).locator('pre code').textContent())!;
  const variants=[
    ['destination.focus();','void destination;',['BODY']],
    ['row.nextElementSibling ?? row.previousElementSibling','row.nextElementSibling',['CAM-03','after']],
    ['neighbor?.querySelector("button") ?? heading','neighbor?.querySelector("button") ?? document.body',['CAM-03','CAM-01','BODY']],
  ] as const;
  for(const [from,to,observed] of variants){
    const variant=source.replace(from,to);
    expect(variant).not.toBe(source);
    expect(await exercise(browser,variant)).toEqual([...observed]);
  }
});

test('genuine saved QA lesson retains focus lab and new version offline',async({page,context,browser})=>{
  await page.setViewportSize({width:320,height:800});
  await page.goto(route+'#'+id);
  const code=(await page.getByRole('region',{name:title,exact:true}).locator('pre code').textContent())!;
  await expect.poll(()=>page.evaluate(()=>Boolean(navigator.serviceWorker?.controller)),{timeout:20000}).toBe(true);
  await page.getByRole('button',{name:'حفظ للمطالعة بدون إنترنت',exact:true}).click();
  const saved=page.getByRole('button',{name:'إزالة النسخة المحفوظة بدون إنترنت',exact:true});
  const error=page.locator('[aria-label="أدوات قراءة الموضوع"]').getByRole('alert');
  await expect(saved.or(error)).toBeVisible({timeout:90000});
  if(await error.isVisible())throw Error(await error.innerText());
  const fresh=await context.newPage();
  await fresh.setViewportSize({width:320,height:800});
  const cdp=await context.newCDPSession(fresh);
  await cdp.send('Network.enable');await cdp.send('Network.setCacheDisabled',{cacheDisabled:true});
  await page.close();await context.setOffline(true);
  expect((await fresh.goto(route+'#'+id))?.fromServiceWorker()).toBe(true);
  const lab=fresh.getByRole('region',{name:title,exact:true});
  await expect(lab.getByRole('heading')).toBeFocused();
  expect(await lab.locator('pre code').textContent()).toBe(code);
  expect(await exercise(browser,code)).toEqual(['CAM-03','CAM-01','after','CAM-02']);
  await expect(fresh.locator('.learning-activities')).toHaveAttribute('data-offline-content-version',String(getTopicLearningContent(slug)!.contentVersion));
});
test('both extracted archives preserve QA focus source, return and blank rubric without a native extra file',async({page,browser},testInfo)=>{
  await page.goto(route+'#'+id);
  const code=(await page.getByRole('region',{name:title,exact:true}).locator('pre code').textContent())!;
  await page.goto('/dashboard');
  await expect(page.getByTestId('archive-readiness')).toContainText('الحزمتان جاهزتان للتجهيز',{timeout:30000});
  const ctx=await browser.newContext({offline:true,javaScriptEnabled:false,viewport:{width:320,height:800}});
  try{
    const reader=await ctx.newPage(),requests:string[]=[];
    reader.on('request',r=>{if(/^https?:/.test(r.url()))requests.push(r.url());});
    for(const [label,kind] of [['تنزيل مواد المسار فقط','materials'],['تنزيل الحزمة مع سجلاتي','personal']] as const){
      const [file]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:label,exact:true}).press('Enter')]);
      const root=testInfo.outputPath(kind);
      const unzip=spawnSync('python3',['-m','zipfile','-e',await file.path(),root],{encoding:'utf8'});
      expect(unzip.status,unzip.stderr).toBe(0);
      const folder=root+'/course/topics/'+slug+'/';
      await reader.goto(pathToFileURL(folder+'lesson.html').href);
      const entry=reader.locator('#archive-example-link-'+id);
      await entry.press('Enter');
      const lab=reader.getByRole('region',{name:title,exact:true});
      await expect(lab.getByRole('heading')).toBeFocused();
      const extracted=(await lab.locator('pre code').textContent())!;
      expect(extracted).toBe(code);
      expect(await exercise(browser,extracted)).toEqual(['CAM-03','CAM-01','after','CAM-02']);
      expect(existsSync(folder+'labs/qa_focus_after_removal.html')).toBe(false);
      expect(existsSync(folder+'labs/qa_button_names.html')).toBe(true);
      expect(readFileSync(folder+'rubric-evidence-'+slug+'.md','utf8')).toContain('لم يُفحص بعد');
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس هذا الملف'}).press('Enter');
      await expect(entry).toBeFocused();
      expect(await reader.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }
    expect(requests).toEqual([]);
  }finally{await ctx.close();}
});
