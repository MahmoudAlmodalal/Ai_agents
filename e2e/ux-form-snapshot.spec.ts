import { expect,test,type Browser } from '@playwright/test';
import { spawnSync } from 'node:child_process';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { getTopicLearningContent } from '../src/lib/learningContent';

const slug='ux-blueprint',anchor='ux-form-snapshot-proof';
const title='الحقل ظاهر، بس هل قيمته موجودة في بيانات النموذج؟';

async function runFixture(browser:Browser,source:string){
  const context=await browser.newContext({offline:true,viewport:{width:320,height:800}});
  try{
    const page=await context.newPage();
    const requests:string[]=[];
    page.on('request',r=>{if(/^https?:/.test(r.url()))requests.push(r.url());});
    await page.setContent(source);
    const field=page.getByLabel('Title',{exact:true});
    const record=page.getByLabel('Record ID (read only)',{exact:true});
    const owner=page.getByLabel('Owner ID (disabled)',{exact:true});
    const compare=page.getByRole('button',{name:'Compare snapshots'});
    await expect(page.locator('#measurement-help')).toBeHidden();
    for(const name of ['Before lock','While locked','Allowed preview']){
      await expect(page.getByLabel(name,{exact:true})).toHaveText('Not measured');
    }
    await expect(field).toHaveValue('Draft');
    await expect(record).toHaveValue('R-1');
    await expect(record).toHaveAttribute('readonly','');
    await expect(owner).toHaveValue('O-1');
    await expect(owner).toBeDisabled();
    await field.focus();
    await page.keyboard.press('Tab');
    await expect(record).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(compare).toBeFocused();
    // Read-only remains in the original snapshot, disabled does not.
    await page.keyboard.press('Enter');
    const before=page.getByLabel('Before lock',{exact:true});
    const whileLocked=page.getByLabel('While locked',{exact:true});
    const allowed=page.getByLabel('Allowed preview',{exact:true});
    await expect(before).toHaveText('{"title":"Draft","recordId":"R-1"}');
    await expect(whileLocked).toHaveText('{}');
    await expect(allowed).toHaveText('{"title":"Draft"}');
    await expect(page.locator('#status')).toHaveText('Previewed, not submitted.');
    await expect(field).toBeEnabled();
    await expect(owner).toBeDisabled();
    await field.fill('Edited');
    await expect(allowed).toHaveText('Not measured');
    await expect(before).toHaveText('Not measured');
    await expect(whileLocked).toHaveText('Not measured');
    await expect(page.locator('#status')).toHaveText('Title changed. Compare again. No submission.');
    await compare.press('Enter');
    await expect(before).toHaveText('{"title":"Edited","recordId":"R-1"}');
    await expect(whileLocked).toHaveText('{}');
    await expect(allowed).toHaveText('{"title":"Edited"}');
    await expect(field).toHaveValue('Edited');
    await expect(record).toHaveValue('R-1');
    await expect(owner).toHaveValue('O-1');
    await field.fill('');
    await expect(allowed).toHaveText('Not measured');
    await expect(before).toHaveText('Not measured');
    await expect(whileLocked).toHaveText('Not measured');
    await compare.press('Enter');
    await expect(before).toHaveText('{"title":"","recordId":"R-1"}');
    await expect(whileLocked).toBeEmpty();
    await expect(allowed).toBeEmpty();
    await expect(page.locator('#status')).toHaveText('Title required. No submission.');
    await expect(field).toBeEnabled();
    await field.fill('Recovered');
    await expect(allowed).toHaveText('Not measured');
    await expect(page.locator('#status')).toHaveText('Title changed. Compare again. No submission.');
    await compare.press('Enter');
    await expect(before).toHaveText('{"title":"Recovered","recordId":"R-1"}');
    await expect(whileLocked).toHaveText('{}');
    await expect(allowed).toHaveText('{"title":"Recovered"}');
    await expect(page.locator('#status')).toHaveText('Previewed, not submitted.');

    const restore=page.getByRole('button',{name:'Restore form defaults',exact:true});
    const changeDefault=page.getByRole('button',{name:'Change synthetic default',exact:true});
    const baseline=page.getByLabel('Default title',{exact:true});
    for(const control of [restore,changeDefault]){
      await expect(control).toBeEnabled();
      expect((await control.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    }
    await expect(baseline).toHaveText('Draft');
    const inputEvents=await field.evaluate(el=>{
      const trace:string[]=[];
      el.addEventListener('input',()=>trace.push('input'));
      el.addEventListener('change',()=>trace.push('change'));
      (window as Window & {trainingResetEvents?:string[]}).trainingResetEvents=trace;
      return trace.length;
    });
    expect(inputEvents).toBe(0);
    await restore.press('Enter');
    await expect(field).toHaveValue('Draft');
    await expect(record).toHaveAttribute('readonly','');
    await expect(owner).toBeDisabled();
    for(const output of [before,whileLocked,allowed])await expect(output).toHaveText('Not measured');
    await expect(page.locator('#status')).toHaveText('Reset requested. Compare again. No submission.');
    // No input/change event was emitted just for the restored title.
    expect(await page.evaluate(()=>(window as Window & {trainingResetEvents?:string[]}).trainingResetEvents)).toEqual([]);
    await compare.press('Enter');
    await expect(allowed).toHaveText('{"title":"Draft"}');
    await field.fill('Local draft');
    await compare.press('Enter');
    await expect(allowed).toHaveText('{"title":"Local draft"}');
    await changeDefault.press('Enter');
    await expect(baseline).toHaveText('Baseline B');
    await expect(field).toHaveValue('Local draft');
    for(const output of [before,whileLocked,allowed])await expect(output).toHaveText('Not measured');
    await compare.press('Enter');
    await expect(allowed).toHaveText('{"title":"Local draft"}');
    await restore.press('Enter');
    await expect(field).toHaveValue('Baseline B');
    await expect(record).toHaveValue('R-1');
    await expect(owner).toBeDisabled();
    for(const output of [before,whileLocked,allowed])await expect(output).toHaveText('Not measured');
    await compare.press('Enter');
    await expect(before).toHaveText('{"title":"Baseline B","recordId":"R-1"}');
    await expect(whileLocked).toHaveText('{}');
    await expect(allowed).toHaveText('{"title":"Baseline B"}');

    const keep=page.getByRole('checkbox',{name:'Keep view',exact:true});
    const note=page.getByLabel('Note (locked)',{exact:true});
    const view=page.getByLabel('View (outside form)',{exact:true});
    const compareGroup=page.getByRole('button',{name:'Compare locked group',exact:true});
    const entries=page.getByLabel('Locked group entries',{exact:true});
    await expect(entries).toHaveText('Not measured');
    await expect(keep).toBeEnabled();
    await expect(keep).toBeChecked();
    await expect(note).toBeDisabled();
    await expect(note).toHaveValue('Draft');
    await expect(view).toBeEnabled();
    await expect(view).toHaveAttribute('form','exceptions');
    expect(await view.evaluate((el:HTMLInputElement)=>el.form?.id)).toBe('exceptions');
    expect((await keep.locator('..').boundingBox())!.height).toBeGreaterThanOrEqual(44);
    expect((await compareGroup.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await keep.focus();
    await page.keyboard.press('Tab');
    await expect(view).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(compareGroup).toBeFocused();
    await page.keyboard.press('Enter');
    expect(JSON.parse((await entries.textContent())!)).toEqual([['keep','yes'],['view','compact']]);
    await keep.press('Space');
    await expect(keep).not.toBeChecked();
    await expect(entries).toHaveText('Not measured');
    await view.fill('wide');
    await compareGroup.press('Enter');
    expect(JSON.parse((await entries.textContent())!)).toEqual([['view','wide']]);
    await expect(note).toHaveValue('Draft');
    await expect(page.locator('#exceptions-status')).toHaveText('Measured, not submitted.');
    expect(requests).toEqual([]);
    const stale=source.replace('byId("title").addEventListener("input", invalidateSnapshot);','');
    expect(stale).not.toBe(source);
    const stalePage=await context.newPage();
    await stalePage.setContent(stale);
    await stalePage.getByRole('button',{name:'Compare snapshots'}).press('Enter');
    await stalePage.getByLabel('Title',{exact:true}).fill('Edited');
    await expect(stalePage.getByLabel('Allowed preview',{exact:true})).toHaveText('{"title":"Draft"}');
    await expect(stalePage.locator('#status')).toHaveText('Previewed, not submitted.');
    await stalePage.close();
    const noResetListener=source.replace(/  form\.addEventListener\("reset", \(\) => \{[\s\S]*?\n  \}\);/,'');
    expect(noResetListener).not.toBe(source);
    const staleReset=await context.newPage();
    await staleReset.setContent(noResetListener);
    await staleReset.getByLabel('Title',{exact:true}).fill('Edited');
    await staleReset.getByRole('button',{name:'Compare snapshots'}).press('Enter');
    await staleReset.getByRole('button',{name:'Restore form defaults'}).press('Enter');
    await expect(staleReset.getByLabel('Title',{exact:true})).toHaveValue('Draft');
    await expect(staleReset.getByLabel('Allowed preview',{exact:true})).toHaveText('{"title":"Edited"}');
    await staleReset.close();
    const wrongDefault=source.replace('byId("title").defaultValue = "Baseline B";','byId("title").value = "Baseline B";');
    expect(wrongDefault).not.toBe(source);
    const overwritten=await context.newPage();
    await overwritten.setContent(wrongDefault);
    await overwritten.getByLabel('Title',{exact:true}).fill('Local draft');
    await overwritten.getByRole('button',{name:'Change synthetic default'}).press('Enter');
    await expect(overwritten.getByLabel('Title',{exact:true})).toHaveValue('Baseline B');
    await expect(overwritten.getByLabel('Default title',{exact:true})).toHaveText('Draft');
    await overwritten.close();
    for(const [before,after,wrong] of [
      ['<legend><label><input type="checkbox" name="keep" value="yes" checked> Keep view</label></legend>','<legend>Locked group</legend><label><input type="checkbox" name="keep" value="yes" checked> Keep view</label>',[['view','compact']]],
      ['name="view" form="exceptions"','name="view"',[['keep','yes']]],
    ] as const){
      const changed=source.replace(before,after);
      expect(changed).not.toBe(source);
      const mutant=await context.newPage();
      await mutant.setContent(changed);
      await mutant.getByRole('button',{name:'Compare locked group',exact:true}).press('Enter');
      const observed=JSON.parse((await mutant.getByLabel('Locked group entries',{exact:true}).textContent())!);
      expect(observed).toEqual(wrong);
      expect(observed).not.toEqual([['keep','yes'],['view','compact']]);
      await mutant.close();
    }
  }finally{await context.close();}
}

for(const javaScriptEnabled of [true,false]){
  test(`native field snapshot differs from allowed preview (scripts ${javaScriptEnabled})`,async({browser,baseURL},testInfo)=>{
    const context=await browser.newContext({baseURL,javaScriptEnabled,viewport:{width:320,height:800}});
    try{
      const page=await context.newPage();
      await page.goto('/learn/'+slug+'#reader-example-index');
      const index=page.locator('#reader-example-index');
      if(await index.locator('..').getAttribute('open')===null)await index.press('Enter');
      await page.getByRole('link',{name:title,exact:true}).press('Enter');
      const lab=page.getByRole('region',{name:title,exact:true});
      await expect(lab.getByRole('heading')).toBeFocused();
      const source=(await lab.locator('pre code').textContent())!;
      expect(source).toContain('new FormData(form)');
      expect(source).toContain('const allowed = { title: before.title }');
      expect(source).not.toContain('fetch(');
      await runFixture(browser,source);
      await lab.locator('summary').press('Enter');
      expect(JSON.parse((await lab.getByLabel('بيانات النموذج قبل القفل').textContent())!)).toEqual({title:"Draft",recordId:"R-1"});
      await expect(lab.getByLabel('بيانات النموذج أثناء القفل')).toHaveText('{}');
      await expect(lab.getByLabel('بيانات المجموعة بعد التعديل')).toHaveText('[["view","wide"]]');
      const expected=lab.getByLabel('معاينة الحقل المسموح');
      await expect(expected).toHaveText('{"title":"Draft"}');
      expect(await expected.evaluate(el=>[getComputedStyle(el).direction,el.scrollWidth<=el.clientWidth])).toEqual(['ltr',true]);
      await lab.locator('details').screenshot({path:testInfo.outputPath('form-snapshot-320.png')});
      await expect(lab).toContainText('لا تستخدم readonly أو disabled كحماية صلاحيات');
      await expect(lab).toContainText('حدث input يزيل مخرجات اللقطة الثلاث');
      await expect(lab).toContainText('إعادة الافتراضي ليست مسحًا أو حفظًا');
      await expect(lab).toContainText('القيمة الافتراضية منفصلة عن المسودة');
      await expect(lab).toContainText('حتى تقارن مجددًا');
      expect(JSON.parse((await lab.getByLabel('بيانات المجموعة مع الاختيار').textContent())!)).toEqual([['keep','yes'],['view','compact']]);
      expect(JSON.parse((await lab.getByLabel('بيانات المجموعة بعد التعديل').textContent())!)).toEqual([['view','wide']]);
      await expect(lab).toContainText('عنصر checkbox داخل');

      if(javaScriptEnabled){
        await context.grantPermissions(['clipboard-read','clipboard-write']);
        await lab.getByRole('button',{name:'نسخ مثال لقطة الحقول'}).press('Enter');
        await expect.poll(()=>page.evaluate(()=>navigator.clipboard.readText())).toBe(source);
      }
      await lab.getByRole('link',{name:'راجع عقد الحقول المسموحة في الموضوع 40'}).press('Enter');
      await expect(page.locator('#api-request-contract-proof')).toBeFocused();
      await page.goBack();
      await expect(page).toHaveURL('/learn/'+slug+'#'+anchor);
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس الدرس',exact:true}).press('Enter');
      await expect(page.locator('#reader-example-index-link-'+anchor)).toBeFocused();
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
      await page.evaluate(()=>document.documentElement.style.fontSize='32px');
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }finally{await context.close();}
  });
}

test('both extracted archives preserve the native field snapshot example',async({page,browser},testInfo)=>{
  await page.goto('/dashboard');
  await expect(page.getByTestId('archive-readiness')).toContainText('الحزمتان جاهزتان للتجهيز',{timeout:30000});
  const context=await browser.newContext({offline:true,javaScriptEnabled:false,viewport:{width:320,height:800}});
  try{
    const reader=await context.newPage();
    const requests:string[]=[];
    reader.on('request',r=>{if(/^https?:/.test(r.url()))requests.push(r.url());});
    for(const [label,kind] of [['تنزيل مواد المسار فقط','materials'],['تنزيل الحزمة مع سجلاتي','personal']] as const){
      const [file]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:label,exact:true}).press('Enter')]);
      const root=testInfo.outputPath(kind);
      const extract=spawnSync('python3',['-m','zipfile','-e',await file.path(),root],{encoding:'utf8'});
      expect(extract.status,extract.stderr).toBe(0);
      const folder=root+'/course/topics/'+slug+'/';
      const manifest=JSON.parse(readFileSync(root+'/resources/availability-manifest.json','utf8'));
      expect(manifest.trainingFileIndex.entries).toBe(77);
      await reader.goto(pathToFileURL(folder+'lesson.html').href);
      const entry=reader.locator('#archive-example-link-'+anchor);
      await entry.press('Enter');
      const lab=reader.getByRole('region',{name:title,exact:true});
      await expect(lab.getByRole('heading')).toBeFocused();
      await runFixture(browser,(await lab.locator('pre code').textContent())!);
      await lab.locator(':scope > details > summary').press('Enter');
      await expect(lab.getByLabel('بيانات النموذج أثناء القفل')).toHaveText('{}');
      await expect(lab.getByLabel('بيانات المجموعة بعد التعديل')).toHaveText('[["view","wide"]]');
      expect(readFileSync(folder+'learning-summary.md','utf8')).toContain('التقط الحقول المسموحة حسب العقد قبل تجميد المجموعة');
      expect(readFileSync(folder+'learning-summary.md','utf8')).toContain('حدث reset قبل الاستعادة');
      await expect(lab).toContainText('إعادة الافتراضي ليست مسحًا أو حفظًا');
      expect(readFileSync(folder+'rubric-evidence-'+slug+'.md','utf8')).toContain('لم يُفحص بعد');
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس هذا الملف',exact:true}).press('Enter');
      await expect(entry).toBeFocused();
      expect(requests).toEqual([]);
      expect(await reader.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }
  }finally{await context.close();}
});

test('copied form snapshot honestly disables both measurement actions without JavaScript',async({page,browser},testInfo)=>{
  await page.goto('/learn/'+slug+'#'+anchor);
  const source=(await page.getByRole('region',{name:title,exact:true}).locator('pre code').textContent())!;
  const context=await browser.newContext({offline:true,javaScriptEnabled:false,viewport:{width:320,height:800}});
  try{
    const reader=await context.newPage();
    mkdirSync(testInfo.outputDir,{recursive:true});
    const filename=testInfo.outputPath('form_snapshot.html');
    writeFileSync(filename,source,'utf8');
    await reader.goto(pathToFileURL(filename).href);
    await expect(reader.getByRole('button',{name:'Compare snapshots'})).toBeDisabled();
    await expect(reader.getByRole('button',{name:'Restore form defaults'})).toBeDisabled();
    await expect(reader.getByRole('button',{name:'Change synthetic default'})).toBeDisabled();
    await expect(reader.getByRole('button',{name:'Compare locked group'})).toBeDisabled();
    await expect(reader.getByLabel('Locked group entries')).toHaveText('Not measured');
    for(const name of ['Before lock','While locked','Allowed preview']){
      await expect(reader.getByLabel(name,{exact:true})).toHaveText('Not measured');
    }
    await expect(reader.getByText('JavaScript needed to measure snapshots. No submission.')).toBeVisible();
    await expect(reader.getByRole('checkbox',{name:'Keep view'})).toBeEnabled();
    await reader.getByLabel('Title',{exact:true}).press('Enter');
    await expect(reader).toHaveURL(pathToFileURL(filename).href);
    await reader.getByLabel('View (outside form)',{exact:true}).press('Enter');
    await expect(reader).toHaveURL(pathToFileURL(filename).href);

  }finally{await context.close();}
});

test('the genuine saved UX lesson retains both form snapshots and runnable source',async({page,context,browser})=>{
  await page.setViewportSize({width:320,height:800});
  await page.goto('/learn/'+slug+'#'+anchor);
  const source=(await page.getByRole('region',{name:title,exact:true}).locator('pre code').textContent())!;
  await expect.poll(()=>page.evaluate(()=>Boolean(navigator.serviceWorker?.controller)),{timeout:20000}).toBe(true);
  await page.getByRole('button',{name:'حفظ للمطالعة بدون إنترنت',exact:true}).click();
  const saved=page.getByRole('button',{name:'إزالة النسخة المحفوظة بدون إنترنت',exact:true});
  const error=page.locator('[aria-label="أدوات قراءة الموضوع"]').getByRole('alert');
  await expect(saved.or(error)).toBeVisible({timeout:90000});
  if(await error.isVisible())throw Error(await error.innerText());
  const fresh=await context.newPage();
  await fresh.setViewportSize({width:320,height:800});
  const cdp=await context.newCDPSession(fresh);
  await cdp.send('Network.enable');
  await cdp.send('Network.setCacheDisabled',{cacheDisabled:true});
  await page.close();
  await context.setOffline(true);
  expect((await fresh.goto('/learn/'+slug+'#'+anchor))?.fromServiceWorker()).toBe(true);
  const lab=fresh.getByRole('region',{name:title,exact:true});
  await expect(lab.getByRole('heading')).toBeFocused();
  expect(await lab.locator('pre code').textContent()).toBe(source);
  await runFixture(browser,source);
  await lab.locator('summary').press('Enter');
  await expect(lab.getByLabel('بيانات المجموعة بعد التعديل')).toHaveText('[["view","wide"]]');
  await expect(lab).toContainText('إعادة الافتراضي ليست مسحًا أو حفظًا');
  await expect(fresh.locator('.learning-activities')).toHaveAttribute('data-offline-content-version',String(getTopicLearningContent(slug)!.contentVersion));
  expect(await fresh.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
});
