import { expect,test } from '@playwright/test';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { getTopicLearningContent } from '../src/lib/learningContent';

const slug='backend-architecture-api-contracts',route='/learn/'+slug;
const id='api-pagination-mutable-proof';
const title='مختبر الصفحات: المؤشر المركّب صحيح، لكن ترتيب السجلات تغيّر';
const run=(source:string)=>spawnSync('python3',['-I','-c',source],{
  env:{NODE_ENV:'test',PATH:process.env.PATH!},encoding:'utf8',timeout:5000,
});
function verify(source:string){
  const actual=run(source);
  expect(actual.status,actual.stderr).toBe(0);
  expect(actual.stderr).toBe('');
  expect(actual.stdout.trim().split('\n')).toEqual([
    'Mutable pages: [104, 103] [104, 101]',
    '4 positions, 3 distinct IDs; duplicate 104, missing 102',
    'Stable pages: [104, 103] [102, 101]',
    'All 4 original IDs; 102 label is new, not a snapshot',
    'Refresh mutable first: [102, 103]',
    'Filter before: [104, 103, 102, 101] after: [105, 103, 101, 100]',
    'Stable filtered pages: [104, 103] [101, 100]',
    '4 distinct; original missing 102, extra 100; current missing 105, extra 104',
    'Refresh filtered first: [105, 103]',
    'Sequential SQLite only; concurrent/API tests NOT RUN',
  ]);
  const changes=[
    {source:source.replace('(15, "Camera reviewed", 104)','(40, "Camera reviewed", 104)'),error:'AssertionError: mutable order'},
    {source:source.replace(' OR ({column} = ? AND id < ?)','').replace('parameters = (tick, tick, item_id)','parameters = (tick,)'),error:'AssertionError: stable order'},
    {source:source.replace('stable_second = page("created_tick", stable_first[-1])','stable_second = page("priority_score", stable_first[-1])'),error:'AssertionError: stable order'},
    {source:source.replace('(50, "Mic reviewed", 102)','(50, "Mic", 102)'),error:'AssertionError: new value'},
    {source:source.replace('WHERE id IN (104,102)','WHERE id IN (104,101)'),error:'AssertionError: filter current reference'},
    {source:source.replace(' AND (created_tick < ? OR (created_tick = ? AND id < ?))',' AND (created_tick > ? OR (created_tick = ? AND id < ?))'),error:'AssertionError: filter second'},
  ];
  for(const change of changes){
    expect(change.source).not.toBe(source);
    const rejected=run(change.source);
    expect(rejected.status).not.toBe(0);
    expect(rejected.stderr).toContain(change.error);
  }
}

for(const javaScriptEnabled of [true,false]){
  test('SQLite composite cursor with a mutable sort key can duplicate and omit IDs scripts '+javaScriptEnabled,async({browser,baseURL})=>{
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
      await expect(lab.locator('details')).toContainText('أربع خانات معروضة لكن ثلاثة معرّفات مختلفة فقط');
      await expect(lab.locator('details')).toContainText('هذا ليس إثباتًا للقطة بيانات ثابتة');
      await expect(lab.locator('details')).toContainText('ليست عضوية القائمة القديمة');
      await expect(lab).toContainText('المفتاح الثابت لا يحقق تلقائيًا ترتيب الأولوية');
      if(javaScriptEnabled){
        await context.grantPermissions(['clipboard-read','clipboard-write']);
        await lab.getByRole('button',{name:'نسخ مختبر تغيّر مفتاح المؤشر'}).press('Enter');
        await expect.poll(()=>page.evaluate(()=>navigator.clipboard.readText())).toBe(source);
      }
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس الدرس'}).press('Enter');
      await expect(page.locator('#reader-example-index-link-'+id)).toBeFocused();
      await lab.getByRole('link',{name:'ارجع لمختبر تعادل الوقت والإضافة'}).press('Enter');
      await expect(page.locator('#api-pagination-tie-local-lab')).toBeFocused();
      await page.evaluate(()=>document.documentElement.style.fontSize='32px');
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }finally{await context.close();}
  });
}

test('the saved API lesson retains the mutable-cursor lab, source and authoritative version offline',async({page,context})=>{
  await page.setViewportSize({width:320,height:800});
  await page.goto(route+'#'+id);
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
  await cdp.send('Network.enable'); await cdp.send('Network.setCacheDisabled',{cacheDisabled:true});
  await page.close(); await context.setOffline(true);
  expect((await fresh.goto(route+'#'+id))?.fromServiceWorker()).toBe(true);
  const lab=fresh.getByRole('region',{name:title,exact:true});
  await expect(lab.getByRole('heading')).toBeFocused();
  expect(await lab.locator('pre code').textContent()).toBe(source);
  await lab.locator('summary').press('Enter');
  await expect(lab.locator('details')).toContainText('هذا ليس إثباتًا للقطة بيانات ثابتة');
  await expect(fresh.locator('.learning-activities')).toHaveAttribute('data-offline-content-version',String(getTopicLearningContent(slug)!.contentVersion));
  expect(await fresh.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
});

test('both extracted course ZIPs preserve the exact mutable-order source, limitations and blank rubric',async({page,browser},testInfo)=>{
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
      const root=testInfo.outputPath(kind);
      const unzip=spawnSync('python3',['-m','zipfile','-e',await file.path(),root],{encoding:'utf8'});
      expect(unzip.status,unzip.stderr).toBe(0);
      const folder=root+'/course/topics/'+slug+'/';
      await reader.goto(pathToFileURL(folder+'lesson.html').href);
      const entry=reader.locator('#archive-example-link-'+id);
      await expect(entry.locator('..').locator('[data-example-code-filename]')).toHaveText('mutable_cursor_lab.py');
      await entry.press('Enter');
      const lab=reader.getByRole('region',{name:title,exact:true});
      await expect(lab.getByRole('heading')).toBeFocused();
      const actual=(await lab.locator('pre code').textContent())!;
      expect(actual).toBe(source);
      verify(actual);
      await lab.locator(':scope > details > summary').press('Enter');
      await expect(lab).toContainText('هذا ليس إثباتًا للقطة بيانات ثابتة');
      expect(readFileSync(folder+'learning-summary.md','utf8')).toContain('104 تكرر و102 فقد من الجولة');
      expect(readFileSync(folder+'learning-summary.md','utf8')).toContain('قارن العضوية المرجعية، لا العدد فقط');
      expect(readFileSync(folder+'rubric-evidence-'+slug+'.md','utf8')).toContain('لم يُفحص بعد');
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس هذا الملف'}).press('Enter');
      await expect(entry).toBeFocused();
      expect(await reader.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }
    expect(network).toEqual([]);
  }finally{await context.close();}
});
