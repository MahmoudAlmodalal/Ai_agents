import {expect,test,type Browser,type Page} from '@playwright/test';
import {spawnSync} from 'node:child_process';
import {mkdirSync,writeFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {getTopicLearningContent} from '../src/lib/learningContent';

const slug='tailwind-css-responsive',route='/learn/'+slug,id='tailwind-pointer-overlay-proof';
const title='مختبر طبقة شفافة: الزر ظاهر والكيبورد يعمل، ليش النقر ما وصل؟';

async function hit(page:Page, id:string){
  const box=await page.locator('#'+id).boundingBox();
  expect(box).not.toBeNull();
  expect(box!.height).toBeGreaterThanOrEqual(44);
  const x=box!.x+box!.width/2,y=box!.y+box!.height/2;
  const hit=await page.evaluate(({x,y})=>document.elementFromPoint(x,y)?.id,{x,y});
  await page.mouse.click(x,y);
  return hit;
}

async function run(browser:Browser,source:string,folder:string){
  mkdirSync(folder,{recursive:true});
  const file=folder+'/pointer_overlay_lab.html';
  writeFileSync(file,source,'utf8');
  const context=await browser.newContext({offline:true,viewport:{width:320,height:800}});
  try{
    const page=await context.newPage(),network:string[]=[];
    page.on('request',req=>{if(/^https?:/.test(req.url()))network.push(req.url());});
    await page.goto(pathToFileURL(file).href);
    const a=page.locator('#count-a'),b=page.locator('#count-b');
    expect(await hit(page,'bad')).toBe('cover-a');
    expect(await hit(page,'good')).toBe('good');
    await expect(a).toHaveText('0');await expect(b).toHaveText('1');
    await page.reload();
    await page.keyboard.press('Tab');
    await expect(page.locator('#bad')).toBeFocused();
    await page.keyboard.press('Enter');
    await page.keyboard.press('Space');
    await expect(a).toHaveText('2');
    await page.keyboard.press('Tab');
    await expect(page.locator('#good')).toBeFocused();
    await page.keyboard.press('Enter');
    await page.keyboard.press('Space');
    await expect(b).toHaveText('2');
    for(const width of [320,1280]){
      await page.setViewportSize({width,height:800});
      await page.evaluate(()=>document.documentElement.style.fontSize='32px');
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(width);
      await page.locator('#bad').scrollIntoViewIfNeeded();
      expect(await hit(page,'bad')).toBe('cover-a');
      await page.locator('#good').scrollIntoViewIfNeeded();
      expect(await hit(page,'good')).toBe('good');
    }
    await expect(a).toHaveText('2');await expect(b).toHaveText('4');
    // Use physical pointer and keyboard actions: locator.click() treats
    // aria-disabled as a disabled control before delivering the event.
    await page.setViewportSize({width:320,height:800});
    await page.reload();
    const c=page.locator('#count-c'),d=page.locator('#count-d');
    const e=page.locator('#count-e'),f=page.locator('#count-f');
    const ids=['pointer-only','aria-only','native-disabled','guarded'];
    const hitIds=['pointer-zone','aria-only','native-disabled','guarded'];
    for(const [i,button] of ids.entries()){
      await page.locator('#'+button).scrollIntoViewIfNeeded();
      expect(await hit(page,button)).toBe(hitIds[i]);
    }
    await expect(c).toHaveText('0');await expect(d).toHaveText('1');
    await expect(e).toHaveText('0');await expect(f).toHaveText('0');
    await page.reload();
    for(const button of ['bad','good','pointer-only','aria-only','guarded']){
      await page.keyboard.press('Tab');
      await expect(page.locator('#'+button)).toBeFocused();
      if(button==='pointer-only'||button==='aria-only'||button==='guarded'){
        await page.keyboard.press('Enter');
        await page.keyboard.press('Space');
        await expect(page.locator('#'+button)).toBeFocused();
      }
    }
    await expect(c).toHaveText('2');await expect(d).toHaveText('2');
    await expect(e).toHaveText('0');await expect(f).toHaveText('0');

    for(const width of [320,1280]){
      await page.setViewportSize({width,height:800});
      await page.evaluate(()=>document.documentElement.style.fontSize='32px');
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(width);
      for(const [i,button] of ids.entries()){
        await page.locator('#'+button).scrollIntoViewIfNeeded();
        expect(await hit(page,button)).toBe(hitIds[i]);
      }
    }
    await expect(c).toHaveText('2');await expect(d).toHaveText('4');
    await expect(e).toHaveText('0');await expect(f).toHaveText('0');

    const variant=source.replace('class="decoration pass-through"','class="decoration"');
    expect(variant).not.toBe(source);
    const badFile=folder+'/wrong_variant.html';writeFileSync(badFile,variant,'utf8');
    await page.goto(pathToFileURL(badFile).href);
    expect(await hit(page,'good')).toBe('cover-b');
    await expect(b).toHaveText('0');
    await page.locator('#good').focus();
    await page.keyboard.press('Enter');
    await expect(b).toHaveText('1');
    // Removing the guard permits activation despite aria-disabled.
    const noGuard=source.replace("if (buttonId === 'guarded' && button.getAttribute('aria-disabled') === 'true')", "if (false)");
    expect(noGuard).not.toBe(source);
    writeFileSync(folder+'/unguarded.html',noGuard,'utf8');
    await page.goto(pathToFileURL(folder+'/unguarded.html').href);
    await page.locator('#guarded').scrollIntoViewIfNeeded();
    expect(await hit(page,'guarded')).toBe('guarded');
    await expect(f).toHaveText('1');
    await page.locator('#guarded').focus();
    await page.keyboard.press('Enter');
    await page.keyboard.press('Space');
    await expect(f).toHaveText('3');

    const noNative=source.replace('id="native-disabled" type="button" disabled','id="native-disabled" type="button"');
    expect(noNative).not.toBe(source);
    writeFileSync(folder+'/native-broken.html',noNative,'utf8');
    await page.goto(pathToFileURL(folder+'/native-broken.html').href);
    await page.locator('#native-disabled').scrollIntoViewIfNeeded();
    expect(await hit(page,'native-disabled')).toBe('native-disabled');
    await expect(e).toHaveText('1');
    await page.locator('#aria-only').focus();
    await page.keyboard.press('Tab');
    await expect(page.locator('#native-disabled')).toBeFocused();
    expect(network).toEqual([]);
  }finally{await context.close();}
}

for(const javaScriptEnabled of [true,false]){
  test(`pointer overlay explanation and actual source work (scripts ${javaScriptEnabled})`,async({browser,baseURL},testInfo)=>{
    const context=await browser.newContext({baseURL,javaScriptEnabled,viewport:{width:320,height:800}});
    try{
      const page=await context.newPage();await page.goto(route+'#'+id);
      const lab=page.getByRole('region',{name:title,exact:true});
      await expect(lab.getByRole('heading',{name:title,exact:true})).toBeFocused();
      const source=(await lab.locator('pre.code-content code').textContent())!;
      expect(source).toContain('.pass-through { pointer-events: none; }');
      await run(browser,source,testInfo.outputPath('local'));
      const summary=lab.locator(':scope > details > summary');
      expect((await summary.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await summary.press('Enter');
      await expect(lab).toContainText('العدّادان المتوقعان 0 و1');
      await expect(lab).toContainText('هذا الإصلاح للزخرفة غير التفاعلية فقط');
      await expect(lab).toContainText('إطفاء المؤشر أو وصف aria-disabled وحده لا يعطّل السلوك');
      await expect(lab).toContainText('ويتجاوز Tab هـ إلى و');
      if(javaScriptEnabled){
        await context.grantPermissions(['clipboard-read','clipboard-write']);
        await lab.getByRole('button',{name:'نسخ مختبر طبقة النقر'}).press('Enter');
        await expect.poll(()=>page.evaluate(()=>navigator.clipboard.readText())).toBe(source);
      }
      await page.evaluate(()=>document.documentElement.style.fontSize='32px');
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس الدرس'}).press('Enter');
      await expect(page.locator('#reader-example-index-link-'+id)).toBeFocused();
    }finally{await context.close();}
  });
}

test('saved Tailwind edition contains the same pointer source offline',async({page,context},testInfo)=>{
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
  const recovered=(await lab.locator('pre code').textContent())!;
  expect(recovered).toBe(source);
  await expect(fresh.locator('[data-offline-content-version]')).toHaveAttribute('data-offline-content-version',String(getTopicLearningContent(slug)!.contentVersion));
  await run(page.context().browser()!,recovered,testInfo.outputPath('cached-local'));
});

test('both actual ZIPs preserve pointer source for an offline file trial',async({page,browser},testInfo)=>{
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
      expect(recovered).toBe(source);
      await run(browser,recovered,root+'/training');
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس هذا الملف'}).press('Enter');
      await expect(entry).toBeFocused();
    }
    expect(network).toEqual([]);
  }finally{await context.close();}
});
