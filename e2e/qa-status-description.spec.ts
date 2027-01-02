import {expect,test,type Browser,type Page} from '@playwright/test';
import {spawnSync} from 'node:child_process';
import {existsSync,readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {getTopicLearningContent} from '../src/lib/learningContent';

const slug='integrated-project-qa',route='/learn/'+slug;
const id='qa-status-description-proof';
const title='مختبر QA: رسالة فشل الحفظ ظاهرة، بس شو وصف الزر المحسوب؟';
const initial='لم تُجرّب المحاولة بعد.';
const failure='محاكاة: تعذّر الحفظ؛ الاختيار مؤقت.';
const recovery='محاكاة: الحفظ متاح من جديد.';
const generic='حالة الحفظ';
const connectionName='حالة الاتصال';
const connectionMessage='محاكاة: لا اتصال.';

async function exercise(browser:Browser,source:string,expectedAfter=[initial,failure,recovery]){
  const context=await browser.newContext({offline:true,viewport:{width:320,height:800}});
  try{
    const page=await context.newPage(),requests:string[]=[];
    page.on('request',request=>requests.push(request.url()));
    await page.setContent(source);
    const before=page.getByRole('region',{name:'قبل الإصلاح'}),after=page.getByRole('region',{name:'بعد الإصلاح'});
    const first=before.getByRole('button',{name:'احفظ',exact:true}),second=after.getByRole('button',{name:'احفظ',exact:true});
    const firstStatus=before.getByRole('status',{name:generic,exact:true}),secondStatus=after.getByRole('status',{name:generic,exact:true});
    const beforeConnection=before.getByRole('status',{name:connectionName,exact:true});
    const afterConnection=after.getByRole('status',{name:connectionName,exact:true});
    await expect(before.getByRole('status')).toHaveCount(1);
    await expect(after.getByRole('status')).toHaveCount(1);
    const cdp=await context.newCDPSession(page);
    const {root}=await cdp.send('DOM.getDocument');
    const descriptions=async()=>{
      const result:string[]=[];
      for(const selector of ['section[aria-labelledby="before"] button','section[aria-labelledby="after"] button']){
        const {nodeId}=await cdp.send('DOM.querySelector',{nodeId:root.nodeId,selector});
        const {nodes}=await cdp.send('Accessibility.getPartialAXTree',{nodeId,fetchRelatives:false});
        const button=nodes.find(node=>node.role?.value==='button');
        expect(button?.name?.value).toBe('احفظ');
        result.push(String(button?.description?.value??''));
      }
      return result;
    };
    await expect(firstStatus).toHaveText(initial);
    await expect(secondStatus).toHaveText(initial);
    await expect(first).toHaveAccessibleDescription(generic);
    await expect(second).toHaveAccessibleDescription(expectedAfter[0]);
    expect(await descriptions()).toEqual([generic,expectedAfter[0]]);
    await page.keyboard.press('Tab');await expect(first).toBeFocused();
    await page.keyboard.press('Enter');await expect(firstStatus).toHaveText(failure);
    await expect(first).toBeFocused();
    await expect(before.getByRole('status')).toHaveCount(2);
    await expect(beforeConnection).toHaveText(connectionMessage);
    await expect(before.getByRole('status').textContent()).rejects.toThrow(/strict mode violation/);
    await page.keyboard.press('Tab');await expect(second).toBeFocused();
    await page.keyboard.press('Enter');await expect(secondStatus).toHaveText(failure);
    await expect(second).toBeFocused();
    await expect(after.getByRole('status')).toHaveCount(2);
    await expect(afterConnection).toHaveText(connectionMessage);
    await expect(after.getByRole('status').textContent()).rejects.toThrow(/strict mode violation/);
    await expect(first).toHaveAccessibleDescription(generic);
    await expect(second).toHaveAccessibleDescription(expectedAfter[1]);
    expect(await descriptions()).toEqual([generic,expectedAfter[1]]);
    await page.keyboard.press('Shift+Tab');await expect(first).toBeFocused();
    await page.keyboard.press('Space');await expect(firstStatus).toHaveText(recovery);
    await page.keyboard.press('Tab');await expect(second).toBeFocused();
    await page.keyboard.press('Space');await expect(secondStatus).toHaveText(recovery);
    await expect(second).toBeFocused();
    await expect(before.getByRole('status')).toHaveCount(1);
    await expect(after.getByRole('status')).toHaveCount(1);
    await expect(beforeConnection).toHaveCount(0);
    await expect(afterConnection).toHaveCount(0);
    await expect(first).toHaveAccessibleDescription(generic);
    await expect(second).toHaveAccessibleDescription(expectedAfter[2]);
    expect(await descriptions()).toEqual([generic,expectedAfter[2]]);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    expect(requests).toEqual([]);
    await cdp.detach();
  }finally{await context.close();}
}

async function lesson(page:Page){
  const lab=page.getByRole('region',{name:title,exact:true});
  await expect(lab.getByRole('heading')).toBeFocused();
  const code=(await lab.locator('pre code').textContent())!;
  const summary=lab.locator(':scope > details > summary');
  expect((await summary.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await summary.press('Enter');
  await expect(lab).toContainText('الوصف الأول يبقى «حالة الحفظ»');
  await expect(lab).toContainText('لا يثبت أن قارئ شاشة معين أعلن التحديث');
  await expect(lab).toContainText('وجود حالتين مشروع هنا وليس عطلًا بحد ذاته');
  await expect(lab).toContainText('لا تخزين حقيقي أو API أو اتصال');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
  return {lab,code};
}

for(const javaScriptEnabled of [true,false]){
  test('QA status description is checked in the actual Chromium tree and separate simulated fixture, scripts '+javaScriptEnabled,async({browser,baseURL})=>{
    const context=await browser.newContext({baseURL,javaScriptEnabled,viewport:{width:320,height:800}});
    try{
      const page=await context.newPage();
      await page.goto('/learn/examples');
      await page.locator('a[data-authored-example="'+slug+'#'+id+'"]').press('Enter');
      await expect(page).toHaveURL(route+'#'+id);
      const {lab,code}=await lesson(page);
      await exercise(browser,code);
      if(javaScriptEnabled){
        await context.grantPermissions(['clipboard-read','clipboard-write']);
        await lab.getByRole('button',{name:'نسخ مختبر وصف حالة الحفظ'}).press('Enter');
        await expect.poll(()=>page.evaluate(()=>navigator.clipboard.readText())).toBe(code);
      }
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس الدرس'}).press('Enter');
      await expect(page.locator('#reader-example-index-link-'+id)).toBeFocused();
      await page.locator('#reader-example-index-link-'+id).press('Enter');
      await lab.getByRole('link',{name:'راجع الفرق مع فحص أسماء أزرار الصفوف'}).press('Enter');
      await expect(page).toHaveURL(route+'#qa-row-action-name-proof');
      await expect(page.locator('#qa-row-action-name-proof')).toBeFocused();
    }finally{await context.close();}
  });
}

test('two changed description references are detected although visible messages and focus still work',async({page,browser})=>{
  await page.goto(route+'#'+id);
  const source=(await page.getByRole('region',{name:title,exact:true}).locator('pre code').textContent())!;
  for(const [changed,expected] of [
    ['aria-describedby="missing-message"',['','','']],
    ['aria-describedby="new-status"',[generic,generic,generic]],
  ] as const){
    const mutant=source.replace('aria-describedby="new-message"',changed).replace('<p role="status" aria-label="حالة الحفظ">','<p id="new-status" role="status" aria-label="حالة الحفظ">');
    expect(mutant).not.toBe(source);
    await exercise(browser,mutant,[...expected]);
  }
});

test('genuine offline saved QA lesson preserves exact description exercise and version',async({page,context,browser})=>{
  await page.setViewportSize({width:320,height:800});
  await page.goto(route+'#'+id);
  const source=(await page.getByRole('region',{name:title,exact:true}).locator('pre code').textContent())!;
  await expect.poll(()=>page.evaluate(()=>Boolean(navigator.serviceWorker?.controller)),{timeout:20000}).toBe(true);
  await page.getByRole('button',{name:'حفظ للمطالعة بدون إنترنت',exact:true}).press('Enter');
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
  const {code}=await lesson(fresh);
  expect(code).toBe(source);
  await exercise(browser,code);
  await expect(fresh.locator('.learning-activities')).toHaveAttribute('data-offline-content-version',String(getTopicLearningContent(slug)!.contentVersion));
});

test('both extracted QA archives retain exact description code, copy-only status and blank evidence',async({page,browser},testInfo)=>{
  await page.goto(route+'#'+id);
  const source=(await page.getByRole('region',{name:title,exact:true}).locator('pre code').textContent())!;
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
      await expect(entry.locator('..').locator('[data-example-code-filename]')).toHaveText('qa_status_description.html');
      await entry.press('Enter');
      const {lab,code}=await lesson(reader);
      expect(code).toBe(source);
      await exercise(browser,code);
      expect(existsSync(folder+'labs/qa_status_description.html')).toBe(false);
      expect(readFileSync(folder+'learning-summary.md','utf8')).toContain('لا يثبت هذا إعلان قارئ شاشة');
      expect(readFileSync(folder+'rubric-evidence-'+slug+'.md','utf8')).toContain('لم يُفحص بعد');
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس هذا الملف'}).press('Enter');
      await expect(entry).toBeFocused();
    }
    expect(network).toEqual([]);
  }finally{await context.close();}
});
