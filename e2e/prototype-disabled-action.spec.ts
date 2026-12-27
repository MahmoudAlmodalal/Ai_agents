import {expect,test,type Page} from '@playwright/test';
import {spawnSync} from 'node:child_process';
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {getTopicLearningContent} from '../src/lib/learningContent';

const slug='interactive-prototype',route='/learn/'+slug,id='prototype-disabled-action-proof';
const title='مختبر واجهة: زر غير متاح، هل يمنع التنفيذ فعلًا؟';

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
  await page.locator('#start').focus();
  await page.keyboard.press('Tab');
  await expect(page.locator('#label-only')).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(page.locator('#pointer-only')).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(page.locator('#guarded')).toBeFocused();
  await mouseActivate(page,'native');
  await expect(count('native')).toHaveText('0');
  await mouseActivate(page,'label-only');
  await page.locator('#label-only').press('Enter');
  await page.locator('#label-only').press('Space');
  await expect(count('label-only')).toHaveText('3');
  await mouseActivate(page,'pointer-only');
  await expect(count('pointer-only')).toHaveText('0');
  await page.locator('#pointer-only').press('Enter');
  await page.locator('#pointer-only').press('Space');
  await expect(count('pointer-only')).toHaveText('2');
  await mouseActivate(page,'guarded');
  await page.locator('#guarded').press('Enter');
  await page.locator('#guarded').press('Space');
  await expect(count('guarded')).toHaveText('0');
  await expect(page.locator('#guarded')).toHaveAttribute('aria-disabled','true');
  await expect(page.locator('#guarded')).toHaveAccessibleDescription('غير متاح: التجهيز غير مكتمل.');
  await page.locator('#toggle').press('Enter');
  await expect(page.locator('#guarded')).toHaveAttribute('aria-disabled','false');
  await expect(page.locator('#guarded')).toHaveAccessibleDescription('متاح في المحاكاة.');
  await mouseActivate(page,'guarded');
  await page.locator('#guarded').press('Enter');
  await page.locator('#guarded').press('Space');
  await expect(count('guarded')).toHaveText('3');
  await page.locator('#toggle').press('Enter');
  await expect(page.locator('#guarded')).toHaveAttribute('aria-disabled','true');
  await mouseActivate(page,'guarded');
  await page.locator('#guarded').press('Enter');
  await page.locator('#guarded').press('Space');
  await expect(count('guarded')).toHaveText('3');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
}

for(const javaScriptEnabled of [true,false]){
  test('prototype disabled action example is accessible from the actual reader (scripts '+javaScriptEnabled+')',async({browser,baseURL})=>{
    const context=await browser.newContext({baseURL,javaScriptEnabled,viewport:{width:320,height:800}});
    try{
      const page=await context.newPage();
      await page.goto(route+'#'+id);
      const example=page.getByRole('region',{name:title,exact:true});
      await expect(example.getByRole('heading')).toBeFocused();
      const source=(await example.locator('pre code').textContent())!;
      expect(source).toContain('pointer-events: none');
      expect(source).toContain('event.preventDefault()');
      const summary=example.locator('summary');
      expect((await summary.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await summary.press('Enter');
      await expect(example.locator('details')).toContainText('منع المؤشر غير منع الإجراء');
      await expect(example).toContainText('لا فحص قارئ شاشة أو لمس فعلي');
      if(javaScriptEnabled){
        await context.grantPermissions(['clipboard-read','clipboard-write']);
        await example.getByRole('button',{name:'نسخ مختبر الزر غير المتاح'}).press('Enter');
        await expect.poll(()=>page.evaluate(()=>navigator.clipboard.readText())).toBe(source);
      }
      await example.getByRole('link',{name:'ارجع لنفس المثال في فهرس الدرس'}).press('Enter');
      await expect(page.locator('#reader-example-index-link-'+id)).toBeFocused();
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }finally{await context.close();}
  });
}

test('prototype disabled action distinguishes real pointer and keyboard activation and catches three mutations',async({page,browser},testInfo)=>{
  await page.goto(route+'#'+id);
  const source=(await page.getByRole('region',{name:title,exact:true}).locator('pre code').textContent())!;
  const root=testInfo.outputPath('training');mkdirSync(root,{recursive:true});
  const context=await browser.newContext({offline:true,viewport:{width:320,height:800}});
  try{
    const lab=await context.newPage(),network:string[]=[];
    lab.on('request',req=>{if(/^https?:/.test(req.url()))network.push(req.url());});
    const file=root+'/prototype_disabled_lab.html';writeFileSync(file,source,'utf8');
    await lab.goto(pathToFileURL(file).href);
    await verifyLab(lab);
    for(const [name,mutated,target,action] of [
      ['unguarded',source.replace('if (guarded.getAttribute("aria-disabled") === "true")','if (false)'), 'guarded','Enter'],
      ['pointer-unblocked',source.replace('#pointer-only { pointer-events: none; }','#pointer-only { pointer-events: auto; }'),'pointer-only','pointer'],
      ['double-enter',source.replace('  byId("toggle").addEventListener','  guarded.addEventListener("keydown", e => { if (e.key === "Enter" && guarded.getAttribute("aria-disabled") === "false") record("guarded"); });\n  byId("toggle").addEventListener'),'guarded','double'],
    ] as const){
      expect(mutated).not.toBe(source);
      const variant=root+'/'+name+'.html';writeFileSync(variant,mutated,'utf8');
      await lab.goto(pathToFileURL(variant).href);
      if(action==='pointer')await mouseActivate(lab,target);
      else{
        if(action==='double')await lab.locator('#toggle').press('Enter');
        await lab.locator('#'+target).press('Enter');
      }
      await expect(lab.locator('#'+target+'-count')).toHaveText(action==='double'?'2':'1');
    }
    expect(network).toEqual([]);
  }finally{await context.close();}
  const contextNoScript=await browser.newContext({offline:true,javaScriptEnabled:false,viewport:{width:320,height:800}});
  try{
    const lab=await contextNoScript.newPage();
    await lab.goto(pathToFileURL(root+'/prototype_disabled_lab.html').href);
    await expect(lab.locator('#ready')).toHaveText('لم يُنفّذ: تحتاج JavaScript.');
    await expect(lab.locator('button:disabled')).toHaveCount(5);
    await lab.locator('#start').focus();
    await lab.keyboard.press('Tab');
    expect(await lab.locator('output').allTextContents()).toEqual(['0','0','0','0']);
  }finally{await contextNoScript.close();}
});

test('prototype disabled action example reopens offline with the exact source',async({page,context})=>{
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
  await expect(example.locator('details')).toContainText('منع المؤشر غير منع الإجراء');
  await expect(fresh.locator('.learning-activities')).toHaveAttribute('data-offline-content-version',String(getTopicLearningContent(slug)!.contentVersion));
  expect(await fresh.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
});

test('both archives preserve the prototype disabled action source and blank rubric',async({page,browser},testInfo)=>{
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
      await expect(example).toContainText('منع المؤشر غير منع الإجراء');
      expect(readFileSync(folder+'learning-summary.md','utf8')).toContain('حارس التنفيذ');
      expect(readFileSync(folder+'rubric-evidence-'+slug+'.md','utf8')).toContain('لم يُفحص بعد');
      const file=root+'/prototype-disabled-copy.html';writeFileSync(file,source,'utf8');
      await runner.goto(pathToFileURL(file).href);await verifyLab(runner);
      await example.getByRole('link',{name:'ارجع لنفس المثال في فهرس هذا الملف'}).press('Enter');
      await expect(entry).toBeFocused();
    }
    expect(network).toEqual([]);
  }finally{await context.close();await runContext.close();}
});
