import {expect,test,type Page} from '@playwright/test';
import {spawnSync} from 'node:child_process';
import {pathToFileURL} from 'node:url';
import {getTopicLearningContent} from '../src/lib/learningContent';

const slug='frontend-backend-integration';
const id='integration-notification-status-proof';
const route='/learn/'+slug;
const title='تدريب: الموعد انحفظ، والإشعار فشل. شو يظهر عند فتح السجل من جديد؟';
const relatedId='services-outbox-retry-proof';
const relatedLabel='راجع في درس Services سجل التنبيه الدائم ومنع تكرار الأثر';

async function exercise(page:Page){
  const region=page.getByRole('region',{name:title,exact:true});
  await expect(region.getByRole('heading')).toBeFocused();
  await expect(region).toContainText('وليس في لوحة سجلات المطوّر وحدها');
  await expect(region).toContainText('تعذّر إرسال الإشعار. راجع حالته.');
  const answer=region.locator(':scope > details');
  await expect(answer).not.toHaveAttribute('open','');
  const summary=answer.locator('summary');
  expect((await summary.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await summary.press('Enter');
  const rows=answer.getByRole('listitem');
  await expect(rows).toHaveCount(3);
  await expect(rows.nth(0)).toContainText('A-17 / N-41 / FAILED');
  await expect(rows.nth(0)).toContainText('فشل إرسال الإشعار معروف لهذا التغيير');
  await expect(rows.nth(1)).toContainText('A-17 / N-41 / QUEUED');
  await expect(rows.nth(1)).toContainText('مش دليل وصول');
  await expect(rows.nth(2)).toContainText('A-17 / N-41 / Unknown');
  await expect(rows.nth(2)).toContainText('حالة الإشعار الحالية غير مؤكّدة');
  await expect(rows.nth(2)).toContainText('عدم توفر القراءة الآن لا يثبت نجاح الإرسال أو فشله الآن');
  await expect(region).toContainText('لا تعِد عمل حفظ الموعد');
  await expect(region).toContainText('لم ننفّذ إرسالًا أو إعادة إرسال أو اختبارًا فعليًا هنا');
  await expect(region).toContainText('لم يُنفّذ');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
  return region;
}

for(const javaScriptEnabled of [true,false]){
  test('notification status exercise distinguishes saved, failed, queued and unknown when reopening (scripts '+javaScriptEnabled+')',async({browser,baseURL})=>{
    const context=await browser.newContext({baseURL,javaScriptEnabled,viewport:{width:320,height:800}});
    try{
      const page=await context.newPage();
      await page.goto('/learn/examples');
      await page.locator('a[data-authored-example="'+slug+'#'+id+'"]').press('Enter');
      await expect(page).toHaveURL(route+'#'+id);
      const region=await exercise(page);
      await region.getByRole('link',{name:'ارجع لنفس المثال في فهرس الدرس'}).press('Enter');
      const entry=page.locator('#reader-example-index-link-'+id);
      await expect(entry).toBeFocused();
      await entry.press('Enter');
      const related=region.getByRole('link',{name:relatedLabel,exact:true});
      expect((await related.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await related.press('Enter');
      await expect(page).toHaveURL('/learn/services-selectors#'+relatedId);
      await expect(page.locator('#'+relatedId)).toBeFocused();
    }finally{await context.close();}
  });
}

test('notification status example keeps the distinction in a genuine offline saved lesson',async({page,context})=>{
  await page.setViewportSize({width:320,height:800});
  await page.goto(route+'#'+id);
  await expect.poll(()=>page.evaluate(()=>Boolean(navigator.serviceWorker?.controller)),{timeout:20000}).toBe(true);
  await page.getByRole('button',{name:'حفظ للمطالعة بدون إنترنت',exact:true}).press('Enter');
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
  await exercise(fresh);
  await expect(fresh.locator('.learning-activities')).toHaveAttribute('data-offline-content-version',String(getTopicLearningContent(slug)!.contentVersion));
});

for(const [label,kind] of [['تنزيل مواد المسار فقط','materials'],['تنزيل الحزمة مع سجلاتي','personal']] as const){
  test('notification status example and backend reference are local in extracted '+kind+' ZIP',async({page,browser},testInfo)=>{
    await page.goto('/dashboard');
    await expect(page.getByTestId('archive-readiness')).toContainText('الحزمتان جاهزتان للتجهيز',{timeout:30000});
    const [download]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:label,exact:true}).press('Enter')]);
    const root=testInfo.outputPath(kind);
    const unzip=spawnSync('python3',['-m','zipfile','-e',await download.path(),root],{encoding:'utf8'});
    expect(unzip.status,unzip.stderr).toBe(0);
    const context=await browser.newContext({offline:true,javaScriptEnabled:false,viewport:{width:320,height:800}});
    try{
      const reader=await context.newPage(),network:string[]=[];
      reader.on('request',req=>{if(/^https?:/.test(req.url()))network.push(req.url());});
      await reader.goto(pathToFileURL(root+'/resources/examples.html').href);
      await reader.locator('a[data-archive-authored-example="'+slug+'#'+id+'"]').press('Enter');
      const region=await exercise(reader);
      await region.getByRole('link',{name:'ارجع لنفس المثال في فهرس هذا الملف'}).press('Enter');
      const entry=reader.locator('#archive-example-link-'+id);
      await expect(entry).toBeFocused();
      await entry.press('Enter');
      const related=region.getByRole('link',{name:relatedLabel,exact:true});
      await related.press('Enter');
      await expect(reader).toHaveURL(pathToFileURL(root+'/course/topics/services-selectors/lesson.html').href+'#'+relatedId);
      await expect(reader.locator('#'+relatedId)).toBeFocused();
      expect(network).toEqual([]);
    }finally{await context.close();}
  });
}
