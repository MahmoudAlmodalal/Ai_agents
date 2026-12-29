import { expect, test, type Browser } from '@playwright/test';
import { spawnSync } from 'node:child_process';
import {mkdirSync,writeFileSync} from 'node:fs';
import { pathToFileURL } from 'node:url';
import {getTopicLearningContent} from '../src/lib/learningContent';

const route = '/learn/ux-blueprint';
const id = 'ux-number-input-proof';
const title = 'مختبر حقل الرقم: القيمة فاضية، ليش التحويل رجّع صفرًا؟';

async function exercise(browser: Browser, source: string) {
  const context = await browser.newContext({ offline: true, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    const requests: string[] = [];
    page.on('request', request => requests.push(request.url()));
    await page.setContent(source);
    const preview=page.getByLabel('Quantity preview');
    const input=page.getByRole('spinbutton',{name:'Quantity (0–10 whole units)'});
    const inspect=page.getByRole('button',{name:'Inspect value'});
    const status=page.getByRole('status');
    await expect(preview).toHaveText('Not run');
    const expected=(raw:string,n:number|null,valid:boolean,reason:string)=>({
      raw,naive:Number(raw),typed:n===null?'NaN':n,naiveTypedJson:JSON.stringify({qty:n}),
      valid,reason,payload:reason==='READY'?{qty:n}:null,
    });
    for(const [raw,n,valid,reason,flag] of [
      ['',null,false,'REQUIRED','valueMissing'],
      ['0',0,true,'READY','valid'],
      ['2',2,true,'READY','valid'],
      ['1.5',1.5,false,'NOT_WHOLE','stepMismatch'],
      ['-1',-1,false,'TOO_SMALL','rangeUnderflow'],
      ['11',11,false,'TOO_LARGE','rangeOverflow'],
      ['',null,false,'REQUIRED','valueMissing'],
    ] as const){
      await input.fill(raw);
      if(raw!=='')await expect(preview).toHaveText('Not run for edited value');
      expect(await input.evaluate((el,flag)=>(el as HTMLInputElement).validity[flag],flag)).toBe(true);
      await inspect.press('Enter');
      expect(JSON.parse((await preview.textContent())!)).toEqual(expected(raw,n,valid,reason));
      await expect(status).toHaveText(valid?'Valid local preview; nothing saved':'Invalid local preview; no payload');
    }
    await input.fill('2');
    await inspect.click();
    expect(JSON.parse((await preview.textContent())!)).toEqual(expected('2',2,true,'READY'));
    await input.fill('');
    await expect(preview).toHaveText('Not run for edited value');
    await expect(status).toHaveText('Inspect the new value');
    // Chromium's actual non-numeric typing can be different from setting
    // an invalid value property (the latter sanitizes to empty).
    await input.press('e');
    expect(await input.evaluate((el:HTMLInputElement)=>el.validity.badInput)).toBe(true);
    await inspect.press('Space');
    expect(JSON.parse((await preview.textContent())!)).toEqual(expected('',null,false,'BAD_INPUT'));
    await page.evaluate(()=>document.documentElement.style.fontSize='32px');
    expect((await inspect.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    expect(requests).toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
}

for (const javaScriptEnabled of [true, false]) {
  test('numeric input validity and exact preview at 320px, scripts ' + javaScriptEnabled, async ({ browser, baseURL }) => {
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
      await expect(example).toContainText('naive = 0، وvalueAsNumber = NaN');
      await expect(example).toContainText('NOT_WHOLE');
      await expect(example).toContainText('لا نموذج إرسال أو شبكة أو حفظ حقيقي');
      if (javaScriptEnabled) {
        await context.grantPermissions(['clipboard-read', 'clipboard-write']);
        await example.getByRole('button', { name: 'نسخ مختبر قيمة حقل الرقم' }).press('Enter');
        await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe(source);
      }
      await example.getByRole('link', { name: 'ارجع لنفس المثال في فهرس الدرس' }).press('Enter');
      await expect(page.locator('#reader-example-index-link-' + id)).toBeFocused();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
      await example.getByRole('link',{name:'راجع فحص نوع الكمية المخزّنة في ERD',exact:true}).press('Enter');
      await expect(page).toHaveURL('/learn/relational-erd-design#erd-quantity-storage-proof');
      await expect(page.locator('#erd-quantity-storage-proof')).toBeFocused();
    } finally {
      await context.close();
    }
  });
}

test('both extracted ZIPs preserve the number input exercise with native navigation', async ({ page, browser }, testInfo) => {
  await page.goto(route+'#'+id);
  const source=(await page.getByRole('region',{name:title,exact:true}).locator('pre code').textContent())!;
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
      const restored=(await example.locator('pre code').textContent())!;
      expect(restored).toBe(source);
      await exercise(browser,restored);
      await example.locator(':scope > details > summary').press('Enter');
      await expect(example).toContainText('NOT_WHOLE');
      await example.getByRole('link', { name: 'ارجع لنفس المثال في فهرس هذا الملف', exact: true }).press('Enter');
      await expect(entry).toBeFocused();
      expect(await reader.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
      await example.getByRole('link',{name:'راجع فحص نوع الكمية المخزّنة في ERD',exact:true}).press('Enter');
      await expect(reader).toHaveURL(pathToFileURL(root+'/course/topics/relational-erd-design/lesson.html').href+'#erd-quantity-storage-proof');
      await expect(reader.locator('#erd-quantity-storage-proof')).toBeFocused();
    }
  } finally {
    await context.close();
  }
});

test('ignoring the READY gate actually fabricates a payload for an invalid input',async({page,browser})=>{
  await page.goto(route+'#'+id);
  const source=(await page.getByRole('region',{name:title,exact:true}).locator('pre code').textContent())!;
  const wrong=source.replace('reason === "READY" ? {qty: n} : null','{qty: n}');
  expect(wrong).not.toBe(source);
  const context=await browser.newContext({offline:true,viewport:{width:320,height:800}});
  try{
    const demo=await context.newPage();const requests:string[]=[];
    demo.on('request',r=>requests.push(r.url()));
    await demo.setContent(wrong);
    const input=demo.getByRole('spinbutton');
    const inspect=demo.getByRole('button',{name:'Inspect value'});
    const preview=demo.getByLabel('Quantity preview');
    await inspect.press('Enter');
    expect(JSON.parse((await preview.textContent())!)).toMatchObject({reason:'REQUIRED',valid:false,payload:{qty:null}});
    await input.fill('11');
    await inspect.press('Enter');
    expect(JSON.parse((await preview.textContent())!)).toMatchObject({reason:'TOO_LARGE',valid:false,payload:{qty:11}});
    expect(requests).toEqual([]);
  }finally{await context.close();}
});

test('saved UX lesson preserves number input source and version with real network offline',async({page,context,browser})=>{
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

test('the number input lab filename reaches exactly the code in both search directories',async({page})=>{
  await page.setViewportSize({width:320,height:800});
  for(const [url,label,selector] of [
    ['/learn/examples','بحث أمثلة وأقسام الشرح','a[data-example-result]'],
    ['/learn/training-files','بحث أسماء ملفات التدريب','a[data-training-code-result]'],
  ] as const){
    await page.goto(url);
    const search=page.getByRole('search',{name:label});
    const field=search.getByRole('searchbox');
    await field.fill('number_input_lab.html');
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

test('the copied numeric controls stay unavailable without scripts and never implies an action',async({page,browser},testInfo)=>{
  await page.goto(route+'#'+id);
  const source=(await page.getByRole('region',{name:title,exact:true}).locator('pre code').textContent())!;
  const context=await browser.newContext({offline:true,javaScriptEnabled:false,viewport:{width:320,height:800}});
  try{
    const demo=await context.newPage();const requests:string[]=[];
    mkdirSync(testInfo.outputDir,{recursive:true});
    const filename=testInfo.outputPath('number_input_lab.html');
    writeFileSync(filename,source,'utf8');
    await demo.goto(pathToFileURL(filename).href);
    demo.on('request',r=>requests.push(r.url()));
    await expect(demo.getByText('JavaScript needed; preview not run.',{exact:true})).toBeVisible();
    await expect(demo.getByRole('spinbutton')).toBeDisabled();
    for(const button of await demo.getByRole('button').all())await expect(button).toBeDisabled();
    await expect(demo.getByLabel('Quantity preview')).toHaveText('Not run');
    await demo.keyboard.press('Tab');await demo.keyboard.press('Enter');
    expect(requests).toEqual([]);
    await expect(demo.getByLabel('Quantity preview')).toHaveText('Not run');
  }finally{await context.close();}
});
