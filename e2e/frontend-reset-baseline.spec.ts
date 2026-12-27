import {expect,test,type Browser} from '@playwright/test';
import {spawnSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {getTopicLearningContent} from '../src/lib/learningContent';

const slug='frontend-incremental-implementation';
const route='/learn/'+slug;
const id='frontend-reset-baseline-proof';
const title='تمرين: ألغيت التعديل، ليش رجعت نسخة أقدم من آخر قيمة مؤكدة؟';

async function checkFixture(browser:Browser,source:string){
  const context=await browser.newContext({offline:true,viewport:{width:320,height:800}});
  try{
    const page=await context.newPage(),requests:string[]=[];
    page.on('request',r=>requests.push(r.url()));
    await page.setContent(source);
    for(const mode of ['old','current']){
      const form=page.locator('#'+mode);
      const title=form.getByLabel('العنوان',{exact:true});
      const notify=form.getByRole('checkbox',{name:'إرسال إشعار'});
      const load=form.getByRole('button',{name:'تحميل لقطة v2 التمثيلية'});
      const reset=form.getByRole('button',{name:'إلغاء التحرير محليًا'});
      const measurement=form.locator('.status');
      for(const control of [title,form.locator('.choice'),load,reset]){
        const rect=(await control.boundingBox())!;
        expect(rect.height).toBeGreaterThanOrEqual(44);
        expect(rect.width).toBeGreaterThanOrEqual(44);
        expect(rect.x).toBeGreaterThanOrEqual(0);
        expect(rect.x+rect.width).toBeLessThanOrEqual(320);
      }
      await expect(title).toHaveValue('Title v1');
      await expect(notify).toBeChecked();
      await expect(measurement).toHaveAttribute('data-match','true');
      await load.press('Enter');
      await expect(title).toHaveValue('Title v2');
      await expect(notify).not.toBeChecked();
      await expect(form.locator('.baseline')).toHaveText('v2: Title v2 / notify=false');
      await expect(measurement).toHaveAttribute('data-match','true');
      for(const draft of ['Draft after v2','Another draft']){
        await title.fill(draft);
        if(!(await notify.isChecked()))await notify.press('Space');
        await expect(measurement).toHaveAttribute('data-match','false');
        await reset.press('Enter');
        await expect(reset).toBeFocused();
        await expect(title).toHaveValue(mode==='old'?'Title v1':'Title v2');
        if(mode==='old')await expect(notify).toBeChecked();
        else await expect(notify).not.toBeChecked();
        await expect(measurement).toHaveAttribute('data-match',mode==='old'?'false':'true');
        await expect(form.locator('.baseline')).toHaveText('v2: Title v2 / notify=false');
      }
    }
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    expect(requests).toEqual([]);
    await page.goto('about:blank');await page.setContent(source);
    await expect(page.locator('#current').getByLabel('العنوان')).toHaveValue('Title v1');
    await expect(page.locator('#current').getByRole('checkbox')).toBeChecked();
  }finally{await context.close();}
}

for(const javaScriptEnabled of [true,false]){
  test('reset baseline source is executable from lesson, scripts '+javaScriptEnabled,async({browser,baseURL})=>{
    const context=await browser.newContext({baseURL,javaScriptEnabled,viewport:{width:320,height:800}});
    try{
      const page=await context.newPage();
      await page.goto(route+'#'+id);
      const lab=page.getByRole('region',{name:title,exact:true});
      await expect(lab.getByRole('heading')).toBeFocused();
      const source=(await lab.locator('pre code').textContent())!;
      await checkFixture(browser,source);
      const summary=lab.locator(':scope > details > summary');
      expect((await summary.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await summary.press('Enter');
      await expect(lab.locator('details')).toContainText('النموذج الثاني يرجع Title v2');
      await expect(lab.locator('details li')).toHaveCount(3);
      if(javaScriptEnabled){
        await context.grantPermissions(['clipboard-read','clipboard-write']);
        await lab.getByRole('button',{name:'نسخ مختبر مرجع إلغاء التحرير'}).press('Enter');
        await expect.poll(()=>page.evaluate(()=>navigator.clipboard.readText())).toBe(source);
      }
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس الدرس'}).press('Enter');
      await expect(page.locator('#reader-example-index-link-'+id)).toBeFocused();
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }finally{await context.close();}
  });
}

test('reset baseline exposes incomplete default updates, updating defaults during edits, and no-script state',async({page,browser})=>{
  await page.goto(route+'#'+id);
  const source=(await page.getByRole('region',{name:title,exact:true}).locator('pre code').textContent())!;
  const variants=[
    [source.replace('title.defaultValue = confirmed.title;', '/* missing text baseline */'),'Title v1',false],
    [source.replace('notify.defaultChecked = confirmed.notify;', '/* missing checkbox baseline */'),'Title v2',true],
    [source.replace('form.addEventListener("input", render);','form.addEventListener("input", () => { title.defaultValue=title.value; notify.defaultChecked=notify.checked; render(); });'),'Unconfirmed draft',true],
  ] as const;
  expect(new Set([source,...variants.map(v=>v[0])]).size).toBe(4);
  for(const [variant,expectedTitle,expectedNotify] of variants){
    const context=await browser.newContext({offline:true,viewport:{width:320,height:800}});
    try{
      const doc=await context.newPage();await doc.setContent(variant);
      const form=doc.locator('#current');
      await form.getByRole('button',{name:'تحميل لقطة v2 التمثيلية'}).press('Enter');
      const title=form.getByLabel('العنوان'),notify=form.getByRole('checkbox');
      await title.fill('Unconfirmed draft');await notify.press('Space');
      await form.getByRole('button',{name:'إلغاء التحرير محليًا'}).press('Enter');
      await expect(title).toHaveValue(expectedTitle);
      if(expectedNotify)await expect(notify).toBeChecked();else await expect(notify).not.toBeChecked();
      await expect(form.locator('.status')).toHaveAttribute('data-match','false');
    }finally{await context.close();}
  }
  const context=await browser.newContext({offline:true,javaScriptEnabled:false,viewport:{width:320,height:800}});
  try {
    const doc=await context.newPage();await doc.setContent(source);
    for(const form of await doc.locator('form').all()){
      await expect(form.getByLabel('العنوان')).toBeDisabled();
      await expect(form.getByRole('checkbox')).toBeDisabled();
      await expect(form.getByRole('button',{name:'إلغاء التحرير محليًا'})).toBeDisabled();
      await expect(form.locator('.status')).toHaveText('JavaScript مطلوب. لم يُنفّذ.');
    }
  }finally{await context.close();}
});

test('reset baseline saved reader keeps exact source and revision offline',async({page,context,browser})=>{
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
  await cdp.send('Network.enable');await cdp.send('Network.setCacheDisabled',{cacheDisabled:true});
  await page.close();await context.setOffline(true);
  expect((await fresh.goto(route+'#'+id))?.fromServiceWorker()).toBe(true);
  const lab=fresh.getByRole('region',{name:title,exact:true});
  await expect(lab.getByRole('heading')).toBeFocused();
  const recovered=(await lab.locator('pre code').textContent())!;
  expect(recovered).toBe(source);
  await expect(fresh.locator('.learning-activities')).toHaveAttribute('data-offline-content-version',String(getTopicLearningContent(slug)!.contentVersion));
  await checkFixture(browser,recovered);
});

test('reset baseline source remains runnable in both extracted offline archives',async({page,browser},testInfo)=>{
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
      const folder=root+'/course/topics/'+slug+'/';
      await reader.goto(pathToFileURL(folder+'lesson.html').href);
      const entry=reader.locator('#archive-example-link-'+id);
      await entry.press('Enter');
      const lab=reader.getByRole('region',{name:title,exact:true});
      await expect(lab.getByRole('heading')).toBeFocused();
      const recovered=(await lab.locator('pre code').textContent())!;
      expect(recovered).toBe(source);
      await checkFixture(browser,recovered);
      expect(readFileSync(folder+'learning-summary.md','utf8')).toContain('مرجع إلغاء التحرير بعد تحميل لقطة مؤكدة');
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس هذا الملف'}).press('Enter');
      await expect(entry).toBeFocused();
      expect(await reader.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }
    expect(network).toEqual([]);
  }finally{await context.close();}
});
