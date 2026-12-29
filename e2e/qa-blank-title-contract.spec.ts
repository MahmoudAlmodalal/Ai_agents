import {expect,test,type Browser,type Page} from '@playwright/test';
import {spawnSync} from 'node:child_process';
import {existsSync,readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {getTopicLearningContent} from '../src/lib/learningContent';

const slug='integrated-project-qa', id='qa-blank-title-contract-proof';
const route='/learn/'+slug+'#'+id;
const title='مختبر QA: اكتشفنا عيب العنوان الفارغ. هل نجح المتطلب؟';
const hint='اكتب عنوانًا فيه نص.',error='العنوان لا يكون مسافات فقط.';
async function exercise(browser:Browser,source:string,expectBlank=true,expectValid=true,expectStale=false){
  const context=await browser.newContext({offline:true,viewport:{width:320,height:800}});
  try{
    const page=await context.newPage(),requests:string[]=[];
    page.on('request',r=>requests.push(r.url()));
    await page.setContent(source);
    const before=page.getByRole('region',{name:'قبل الإصلاح'}),after=page.getByRole('region',{name:'بعد الإصلاح'});
    const old=before.getByRole('textbox',{name:'عنوان الواجب'}),fixed=after.getByRole('textbox',{name:'عنوان الواجب'});
    const oldRows=before.getByRole('listitem'),newRows=after.getByRole('listitem');
    await page.keyboard.press('Tab');
    await expect(old).toBeFocused();
    await expect(old).toHaveAccessibleDescription(hint);
    await old.press('Enter');
    await expect(oldRows).toHaveCount(0);
    expect(await old.evaluate((node:HTMLInputElement)=>node.validity.valueMissing)).toBe(true);
    await old.fill('   ');
    expect(await old.evaluate((node:HTMLInputElement)=>node.validity.valid)).toBe(true);
    await old.press('Enter');
    await expect(oldRows).toHaveText(['""']);
    await page.keyboard.press('Tab');
    await expect(before.getByRole('button')).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(fixed).toBeFocused();
    await fixed.press('Enter');
    await expect(newRows).toHaveCount(0);
    expect(await fixed.evaluate((node:HTMLInputElement)=>node.validity.valueMissing)).toBe(true);
    await fixed.fill('   ');
    expect(await fixed.evaluate((node:HTMLInputElement)=>node.validity.valid)).toBe(true);
    await fixed.press('Enter');
    await expect(newRows).toHaveCount(expectBlank?0:1);
    if(expectBlank){
      await expect(after.getByRole('alert')).toHaveText(error);
      await expect(fixed).toBeFocused();
      await expect(fixed).toHaveAttribute('aria-invalid','true');
      await expect(fixed).toHaveAccessibleDescription(hint+' '+error);
      // ARIA describes the JS rejection, not the native required constraint.
      expect(await fixed.evaluate((node:HTMLInputElement)=>node.validity.valid)).toBe(true);
      await fixed.fill('  ');
      await expect(after.getByRole('alert')).toHaveText(error);
      await expect(fixed).toHaveAccessibleDescription(hint+' '+error);
      await fixed.fill('');
      expect(await fixed.evaluate((node:HTMLInputElement)=>node.validity.valueMissing)).toBe(true);
      if(expectStale){
        await expect(after.getByRole('alert')).toHaveText(error);
        await expect(fixed).toHaveAttribute('aria-invalid','true');
        await expect(fixed).toHaveAccessibleDescription(hint+' '+error);
      }else{
        await expect(after.getByRole('alert')).toBeHidden();
        await expect(fixed).not.toHaveAttribute('aria-invalid','true');
        await expect(fixed).toHaveAccessibleDescription(hint);
      }
      await fixed.press('Enter');
      await expect(newRows).toHaveCount(0);
      expect(await fixed.evaluate((node:HTMLInputElement)=>node.validity.valueMissing)).toBe(true);
      await fixed.fill('   ');
      await fixed.press('Enter');
      await expect(newRows).toHaveCount(0);
      await expect(after.getByRole('alert')).toHaveText(error);
      await expect(fixed).toHaveAccessibleDescription(hint+' '+error);
    }else{
      await expect(newRows).toHaveText(['""']);
      await expect(fixed).toHaveAccessibleDescription(hint);
    }
    await fixed.fill('  تمرين الشبكات  ');
    await expect(fixed).not.toHaveAttribute('aria-invalid','true');
    await expect(fixed).toHaveAccessibleDescription(hint);
    await expect(after.getByRole('alert')).toBeHidden();
    await fixed.press('Enter');
    await expect(newRows).toHaveCount((expectBlank?0:1)+(expectValid?1:0));
    if(expectValid)await expect(newRows.last()).toHaveText('"تمرين الشبكات"');
    // The same valid control in the old version proves it was not blocked entirely.
    await old.fill('  تمرين الشبكات  ');
    await old.press('Enter');
    await expect(oldRows).toHaveText(['""','"تمرين الشبكات"']);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    expect(requests).toEqual([]);
  }finally{await context.close();}
}
async function readLesson(page:Page){
  const lab=page.getByRole('region',{name:title,exact:true});
  const summary=lab.locator(':scope > details > summary');
  expect((await summary.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await summary.press('Enter');
  await expect(lab).toContainText('نجحت في إعادة إنتاج العيب، لكن معيار القبول فشل (Failed)');
  await expect(lab).toContainText('منع جميع الإضافات ليس إصلاحًا');
  await expect(lab).toContainText('لا يعني زوال وصف الخطأ القديم أن الحقل الفارغ صالح');
  await expect(lab).toContainText('يصف الخطأ ولا يغيّر صلاحية المتصفح');
  await expect(lab).toContainText('لا API أو قاعدة بيانات أو تحقق خادمي أو قارئ شاشة فعلي');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
  return {lab,code:(await lab.locator('pre code').textContent())!};
}
for(const javaScriptEnabled of [true,false]){
  test('exact blank title contract example, original vs repaired local fixture, scripts '+javaScriptEnabled,async({browser,baseURL})=>{
    const context=await browser.newContext({baseURL,javaScriptEnabled,viewport:{width:320,height:800}});
    try{
      const page=await context.newPage();
      await page.goto('/learn/examples#example-browser-practice');
      await page.locator('a[data-browser-practice="'+slug+'#'+id+'"]').press('Enter');
      await expect(page).toHaveURL(route);
      await expect(page.locator('#'+id)).toBeFocused();
      const {lab,code}=await readLesson(page);
      await exercise(browser,code);
      if(javaScriptEnabled){
        await context.grantPermissions(['clipboard-read','clipboard-write']);
        await lab.getByRole('button',{name:'نسخ مختبر عقد العنوان'}).press('Enter');
        await expect.poll(()=>page.evaluate(()=>navigator.clipboard.readText())).toBe(code);
      }
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس الدرس'}).press('Enter');
      await expect(page.locator('#reader-example-index-link-'+id)).toBeFocused();
    }finally{await context.close();}
  });
}
test('blank rejection, positive control and error transitions distinguish three changed predicates',async({page,browser})=>{
  await page.setViewportSize({width:320,height:800});
  await page.goto(route);
  const {code}=await readLesson(page);
  for(const [predicate,blank,valid] of [
    ['form.dataset.policy === "trim" && false',false,true],
    ['form.dataset.policy === "trim"',true,false],
  ] as const){
    const mutant=code.replace('form.dataset.policy === "trim" && !title',predicate);
    expect(mutant).not.toBe(code);
    await exercise(browser,mutant,blank,valid);
  }
  const stale=code.replace('if (field.value === "" || field.value.trim()) clearError();','if (field.value.trim()) clearError();');
  expect(stale).not.toBe(code);
  await exercise(browser,stale,true,true,true);
});
test('genuine offline saved QA keeps the new contract and exact source',async({page,context,browser})=>{
  await page.setViewportSize({width:320,height:800});
  await page.goto(route);
  const {code}=await readLesson(page);
  await expect.poll(()=>page.evaluate(()=>Boolean(navigator.serviceWorker?.controller)),{timeout:20000}).toBe(true);
  await page.getByRole('button',{name:'حفظ للمطالعة بدون إنترنت',exact:true}).press('Enter');
  const saved=page.getByRole('button',{name:'إزالة النسخة المحفوظة بدون إنترنت',exact:true});
  const alert=page.locator('[aria-label="أدوات قراءة الموضوع"]').getByRole('alert');
  await expect(saved.or(alert)).toBeVisible({timeout:90000});
  if(await alert.isVisible())throw Error(await alert.innerText());
  const fresh=await context.newPage();
  await fresh.setViewportSize({width:320,height:800});
  const cdp=await context.newCDPSession(fresh);
  await cdp.send('Network.enable');await cdp.send('Network.setCacheDisabled',{cacheDisabled:true});
  await page.close();await context.setOffline(true);
  expect((await fresh.goto(route))?.fromServiceWorker()).toBe(true);
  const offline=await readLesson(fresh);
  expect(offline.code).toBe(code);
  await exercise(browser,offline.code);
  await expect(fresh.locator('.learning-activities')).toHaveAttribute('data-offline-content-version',String(getTopicLearningContent(slug)!.contentVersion));
});
test('both extracted archives retain copy-only contract evidence and blank learner rubric',async({page,browser},testInfo)=>{
  await page.setViewportSize({width:320,height:800});
  await page.goto(route);
  const {code}=await readLesson(page);
  await page.goto('/dashboard');
  await expect(page.getByTestId('archive-readiness')).toContainText('الحزمتان جاهزتان للتجهيز',{timeout:30000});
  const context=await browser.newContext({offline:true,javaScriptEnabled:false,viewport:{width:320,height:800}});
  try{
    const reader=await context.newPage(),network:string[]=[];
    reader.on('request',r=>{if(/^https?:/.test(r.url()))network.push(r.url());});
    for(const [label,kind] of [['تنزيل مواد المسار فقط','materials'],['تنزيل الحزمة مع سجلاتي','personal']] as const){
      const [file]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:label,exact:true}).press('Enter')]);
      const root=testInfo.outputPath(kind),folder=root+'/course/topics/'+slug+'/';
      const unzip=spawnSync('python3',['-m','zipfile','-e',await file.path(),root],{encoding:'utf8'});
      expect(unzip.status,unzip.stderr).toBe(0);
      await reader.goto(pathToFileURL(folder+'lesson.html').href);
      const entry=reader.locator('#archive-example-link-'+id);
      await expect(entry.locator('..').locator('[data-example-code-filename]')).toHaveText('qa_blank_title_contract.html');
      await entry.press('Enter');
      const replay=await readLesson(reader);
      expect(replay.code).toBe(code);
      await exercise(browser,replay.code);
      expect(existsSync(folder+'labs/qa_blank_title_contract.html')).toBe(false);
      expect(readFileSync(folder+'learning-summary.md','utf8')).toContain('إعادة إنتاج العيب ليست نجاح المتطلب');
      expect(readFileSync(folder+'rubric-evidence-'+slug+'.md','utf8')).toContain('لم يُفحص بعد');
      await replay.lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس هذا الملف'}).press('Enter');
      await expect(entry).toBeFocused();
    }
    expect(network).toEqual([]);
  }finally{await context.close();}
});
