import {expect,test,type Page} from '@playwright/test';
import {spawnSync} from 'node:child_process';
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {getTopicLearningContent} from '../src/lib/learningContent';

const slug='ui-ux-roles-navigation',route='/learn/'+slug,id='role-panel-visibility-proof';
const title='مختبر واجهة: إخفاء اللوحة أو منع التفاعل معها؟';

async function mouseActivate(page:Page,id:string){
  const target=page.locator('#'+id);
  await target.scrollIntoViewIfNeeded();
  const box=(await target.boundingBox())!;
  expect(box.height).toBeGreaterThanOrEqual(44);
  await page.mouse.click(box.x+box.width/2,box.y+box.height/2);
}

async function verifyLab(page:Page){
  const count=(id:string)=>page.locator('#'+id+'-count');
  await expect(page.locator('#ready')).toContainText('المختبر جاهز');
  const cdp=await page.context().newCDPSession(page);
  await cdp.send('Accessibility.enable');
  const exposed=async(name:string)=>(await cdp.send('Accessibility.getFullAXTree')).nodes.some(node=>!node.ignored&&node.role?.value==='button'&&node.name?.value===name);
  await expect(page.locator('#aria-action')).toBeVisible();
  await expect.poll(()=>exposed('إجراء اللوحة الأولى')).toBe(false);
  await expect(page.locator('#paused-action')).toBeVisible();
  await expect.poll(()=>exposed('إجراء اللوحة الثانية')).toBe(false);
  await expect(page.locator('#hidden-action')).toHaveCount(1);
  await expect(page.locator('#hidden-action')).toBeHidden();
  await page.locator('#start').focus();
  await page.keyboard.press('Tab');
  await expect(page.locator('#aria-action')).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(count('aria-action')).toHaveText('1');
  await page.keyboard.press('Tab');
  await expect(page.locator('#toggle')).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(page.locator('#ordinary')).toBeFocused();
  await mouseActivate(page,'aria-action');
  await expect(count('aria-action')).toHaveText('2');
  await mouseActivate(page,'paused-action');
  await expect(count('paused-action')).toHaveText('0');
  await page.locator('#paused-action').focus();
  await expect(page.locator('#paused-action')).not.toBeFocused();
  await expect(count('hidden-action')).toHaveText('0');
  await page.locator('#toggle').press('Enter');
  await expect(page.locator('#reason')).toHaveText('اللوحة متاحة للتجربة.');
  await expect.poll(()=>exposed('إجراء اللوحة الثانية')).toBe(true);
  await page.locator('#start').focus();
  await page.keyboard.press('Tab');
  await page.keyboard.press('Tab');
  await expect(page.locator('#paused-action')).toBeFocused();
  await page.keyboard.press('Enter');
  await page.locator('#paused-action').press('Space');
  await mouseActivate(page,'paused-action');
  await expect(count('paused-action')).toHaveText('3');
  await page.locator('#toggle').press('Enter');
  await expect(page.locator('#reason')).toHaveText('اللوحة متوقفة للتجهيز.');
  await expect.poll(()=>exposed('إجراء اللوحة الثانية')).toBe(false);
  await expect(page.locator('#toggle')).toBeFocused();
  await mouseActivate(page,'paused-action');
  await expect(count('paused-action')).toHaveText('3');
  await page.locator('#paused-action').focus();
  await expect(page.locator('#paused-action')).not.toBeFocused();
  // An inert subtree is not an authorization boundary. This is intentionally
  // separate from actual keyboard/pointer attempts in the synthetic lab.
  await page.locator('#paused-action').evaluate(el=>(el as HTMLButtonElement).click());
  await expect(count('paused-action')).toHaveText('4');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
  await cdp.detach();
}

for(const javaScriptEnabled of [true,false]){
  test('role panel visibility example is accessible from the actual reader (scripts '+javaScriptEnabled+')',async({browser,baseURL})=>{
    const context=await browser.newContext({baseURL,javaScriptEnabled,viewport:{width:320,height:800}});
    try{
      const page=await context.newPage();
      await page.goto(route+'#'+id);
      const example=page.getByRole('region',{name:title,exact:true});
      await expect(example.getByRole('heading')).toBeFocused();
      const source=(await example.locator('pre code').textContent())!;
      expect(source).toContain('id="paused-panel" inert');
      expect(source).toContain('panel.inert = !panel.inert');
      const summary=example.locator('summary');
      expect((await summary.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await summary.press('Enter');
      await expect(example.locator('details')).toContainText('Tab يتخطّاها');
      await expect(example).toContainText('لا تجربة قارئ شاشة فعلي');
      if(javaScriptEnabled){
        await context.grantPermissions(['clipboard-read','clipboard-write']);
        await example.getByRole('button',{name:'نسخ مختبر إخفاء اللوحات والتفاعل'}).press('Enter');
        await expect.poll(()=>page.evaluate(()=>navigator.clipboard.readText())).toBe(source);
      }
      await example.getByRole('link',{name:'ارجع لنفس المثال في فهرس الدرس'}).press('Enter');
      await expect(page.locator('#reader-example-index-link-'+id)).toBeFocused();
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }finally{await context.close();}
  });
}

test('role panel visibility distinguishes real pointer and keyboard activation and catches three mutations',async({page,browser},testInfo)=>{
  await page.goto(route+'#'+id);
  const source=(await page.getByRole('region',{name:title,exact:true}).locator('pre code').textContent())!;
  const root=testInfo.outputPath('training');mkdirSync(root,{recursive:true});
  const context=await browser.newContext({offline:true,viewport:{width:320,height:800}});
  try{
    const lab=await context.newPage(),network:string[]=[];
    lab.on('request',req=>{if(/^https?:/.test(req.url()))network.push(req.url());});
    const file=root+'/nav_panel_visibility_lab.html';writeFileSync(file,source,'utf8');
    await lab.goto(pathToFileURL(file).href);
    await verifyLab(lab);
    for(const [name,mutated] of [
      ['aria-instead-of-inert',source.replace('id="paused-panel" inert','id="paused-panel" aria-hidden="true"')],
      ['aria-instead-of-hidden',source.replace('id="hidden-panel" hidden','id="hidden-panel" aria-hidden="true"')],
      ['resume-fails',source.replace('panel.inert = !panel.inert','panel.inert = true')],
    ] as const){
      expect(mutated).not.toBe(source);
      const variant=root+'/'+name+'.html';writeFileSync(variant,mutated,'utf8');
      await lab.goto(pathToFileURL(variant).href);
      if(name==='aria-instead-of-inert'){
        await lab.locator('#paused-action').focus();
        await expect(lab.locator('#paused-action')).toBeFocused();
        await lab.locator('#paused-action').press('Enter');
        await expect(lab.locator('#paused-action-count')).toHaveText('1');
      }else if(name==='aria-instead-of-hidden'){
        await expect(lab.locator('#hidden-action')).toBeVisible();
        await mouseActivate(lab,'hidden-action');
        await expect(lab.locator('#hidden-action-count')).toHaveText('1');
      }else{
        await lab.locator('#toggle').press('Enter');
        await expect(lab.locator('#paused-panel')).toHaveAttribute('inert','');
        await expect(lab.locator('#reason')).toHaveText('اللوحة متوقفة للتجهيز.');
      }
    }
    expect(network).toEqual([]);
  }finally{await context.close();}
  const contextNoScript=await browser.newContext({offline:true,javaScriptEnabled:false,viewport:{width:320,height:800}});
  try{
    const lab=await contextNoScript.newPage();
    await lab.goto(pathToFileURL(root+'/nav_panel_visibility_lab.html').href);
    await expect(lab.locator('#ready')).toHaveText('لم يُنفّذ: تحتاج JavaScript.');
    await expect(lab.locator('button:disabled')).toHaveCount(5);
    await lab.locator('#start').focus();
    await lab.keyboard.press('Tab');
    expect(await lab.locator('output').allTextContents()).toEqual(['0','0','0','0']);
  }finally{await contextNoScript.close();}
});

test('role panel visibility example reopens offline with the exact source',async({page,context})=>{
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
  await expect(example.locator('details')).toContainText('Tab يتخطّاها');
  await expect(fresh.locator('.learning-activities')).toHaveAttribute('data-offline-content-version',String(getTopicLearningContent(slug)!.contentVersion));
  expect(await fresh.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
});

test('both archives preserve the role panel visibility source and blank rubric',async({page,browser},testInfo)=>{
  await page.goto(route+'#'+id);
  const source=(await page.getByRole('region',{name:title,exact:true}).locator('pre code').textContent())!;
  await page.goto('/dashboard');
  await expect(page.getByTestId('archive-readiness')).toContainText('الحزمتان جاهزتان للتجهيز',{timeout:30000});
  const context=await browser.newContext({offline:true,javaScriptEnabled:false,viewport:{width:320,height:800}});
  const runContext=await browser.newContext({offline:true,viewport:{width:320,height:800}});
  try{
    const reader=await context.newPage(),runner=await runContext.newPage(),network:string[]=[];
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
      await expect(example).toContainText('Tab يتخطّاها');
      expect(readFileSync(folder+'learning-summary.md','utf8')).toContain('aria-hidden عن inert وhidden');
      expect(readFileSync(folder+'rubric-evidence-'+slug+'.md','utf8')).toContain('لم يُفحص بعد');
      const file=root+'/nav-panel-copy.html';writeFileSync(file,source,'utf8');
      await runner.goto(pathToFileURL(file).href);await verifyLab(runner);
      await example.getByRole('link',{name:'ارجع لنفس المثال في فهرس هذا الملف'}).press('Enter');
      await expect(entry).toBeFocused();
    }
    expect(network).toEqual([]);
  }finally{await context.close();await runContext.close();}
});
