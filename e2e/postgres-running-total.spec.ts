import {expect,test} from '@playwright/test';
import {spawnSync} from 'node:child_process';
import {pathToFileURL} from 'node:url';
import {readFileSync} from 'node:fs';
import {getTopicLearningContent} from '../src/lib/learningContent';

const slug='database-performance-engineering',route='/learn/'+slug,id='db-postgres-running-total-proof';
const title='مختبر PostgreSQL: الإجمالي صحيح، ليش المجموع التراكمي عند كل حركة مختلف؟';

function run(source:string){
  return spawnSync(process.execPath,['--input-type=module'],{cwd:process.env.AI_PGLITE_TEST_PATH!,input:source,env:{NODE_ENV:'test',PATH:process.env.PATH!},encoding:'utf8',timeout:20000,maxBuffer:8*1024*1024});
}
function verifySyntax(source:string){
  const syntax=spawnSync(process.execPath,['--check','--input-type=module'],{input:source,encoding:'utf8',timeout:5000});
  expect(syntax.status,syntax.stderr).toBe(0);
  expect(source).toContain('new PGlite("memory://")');
}
function verifyRuntime(source:string){
  verifySyntax(source);
  const good=run(source);
  expect(good.status,good.stderr).toBe(0);
  expect(good.stderr).toBe('');
  expect(good.stdout.trim().split('\n')).toEqual([
    '["A",10,11,2,1,2]','["A",10,12,-1,1,1]','["A",11,13,4,5,5]',
    '["B",10,21,7,7,7]','["B",11,22,-2,5,5]',
    'both final totals: A=5 B=5',
    'tick 11 period-only: A=4 B=-2',
    'tick 11 full history: A=5 B=5',
    'known prior A=1 B=7; same 2 displayed events, all 5 rows unchanged',
    'late seq 14 at tick 9: same displayed events 13,22; period A=4 B=-2',
    'previous full report A=5 B=5; recalculated A=8 B=5; 6 stored rows',
    'PGlite memory fixture only; actual inventory and performance NOT RUN',
  ]);
  for(const [variant,diagnostic] of [
    [source.replace('PARTITION BY item ORDER BY tick) AS int) AS by_tick','ORDER BY tick) AS int) AS by_tick'),'running values by item and ordered event'],
    [source.replace('ORDER BY tick, seq " +\n    "ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW','ORDER BY tick'),'running values by item and ordered event'],
    [source.replace('"WITH calculated AS (" + select + ") "', '"WITH calculated AS (" + select + " WHERE tick = 11) "'),'history retained before display filter'],
    [source.replace('select + " WHERE tick = 11 ORDER BY item,seq"','select + " ORDER BY item,seq"'),'period-only movement'],
    [source.replace('WHERE tick < 11 GROUP BY item ORDER BY item','WHERE tick = 11 GROUP BY item ORDER BY item'),'known prior history'],
    [source.replace("VALUES ('A',9,14,3)","VALUES ('A',11,14,3)"),'same period movement'],
    [source.replace("VALUES ('A',9,14,3)","VALUES ('A',9,14,0)"),'late earlier event affects full history'],
  ] as const){
    expect(variant).not.toBe(source);
    const rejected=run(variant);
    expect(rejected.status).not.toBe(0);
    expect(rejected.stderr).toContain(diagnostic);
  }
}

for(const javaScriptEnabled of [true,false]){
  test(`running total teaching source and scope remain accessible (scripts ${javaScriptEnabled})`,async({browser,baseURL})=>{
    const context=await browser.newContext({baseURL,javaScriptEnabled,viewport:{width:320,height:800}});
    try{
      const page=await context.newPage();await page.goto(route+'#'+id);
      const lab=page.getByRole('region',{name:title,exact:true});
      await expect(lab.getByRole('heading',{name:title,exact:true})).toBeFocused();
      const source=(await lab.locator('pre code').textContent())!;
      verifySyntax(source);
      const summary=lab.locator(':scope > details > summary');
      expect((await summary.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await summary.press('Enter');
      await expect(lab).toContainText('حسب اللحظة: 1، 1، 5. حسب الحدث: 2، 1، 5');
      await expect(lab).toContainText('لا تختر معرّفًا اعتباطيًا');
      await expect(lab).toContainText('لا تضيّق نوع مجاميع مشروعك');
      await expect(lab).toContainText('فلترة WHERE قبل النافذة تحسب حركة الفترة');
      await expect(lab).toContainText('لا تسمّي حركة الفترة رصيدًا منذ البداية');
      await expect(lab).toContainText('لحظة الحدث ليست لحظة وصوله');
      await expect(lab).toContainText('إعادة تشغيل الاستعلام على البيانات الحالية لا تستعيد التقرير القديم');
      if(javaScriptEnabled){
        await context.grantPermissions(['clipboard-read','clipboard-write']);
        await lab.getByRole('button',{name:'نسخ مختبر المجموع التراكمي'}).press('Enter');
        await expect.poll(()=>page.evaluate(()=>navigator.clipboard.readText())).toBe(source);
      }
      await page.evaluate(()=>document.documentElement.style.fontSize='32px');
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس الدرس'}).press('Enter');
      await expect(page.locator('#reader-example-index-link-'+id)).toBeFocused();
      await lab.getByRole('link',{name:'راجع عقد الترتيب عند التعادل'}).press('Enter');
      await expect(page.locator('#db-order-contract-proof')).toBeFocused();
    }finally{await context.close();}
  });
}
test('actual PostgreSQL WASM checks per-row and period totals and rejects seven mutations',async({page})=>{
  test.skip(!process.env.AI_PGLITE_TEST_PATH,'Requires an isolated directory with pinned PGlite 0.6.4 installed.');
  await page.goto(route+'#'+id);
  verifyRuntime((await page.getByRole('region',{name:title,exact:true}).locator('pre code').textContent())!);
});
test('saved database lesson keeps the exact running-total source and edition offline',async({page,context})=>{
  await page.setViewportSize({width:320,height:800});await page.goto(route+'#'+id);
  const source=(await page.getByRole('region',{name:title,exact:true}).locator('pre code').textContent())!;
  await expect.poll(()=>page.evaluate(()=>Boolean(navigator.serviceWorker?.controller)),{timeout:20000}).toBe(true);
  await page.getByRole('button',{name:'حفظ للمطالعة بدون إنترنت',exact:true}).press('Enter');
  const saved=page.getByRole('button',{name:'إزالة النسخة المحفوظة بدون إنترنت',exact:true});
  const error=page.getByRole('group',{name:'أدوات قراءة الموضوع'}).getByRole('alert');
  await expect(saved.or(error)).toBeVisible({timeout:90000});if(await error.isVisible())throw Error(await error.innerText());
  const fresh=await context.newPage();await fresh.setViewportSize({width:320,height:800});
  const cdp=await context.newCDPSession(fresh);await cdp.send('Network.enable');await cdp.send('Network.setCacheDisabled',{cacheDisabled:true});
  await context.setOffline(true);await page.close();
  expect((await fresh.goto(route+'#'+id))?.fromServiceWorker()).toBe(true);
  const lab=fresh.getByRole('region',{name:title,exact:true});
  await expect(lab.getByRole('heading',{name:title,exact:true})).toBeFocused();
  const recovered=(await lab.locator('pre code').textContent())!;
  expect(recovered).toBe(source);verifySyntax(recovered);
  await lab.locator(':scope > details > summary').press('Enter');
  await expect(lab).toContainText('فلترة WHERE قبل النافذة تحسب حركة الفترة');
  if(process.env.AI_PGLITE_TEST_PATH)verifyRuntime(recovered);
  await expect(fresh.locator('[data-offline-content-version]')).toHaveAttribute('data-offline-content-version',String(getTopicLearningContent(slug)!.contentVersion));
});
test('both actual extracted archives retain the exact running-total training source',async({page,browser},testInfo)=>{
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
      expect(recovered).toBe(source);verifySyntax(recovered);
      await lab.locator(':scope > details > summary').press('Enter');
      await expect(lab).toContainText('فلترة WHERE قبل النافذة تحسب حركة الفترة');
      expect(readFileSync(root+'/course/topics/'+slug+'/learning-summary.md','utf8')).toContain('فترة العرض ليست دائمًا فترة الحساب');
      expect(readFileSync(root+'/course/topics/'+slug+'/learning-summary.md','utf8')).toContain('إعادة الحساب ليست استعادة التقرير السابق');
      expect(readFileSync(root+'/course/topics/'+slug+'/rubric-evidence-'+slug+'.md','utf8')).toContain('لم يُفحص بعد');
      if(process.env.AI_PGLITE_TEST_PATH)verifyRuntime(recovered);
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس هذا الملف'}).press('Enter');
      await expect(entry).toBeFocused();
    }
    expect(network).toEqual([]);
  }finally{await context.close();}
});
