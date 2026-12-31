import { expect, test, type Browser } from '@playwright/test';
import { spawnSync } from 'node:child_process';
import {mkdirSync,writeFileSync} from 'node:fs';
import { pathToFileURL } from 'node:url';
import {getTopicLearningContent} from '../src/lib/learningContent';

const route = '/learn/ux-blueprint';
const id = 'ux-form-submitter-proof';
const title = 'مختبر النموذج: حفظ مسودة ولا إرسال طلب؟ أي زر وصل مع البيانات؟';

async function exercise(browser: Browser, source: string) {
  const context = await browser.newContext({ offline: true, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    const requests: string[] = [];
    page.on('request', request => requests.push(request.url()));
    await page.setContent(source);
    const form = page.getByRole('form', { name: 'Draft actions' });
    const preview = form.getByLabel('Action preview');
    const input = form.getByRole('textbox', {name:'Title'});
    const expected=(selectedIntent:string|null,decision:string,title='Camera')=>
      JSON.stringify({title,plainIntent:null,selectedIntent,decision});
    await expect(preview).toHaveText('Not run');
    const events=form.getByLabel('Preview events');
    await expect(events).toHaveText('0');
    await form.getByRole('button',{name:'Save draft',exact:true}).click();
    await expect(preview).toHaveText(expected('draft','draft'));
    await form.getByRole('button',{name:'Submit request',exact:true}).press('Enter');
    await expect(preview).toHaveText(expected('submit','submit'));
    await input.press('Enter');
    await expect(preview).toHaveText(expected('draft','draft'));
    await form.getByRole('button',{name:'Simulate no submitter',exact:true}).press('Space');
    await expect(preview).toHaveText(expected(null,'needs-choice'));
    await expect(events).toHaveText('4');
    await input.fill('');
    await form.getByRole('button',{name:'Submit request',exact:true}).click();
    expect(await input.evaluate((el:HTMLInputElement)=>el.validity.valueMissing)).toBe(true);
    await expect(input).toBeFocused();
    await expect(preview).toHaveText(expected(null,'needs-choice'));
    await expect(events).toHaveText('4');
    await form.getByRole('button',{name:'Simulate no submitter',exact:true}).press('Enter');
    await expect(events).toHaveText('4');
    await expect(preview).toHaveText(expected(null,'needs-choice'));
    await form.getByRole('button',{name:'Save draft',exact:true}).press('Enter');
    await expect(events).toHaveText('5');
    await expect(preview).toHaveText(expected('draft','draft',''));
    await input.press('Enter');
    await expect(events).toHaveText('6');
    await expect(preview).toHaveText(expected('draft','draft',''));
    await form.getByRole('button',{name:'Simulate draft submitter',exact:true}).press('Space');
    await expect(events).toHaveText('7');
    await expect(preview).toHaveText(expected('draft','draft',''));
    expect(await input.evaluate((el:HTMLInputElement)=>el.validity.valueMissing)).toBe(true);
    await form.getByRole('button',{name:'Submit request',exact:true}).press('Enter');
    await expect(preview).toHaveText(expected('draft','draft',''));
    await expect(events).toHaveText('7');
    await input.fill('Tripod');
    await form.getByRole('button',{name:'Submit request',exact:true}).click();
    await expect(preview).toHaveText(expected('submit','submit','Tripod'));
    await expect(events).toHaveText('8');
    const mode=form.getByRole('combobox',{name:'Hidden intent fixture'});
    const candidates=form.getByLabel('Intent candidates');
    await mode.selectOption('draft');
    await expect(preview).toHaveText('Not run for edited fixture');
    await expect(events).toHaveText('8');
    await form.getByRole('button',{name:'Submit request',exact:true}).press('Enter');
    await expect(preview).toHaveText(JSON.stringify({title:'Tripod',plainIntent:'draft',selectedIntent:null,decision:'needs-choice'}));
    await expect(candidates).toHaveText('["draft","submit"]');
    await expect(events).toHaveText('9');
    await mode.selectOption('submit');
    await form.getByRole('button',{name:'Submit request',exact:true}).press('Enter');
    await expect(preview).toHaveText(JSON.stringify({title:'Tripod',plainIntent:'submit',selectedIntent:null,decision:'needs-choice'}));
    await expect(candidates).toHaveText('["submit","submit"]');
    await expect(events).toHaveText('10');
    await mode.selectOption('draft');
    await form.getByRole('button',{name:'Simulate no submitter',exact:true}).press('Enter');
    await expect(preview).toHaveText(JSON.stringify({title:'Tripod',plainIntent:'draft',selectedIntent:null,decision:'needs-choice'}));
    await expect(candidates).toHaveText('["draft"]');
    await expect(events).toHaveText('11');
    await mode.selectOption('');
    await form.getByRole('button',{name:'Submit request',exact:true}).press('Enter');
    await expect(preview).toHaveText(expected('submit','submit','Tripod'));
    await expect(candidates).toHaveText('["submit"]');
    await expect(events).toHaveText('12');
    expect(requests).toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
}

for (const javaScriptEnabled of [true, false]) {
  test('native selected submitter and missing intent at 320px, scripts ' + javaScriptEnabled, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto(route + '#' + id);
      const example = page.getByRole('region', { name: title, exact: true });
      await expect(example.getByRole('heading')).toBeFocused();
      const source = (await example.locator('pre code').textContent())!;
      await exercise(browser, source);
      const summary = example.locator('summary');
      expect((await summary.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await summary.press('Enter');
      await expect(example).toContainText('selectedIntent = draft');
      await expect(example).toContainText('selectedIntent = null وdecision = needs-choice');
      await expect(example).toContainText('زر المسودة وحده يحمل formnovalidate');
      await expect(example).toContainText('قراءة get وحدها تعيد draft');
      await expect(example).toContainText('لا يشغّل هذا المثال API أو حفظًا حقيقيًا أو صلاحيات');
      if (javaScriptEnabled) {
        await context.grantPermissions(['clipboard-read', 'clipboard-write']);
        await example.getByRole('button', { name: 'نسخ مختبر زر الإرسال المختار' }).press('Enter');
        await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe(source);
      }
      await example.getByRole('link', { name: 'ارجع لنفس المثال في فهرس الدرس' }).press('Enter');
      await expect(page.locator('#reader-example-index-link-' + id)).toBeFocused();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
    }
  });
}

test('both extracted ZIPs preserve the form submitter exercise with native navigation', async ({ page, browser }, testInfo) => {
  await page.goto('/dashboard');
  await expect(page.getByTestId('archive-readiness')).toContainText('الحزمتان جاهزتان للتجهيز', { timeout: 30000 });
  const context = await browser.newContext({ offline: true, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const reader = await context.newPage();
    for (const [label, kind] of [['تنزيل مواد المسار فقط','materials'],['تنزيل الحزمة مع سجلاتي','personal']] as const) {
      const [file] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: label, exact: true }).press('Enter')]);
      const root = testInfo.outputPath(kind);
      const unzip = spawnSync('python3', ['-m','zipfile','-e',await file.path(),root], {encoding:'utf8'});
      expect(unzip.status, unzip.stderr).toBe(0);
      await reader.goto(pathToFileURL(root + '/course/topics/ux-blueprint/lesson.html').href);
      const entry = reader.locator('#archive-example-link-' + id);
      await entry.press('Enter');
      const example = reader.getByRole('region', { name: title, exact: true });
      await expect(example.getByRole('heading')).toBeFocused();
      await exercise(browser, (await example.locator('pre code').textContent())!);
      await example.locator(':scope > details > summary').press('Enter');
      await expect(example).toContainText('selectedIntent = null وdecision = needs-choice');
      await expect(example).toContainText('زر المسودة وحده يحمل formnovalidate');
      await expect(example).toContainText('قراءة get وحدها تعيد draft');
      await example.getByRole('link', { name: 'ارجع لنفس المثال في فهرس هذا الملف', exact: true }).press('Enter');
      await expect(entry).toBeFocused();
      expect(await reader.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    }
  } finally {
    await context.close();
  }
});

test('removing the submitter argument actually loses the selected action',async({page,browser})=>{
  await page.goto(route+'#'+id);
  const source=(await page.getByRole('region',{name:title,exact:true}).locator('pre code').textContent())!;
  const wrong=source.replace('new FormData(form, event.submitter)','new FormData(form)');
  expect(wrong).not.toBe(source);
  const context=await browser.newContext({offline:true,viewport:{width:320,height:800}});
  try{
    const demo=await context.newPage();const requests:string[]=[];
    demo.on('request',r=>requests.push(r.url()));
    await demo.setContent(wrong);
    await demo.getByRole('button',{name:'Submit request',exact:true}).press('Enter');
    await expect(demo.getByLabel('Action preview')).toHaveText(JSON.stringify({
      title:'Camera',plainIntent:null,selectedIntent:null,decision:'needs-choice'
    }));
    expect(requests).toEqual([]);
  }finally{await context.close();}
});

test('saved UX lesson preserves submitter source and version with real network offline',async({page,context,browser})=>{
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
  await expect(lab.getByRole('heading')).toBeFocused();
  const recovered=(await lab.locator('pre code').textContent())!;
  expect(recovered).toBe(source);
  await expect(fresh.locator('[data-offline-content-version]')).toHaveAttribute('data-offline-content-version',String(getTopicLearningContent('ux-blueprint')!.contentVersion));
  await exercise(browser,recovered);
});

test('the submitter lab filename reaches exactly the code in both search directories',async({page})=>{
  await page.setViewportSize({width:320,height:800});
  for(const [url,label,selector] of [
    ['/learn/examples','بحث أمثلة وأقسام الشرح','a[data-example-result]'],
    ['/learn/training-files','بحث أسماء ملفات التدريب','a[data-training-code-result]'],
  ] as const){
    await page.goto(url);
    const search=page.getByRole('search',{name:label});
    const field=search.getByRole('searchbox');
    await field.fill('form_submitter_lab.html');
    const link=search.locator(selector);
    await expect(link).toHaveCount(1);
    await expect(link).toHaveAttribute('href',route+'#'+id);
    await expect(link).not.toHaveAttribute('download');
    await field.press('Enter');
    await expect(link).toBeFocused();
    await link.press('Enter');
    await expect(page).toHaveURL(route+'#'+id);
    await expect(page.locator('#'+id)).toBeFocused();
  }
});

test('the copied form stays unavailable without scripts and never implies an action',async({page,browser},testInfo)=>{
  await page.goto(route+'#'+id);
  const source=(await page.getByRole('region',{name:title,exact:true}).locator('pre code').textContent())!;
  const context=await browser.newContext({offline:true,javaScriptEnabled:false,viewport:{width:320,height:800}});
  try{
    const demo=await context.newPage();const requests:string[]=[];
    mkdirSync(testInfo.outputDir,{recursive:true});
    const filename=testInfo.outputPath('form_submitter_lab.html');
    writeFileSync(filename,source,'utf8');
    await demo.goto(pathToFileURL(filename).href);
    demo.on('request',r=>requests.push(r.url()));
    await expect(demo.getByText('JavaScript needed; preview not run.',{exact:true})).toBeVisible();
    await expect(demo.getByRole('textbox')).toBeDisabled();
    await expect(demo.getByRole('combobox')).toBeDisabled();
    for(const button of await demo.getByRole('button').all())await expect(button).toBeDisabled();
    await expect(demo.getByLabel('Action preview')).toHaveText('Not run');
    await expect(demo.getByLabel('Preview events')).toHaveText('0');
    await demo.keyboard.press('Tab');await demo.keyboard.press('Enter');
    expect(requests).toEqual([]);
    await expect(demo.getByLabel('Action preview')).toHaveText('Not run');
  }finally{await context.close();}
});

test('changing formnovalidate scope changes native validation, not the submitter contract',async({page,browser})=>{
  await page.goto(route+'#'+id);
  const source=(await page.getByRole('region',{name:title,exact:true}).locator('pre code').textContent())!;
  const context=await browser.newContext({offline:true,viewport:{width:320,height:800}});
  try{
    for(const [from,to,button,count] of [
      ['value="draft" formnovalidate','value="draft"','Save draft','0'],
      ['value="submit" disabled','value="submit" formnovalidate disabled','Submit request','1'],
    ] as const){
      const changed=source.replace(from,to);expect(changed).not.toBe(source);
      const demo=await context.newPage();const requests:string[]=[];
      demo.on('request',req=>requests.push(req.url()));
      await demo.setContent(changed);
      await demo.getByRole('textbox',{name:'Title'}).fill('');
      await demo.getByRole('button',{name:button,exact:true}).press('Enter');
      await expect(demo.getByLabel('Preview events')).toHaveText(count);
      expect(await demo.getByRole('textbox',{name:'Title'}).evaluate((el:HTMLInputElement)=>el.validity.valueMissing)).toBe(true);
      if(count==='1')await expect(demo.getByLabel('Action preview')).toContainText('"selectedIntent":"submit"');
      expect(requests).toEqual([]);
      await demo.close();
    }
  }finally{await context.close();}
});

test('selecting the first intent or accepting an intent without submitter loses the contract',async({page,browser})=>{
  await page.goto(route+'#'+id);
  const source=(await page.getByRole('region',{name:title,exact:true}).locator('pre code').textContent())!;
  const anchor='const intent = event.submitter && values.length === 1 &&\n      event.submitter.name === "intent" && event.submitter.value === values[0]\n      ? values[0] : null;';
  const context=await browser.newContext({offline:true,viewport:{width:320,height:800}});
  try{
    for (const [replacement,button,expected] of [
      ['const intent = chosen.get("intent");','Submit request','draft'],
      ['const intent = values.length === 1 ? values[0] : null;','Simulate no submitter','draft'],
    ] as const) {
      const changed=source.replace(anchor,replacement);
      expect(changed).not.toBe(source);
      const demo=await context.newPage(),requests:string[]=[];
      demo.on('request',r=>requests.push(r.url()));
      await demo.setContent(changed);
      await demo.getByRole('combobox',{name:'Hidden intent fixture'}).selectOption('draft');
      await demo.getByRole('button',{name:button,exact:true}).press('Enter');
      await expect(demo.getByLabel('Action preview')).toContainText('"decision":"'+expected+'"');
      expect(requests).toEqual([]);
      await demo.close();
    }
  }finally{await context.close();}
});
