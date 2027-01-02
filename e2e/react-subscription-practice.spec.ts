import {expect,test,type Page} from '@playwright/test';
import {spawnSync} from 'node:child_process';
import {pathToFileURL} from 'node:url';
import {getTopicLearningContent} from '../src/lib/learningContent';
import {observeWorkerReadiness} from './support/worker-readiness';

const slug='react-components-state',route='/learn/'+slug,id='react-subscription-practice',written='react-listener-cleanup-proof';
const title='جرّب تنظيف الاشتراك داخل useEffect';
const region=(page:Page)=>page.getByRole('region',{name:title,exact:true});
const expected=['SETUP A','EVENT A','CLEANUP A','SETUP B','EVENT B','COMPLETE A','IGNORED A','CLEANUP B','DISPATCH AFTER UNMOUNT'];

async function runCycle(page:Page){
  const lab=region(page);
  const btn=(name:string)=>lab.getByRole('button',{name,exact:true});
  const trace=lab.locator('[data-subscription-event]');
  await expect(btn('ابدأ اشتراك A')).toBeEnabled();
  await expect(btn('بدّل إلى B')).toHaveAttribute('aria-disabled','true');
  await btn('بدّل إلى B').press('Enter');
  await expect(trace).toHaveCount(0);
  const steps=['ابدأ اشتراك A','أرسل حدث A المعلّق','بدّل إلى B','أرسل حدث B','حرّر عمل A المتأخر','أزل المكوّن B','أرسل حدثًا بعد الإزالة'];
  const lengths=[1,2,4,5,7,8,9];
  for(const [index,name] of steps.entries()){
    const button=btn(name);
    await expect(button).toHaveAttribute('aria-disabled','false');
    expect((await button.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await button.press('Enter');
    await expect(button).toBeFocused();
    await expect(trace).toHaveText(expected.slice(0,lengths[index]));
    if(index===3||index===4)await expect(lab.getByTestId('subscription-display')).toHaveText('B');
  }
  await expect(lab.getByTestId('subscription-group')).toHaveText('—');
  await expect(lab.getByTestId('subscription-display')).toHaveText('B');
  await page.evaluate(()=>document.documentElement.style.fontSize='32px');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
  const reset=btn('أعد تجربة الاشتراك من البداية');
  await reset.press('Enter');await expect(reset).toBeFocused();
  await expect(trace).toHaveCount(0);
  await expect(lab.getByTestId('subscription-display')).toHaveText('—');
}

test('production React effect cleanup precedes setup and late work cannot replace B',async({page})=>{
  await page.setViewportSize({width:320,height:800});
  await page.goto(route+'#'+written);
  await page.getByRole('link',{name:'جرّب دورة useEffect الحقيقية داخل التدريب'}).press('Enter');
  await expect(page).toHaveURL(route+'#'+id);
  await expect(region(page).getByRole('heading',{name:title})).toBeFocused();
  // Native same-document fragment navigation may leave history.state null.
  // Wait for the actual practice control, then compare only learner storage.
  await expect(region(page).getByRole('button',{name:'ابدأ اشتراك A'})).toBeVisible();
  const before=await page.evaluate(()=>JSON.stringify([{...localStorage},{...sessionStorage}]));
  await runCycle(page);
  expect(await page.evaluate(()=>JSON.stringify([{...localStorage},{...sessionStorage}]))).toBe(before);
  await region(page).getByRole('link',{name:'ارجع لنفس التمرين في فهرس الأمثلة'}).press('Enter');
  await expect(page.locator('#reader-example-index-link-'+id)).toBeFocused();
});

test('scriptless effect practice has prediction and exact return but no observed events or controls',async({browser,baseURL})=>{
  const context=await browser.newContext({baseURL,javaScriptEnabled:false,viewport:{width:320,height:800}});
  try{
    const page=await context.newPage();
    await page.goto(route+'#'+id);
    const lab=region(page);
    await expect(lab.getByRole('heading',{name:title})).toBeFocused();
    await expect(lab).toContainText('توقعات مكتوبة وليست تشغيلًا مرصودًا');
    await expect(lab.getByRole('button')).toHaveCount(0);
    await expect(lab.locator('[data-subscription-event]')).toHaveCount(0);
    await lab.getByRole('link',{name:'ارجع لمختبر تنظيف الاشتراك المكتوب'}).press('Enter');
    await expect(page.locator('#'+written)).toBeFocused();
  }finally{await context.close();}
});

test('genuine saved version runs the same isolated React exercise offline',async({page,context,baseURL})=>{
  await page.setViewportSize({width:320,height:800});
  const readiness=observeWorkerReadiness(page,new URL(baseURL!).origin);
  await page.goto(route+'#'+id);
  await readiness.wait();
  await page.getByRole('button',{name:'حفظ للمطالعة بدون إنترنت',exact:true}).press('Enter');
  const saved=page.getByRole('button',{name:'إزالة النسخة المحفوظة بدون إنترنت',exact:true});
  const error=page.locator('[aria-label="أدوات قراءة الموضوع"]').getByRole('alert');
  await expect(saved.or(error)).toBeVisible({timeout:90000});
  if(await error.isVisible())throw Error(await error.innerText());
  const fresh=await context.newPage();await fresh.setViewportSize({width:320,height:800});
  const cdp=await context.newCDPSession(fresh);await cdp.send('Network.enable');await cdp.send('Network.setCacheDisabled',{cacheDisabled:true});
  await page.close();await context.setOffline(true);
  expect((await fresh.goto(route+'#'+id))?.fromServiceWorker()).toBe(true);
  await runCycle(fresh);
  await expect(fresh.locator('.learning-activities')).toHaveAttribute('data-offline-content-version',String(getTopicLearningContent(slug)!.contentVersion));
});

test('extracted archives preserve written explanation with an online-only React component reference',async({page,browser},testInfo)=>{
  await page.goto('/dashboard');
  await expect(page.getByTestId('archive-readiness')).toContainText('الحزمتان جاهزتان للتجهيز',{timeout:30000});
  const context=await browser.newContext({offline:true,javaScriptEnabled:false,viewport:{width:320,height:800}});
  try{
    const reader=await context.newPage();const network:string[]=[];reader.on('request',req=>{if(/^https?:/.test(req.url()))network.push(req.url());});
    for(const [label,kind] of [['تنزيل مواد المسار فقط','materials'],['تنزيل الحزمة مع سجلاتي','personal']] as const){
      const [file]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:label,exact:true}).press('Enter')]);
      const root=testInfo.outputPath(kind);
      const unzip=spawnSync('python3',['-m','zipfile','-e',await file.path(),root],{encoding:'utf8'});
      expect(unzip.status,unzip.stderr).toBe(0);
      await reader.goto(pathToFileURL(root+'/course/topics/'+slug+'/lesson.html').href);
      await reader.locator('#archive-example-link-'+written).press('Enter');
      await expect(reader.locator('#'+written)).toBeFocused();
      await expect(reader.locator('.archive-online-reference').filter({hasText:route+'#'+id})).toHaveCount(1);
      await expect(reader.locator('#'+id)).toHaveCount(0);
      await expect(reader.locator('[data-subscription-event]')).toHaveCount(0);
      expect(await reader.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }
    expect(network).toEqual([]);
  }finally{await context.close();}
});
