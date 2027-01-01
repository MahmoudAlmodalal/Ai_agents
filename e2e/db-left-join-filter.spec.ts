import {expect,test} from '@playwright/test';
import {spawnSync} from 'node:child_process';
import {pathToFileURL} from 'node:url';
import {readFileSync} from 'node:fs';
import {getTopicLearningContent} from '../src/lib/learningContent';

const route='/learn/database-performance-engineering',id='db-left-join-filter-proof';
const title='مختبر التقرير: LEFT JOIN موجود، ليش اختفت المعدّات اللي عدد طلباتها صفر؟';
const run=(source:string)=>spawnSync('python3',['-I','-c',source],{env:{NODE_ENV:'test',PATH:process.env.PATH!},encoding:'utf8',timeout:15000});
function verify(source:string){
  const result=run(source);
  expect(result.status,result.stderr).toBe(0);
  expect(result.stderr).toBe('');
  expect(result.stdout.trim().split('\n')).toEqual([
    'WHERE: [(1, 2), (4, 1)]',
    'WHERE OR NULL: [(1, 2), (3, 0), (4, 1)]',
    'ON COUNT(id): [(1, 2), (2, 0), (3, 0), (4, 1)]',
    'ON COUNT(*): [(1, 2), (2, 1), (3, 1), (4, 1)]',
    'COUNT CASE ELSE 0: [(1, 3, 3), (2, 1, 1), (3, 1, 1), (4, 1, 1)]',
    'SUM CASE: [(1, 2, 0), (2, 0, 1), (3, 0, 0), (4, 1, 0)]',
    'COUNT CASE NULL: [(1, 2, 0), (2, 0, 1), (3, 0, 0), (4, 1, 0)]',
    'all closed: [(1, 0), (2, 0), (3, 0), (4, 0)]',
    'closed SUM CASE: [(1, 0, 2), (2, 0, 1), (3, 0, 0), (4, 0, 1)]',
    'closed COUNT CASE: [(1, 0, 2), (2, 0, 1), (3, 0, 0), (4, 0, 1)]',
    'one pending for item 2: [(1, 0), (2, 1), (3, 0), (4, 0)]',
    'reopened SUM CASE: [(1, 0, 2), (2, 1, 0), (3, 0, 0), (4, 0, 1)]',
    'reopened COUNT CASE: [(1, 0, 2), (2, 1, 0), (3, 0, 0), (4, 0, 1)]',
    'SQLite fixture only; availability and performance NOT RUN',
  ]);
  for(const mutation of [
    source.replace('on_filter = select + join + "AND r.state=\'pending\'" + group','on_filter = where_filter'),
    source.replace('on_filter = select + join','on_filter = select.replace("COUNT(r.id)", "COUNT(*)") + join'),
  ]){
    expect(mutation).not.toBe(source);
    const failed=run(mutation);
    expect(failed.status).not.toBe(0);
    expect(failed.stderr).toContain("AssertionError: ('ON COUNT(id)'");
  }
  for(const [mutation,label] of [
    [source.replace("SUM(CASE WHEN r.state='pending' THEN 1 ELSE 0 END)", "COUNT(CASE WHEN r.state='pending' THEN 1 ELSE 0 END)"),"SUM CASE"],
    [source.replace("COUNT(CASE WHEN r.state='closed' THEN r.id END)", "COUNT(CASE WHEN r.state='closed' THEN r.id ELSE 0 END)"),"COUNT CASE NULL"],
    [source.replace("SUM(CASE WHEN r.state='closed' THEN 1 ELSE 0 END)", "SUM(CASE WHEN r.state='approved' THEN 1 ELSE 0 END)"),"SUM CASE"],
  ] as const){
    expect(mutation).not.toBe(source);
    const failed=run(mutation);
    expect(failed.status).not.toBe(0);
    expect(failed.stderr).toContain("AssertionError: ('"+label+"'");
  }
}
for(const javaScriptEnabled of [true,false]){
  test('actual SQLite left join and count preserve exact parent rows (scripts '+javaScriptEnabled+')',async({browser,baseURL})=>{
    const context=await browser.newContext({baseURL,javaScriptEnabled,viewport:{width:320,height:800}});
    try{
      const page=await context.newPage();
      await page.goto(route+'#'+id);
      const lab=page.getByRole('region',{name:title,exact:true});
      await expect(lab.getByRole('heading')).toBeFocused();
      const source=(await lab.locator('pre code').textContent())!;
      verify(source);
      const summary=lab.locator('summary');
      expect((await summary.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await summary.press('Enter');
      await expect(lab.locator('details')).toContainText('المعدّة 2 تظل غائبة');
      await expect(lab.locator('details')).toContainText('COUNT(r.id)');
      await expect(lab.locator('details')).toContainText('والصفر قيمة غير فارغة');
      await expect(lab).toContainText('لا قياس أداء أو PostgreSQL أو توفر حقيقي');
      if(javaScriptEnabled){
        await context.grantPermissions(['clipboard-read','clipboard-write']);
        await lab.getByRole('button',{name:'نسخ مختبر شرط الربط الخارجي'}).press('Enter');
        await expect.poll(()=>page.evaluate(()=>navigator.clipboard.readText())).toBe(source);
      }
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس الدرس'}).press('Enter');
      await expect(page.locator('#reader-example-index-link-'+id)).toBeFocused();
      await lab.getByRole('link',{name:'راجع مثال تضاعف الصفوف عند الربط'}).press('Enter');
      await expect(page.locator('#db-join-aggregate-proof')).toBeFocused();
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }finally{await context.close();}
  });
}
test('both extracted ZIPs preserve executable left join example and native index return',async({page,browser},testInfo)=>{
  await page.goto(route+'#'+id);
  const source=(await page.getByRole('region',{name:title,exact:true}).locator('pre code').textContent())!;
  await page.goto('/dashboard');
  await expect(page.getByTestId('archive-readiness')).toContainText('الحزمتان جاهزتان للتجهيز',{timeout:30000});
  const context=await browser.newContext({offline:true,javaScriptEnabled:false,viewport:{width:320,height:800}});
  try{
    const reader=await context.newPage();
    for(const [label,kind] of [['تنزيل مواد المسار فقط','materials'],['تنزيل الحزمة مع سجلاتي','personal']] as const){
      const [file]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:label,exact:true}).press('Enter')]);
      const root=testInfo.outputPath(kind);
      const unzip=spawnSync('python3',['-m','zipfile','-e',await file.path(),root],{encoding:'utf8'});
      expect(unzip.status,unzip.stderr).toBe(0);
      await reader.goto(pathToFileURL(root+'/course/topics/database-performance-engineering/lesson.html').href);
      const entry=reader.locator('#archive-example-link-'+id);
      await entry.press('Enter');
      const lab=reader.getByRole('region',{name:title,exact:true});
      await expect(lab.getByRole('heading')).toBeFocused();
      const actual=(await lab.locator('pre code').textContent())!;
      expect(actual).toBe(source);
      verify(actual);
      await lab.locator(':scope > details > summary').press('Enter');
      await expect(lab).toContainText('المعدّة 2 تظل غائبة');
      await expect(lab).toContainText('والصفر قيمة غير فارغة');
      expect(readFileSync(root+'/course/topics/database-performance-engineering/learning-summary.md','utf8')).toContain('COUNT(CASE ... ELSE 0 END)');
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس هذا الملف',exact:true}).press('Enter');
      await expect(entry).toBeFocused();
      expect(await reader.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }
  }finally{await context.close();}
});

test('genuinely cached conditional-count example runs the exact SQLite source and preserves all four rows',async({page,context})=>{
  await page.setViewportSize({width:320,height:800});
  await page.goto(route+'#'+id);
  const source=(await page.getByRole('region',{name:title,exact:true}).locator('pre code').textContent())!;
  await expect.poll(()=>page.evaluate(()=>Boolean(navigator.serviceWorker?.controller)),{timeout:20000}).toBe(true);
  await page.getByRole('button',{name:'حفظ للمطالعة بدون إنترنت',exact:true}).press('Enter');
  await expect(page.getByRole('button',{name:'إزالة النسخة المحفوظة بدون إنترنت',exact:true})).toBeVisible({timeout:60000});
  await context.addInitScript(()=>Object.defineProperty(navigator,'onLine',{configurable:true,value:false}));
  const fresh=await context.newPage();
  await fresh.setViewportSize({width:320,height:800});
  const cdp=await context.newCDPSession(fresh);
  await cdp.send('Network.enable');await cdp.send('Network.setCacheDisabled',{cacheDisabled:true});
  await page.close();await context.setOffline(true);
  expect((await fresh.goto(route+'#'+id))?.fromServiceWorker()).toBe(true);
  const lab=fresh.getByRole('region',{name:title,exact:true});
  await expect(lab.getByRole('heading')).toBeFocused();
  const offline=(await lab.locator('pre code').textContent())!;
  expect(offline).toBe(source);verify(offline);
  await lab.locator(':scope > details > summary').press('Enter');
  await expect(lab).toContainText('والصفر قيمة غير فارغة');
  await expect(fresh.locator('.learning-activities')).toHaveAttribute('data-offline-content-version',String(getTopicLearningContent('database-performance-engineering')!.contentVersion));
  await fresh.evaluate(()=>document.documentElement.style.fontSize='32px');
  expect(await fresh.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
});
