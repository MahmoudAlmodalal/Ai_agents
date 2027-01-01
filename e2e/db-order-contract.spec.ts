import { expect,test } from '@playwright/test';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { getTopicLearningContent } from '../src/lib/learningContent';

const slug='database-performance-engineering', route='/learn/'+slug;
const id='db-order-contract-proof';
const title='مختبر SQL: ليش تغيّر أول طلبين رغم عدم تغيّر أي سجل؟';
const run=(source:string)=>spawnSync('python3',['-I','-B','-c',source],{
  env:{NODE_ENV:'test',PATH:process.env.PATH!},encoding:'utf8',timeout:5000,
});
function verify(source:string){
  const actual=run(source);
  expect(actual.status,actual.stderr).toBe(0);
  expect(actual.stderr).toBe('');
  const [version,...lines]=actual.stdout.trim().split('\n');
  expect(version).toMatch(/^SQLite \d+\.\d+\.\d+$/);
  expect(lines).toEqual([
    'unordered OFF: all=[101, 102, 103, 104, 105]; first two=[101, 102]',
    'unordered ON: all=[105, 104, 103, 102, 101]; first two=[105, 104]',
    'different full order: True',
    'different first-two set: True',
    'asc_tie priority only: [102, 103]',
    'asc_tie priority + id: [102, 103]',
    'desc_tie priority only: [104, 103]',
    'desc_tie priority + id: [102, 103]',
    'different tied set: True',
    'ordered full set: [102, 103, 104, 105, 101]',
    'deadline default: [201, 203, 204, 202]',
    'deadline sentinel: [203, 204, 201, 202]',
    'deadline explicit: [203, 204, 202, 201]',
    'same count=3; sentinel: [203, 204, 201] explicit: [203, 204, 202]',
    'four deadline rows unchanged; actual 9999-12-31 is not NULL',
    'NOCASE coherent pages: [301, 302] [303, 304] [305]',
    'BINARY after 302: actual [301, 303] expected [303, 304]',
    'BINARY after 301: actual [304, 305] expected [302, 303]',
    'five label rows unchanged; matching comparison matters even on static rows',

    'SQLite fixture only; project database, API and speed NOT RUN',
  ]);
  for(const [before,after,diagnostic] of [
    ['base + " ORDER BY priority DESC,id ASC LIMIT 2"','base + " ORDER BY priority DESC LIMIT 2"',"('stable top'"],
    ['base + " ORDER BY priority DESC,id ASC LIMIT 2"','base + " ORDER BY priority DESC,id DESC LIMIT 2"',"('stable top'"],
    ['SELECT id,priority,label FROM tasks ORDER BY priority DESC,id ASC','SELECT id,priority,label FROM tasks ORDER BY id ASC',"('full order'"],
    ['base + " ORDER BY due ASC NULLS LAST,id ASC"','base + " ORDER BY due ASC,id ASC"','explicit NULL last'],
    ['base + " ORDER BY due ASC NULLS LAST,id ASC LIMIT 3"','base + " ORDER BY due ASC,id ASC LIMIT 3"','explicit top three'],
    ['base + " ORDER BY COALESCE(due,?),id ASC"','base + " ORDER BY COALESCE(due,?),id DESC"','sentinel collision'],
    ['ORDER BY label COLLATE NOCASE,id ASC','ORDER BY label,id ASC','collation first page'],
    ['label COLLATE NOCASE > ?','label > ?','collation matched page'],
    ['label COLLATE NOCASE = ?','label = ?','collation tie continuation'],

  ]){
    const mutation=source.replace(before,after);
    expect(mutation).not.toBe(source);
    const failed=run(mutation);
    expect(failed.status).not.toBe(0);
    expect(failed.stderr).toContain('AssertionError: '+diagnostic);
  }
}

for(const javaScriptEnabled of [true,false]){
  test('actual SQLite ordering preserves identity across access paths scripts '+javaScriptEnabled, async({browser,baseURL})=>{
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
      await expect(lab.locator('details')).toContainText('مجموعة أول صفين تغيرت');
      await expect(lab.locator('details')).toContainText('اختيار السجل عند تعادل الأولوية غير محدد');
      await expect(lab.locator('details')).toContainText('يخلط 201 مع تاريخ حقيقي');
      await expect(lab.locator('details')).toContainText('203، 204، 202 بدل 203، 204، 201');
      await expect(lab.locator('details')).toContainText('يتكرر 301 بدل 304');
      await expect(lab.locator('details')).toContainText('304، 305 بدل 302، 303');
      await expect(lab).toContainText('بلا أداء أو PostgreSQL أو API أو قاعدة مشروع فعلية');
      if(javaScriptEnabled){
        await context.grantPermissions(['clipboard-read','clipboard-write']);
        await lab.getByRole('button',{name:'نسخ مختبر عقد ترتيب SQL'}).press('Enter');
        await expect.poll(()=>page.evaluate(()=>navigator.clipboard.readText())).toBe(source);
      }
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس الدرس'}).press('Enter');
      await expect(page.locator('#reader-example-index-link-'+id)).toBeFocused();
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
      await page.evaluate(()=>document.documentElement.style.fontSize='32px');
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
      await lab.getByRole('link',{name:'راجع مثال تغير ترتيب المؤشر بين صفحتين'}).press('Enter');
      await expect(page).toHaveURL('/learn/backend-architecture-api-contracts#api-pagination-mutable-proof');
      await expect(page.locator('#api-pagination-mutable-proof')).toBeFocused();
    }finally{await context.close();}
  });
}

test('genuine saved Python lesson keeps order contract sample and authoritative version offline',async({page,context})=>{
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
  await cdp.send('Network.enable');
  await cdp.send('Network.setCacheDisabled',{cacheDisabled:true});
  await page.close();
  await context.setOffline(true);
  expect((await fresh.goto(route+'#'+id))?.fromServiceWorker()).toBe(true);
  const lab=fresh.getByRole('region',{name:title,exact:true});
  await expect(lab.getByRole('heading')).toBeFocused();
  const actual=(await lab.locator('pre code').textContent())!;
  expect(actual).toBe(source);
  verify(actual);
  await lab.locator('summary').press('Enter');
  await expect(lab.locator('details')).toContainText('اختيار السجل عند تعادل الأولوية غير محدد');
  await expect(lab).toContainText('203، 204، 202 بدل 203، 204، 201');
  await expect(lab).toContainText('يتكرر 301 بدل 304');
  await expect(lab).toContainText('304، 305 بدل 302، 303');
  await expect(fresh.locator('.learning-activities')).toHaveAttribute('data-offline-content-version',String(getTopicLearningContent(slug)!.contentVersion));
  expect(await fresh.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
});

test('both extracted archives preserve order contract source, example and blank rubric',async({page,browser},testInfo)=>{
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
      await entry.press('Enter');
      const lab=reader.getByRole('region',{name:title,exact:true});
      await expect(lab.getByRole('heading')).toBeFocused();
      const code=(await lab.locator('pre code').textContent())!;
      expect(code).toBe(source);
      verify(code);
      await lab.locator(':scope > details > summary').press('Enter');
      await expect(lab).toContainText('اختيار السجل عند تعادل الأولوية غير محدد');
      expect(readFileSync(folder+'learning-summary.md','utf8')).toContain('الترتيب الكامل قبل تحديد أول النتائج');
      await expect(lab).toContainText('203، 204، 202 بدل 203، 204، 201');
      await expect(lab).toContainText('يتكرر 301 بدل 304');
      await expect(lab).toContainText('304، 305 بدل 302، 303');
      expect(readFileSync(folder+'learning-summary.md','utf8')).toContain('افصل الغياب عن التاريخ الحقيقي');
      expect(readFileSync(folder+'rubric-evidence-'+slug+'.md','utf8')).toContain('لم يُفحص بعد');
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس هذا الملف'}).press('Enter');
      await expect(entry).toBeFocused();
      expect(await reader.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
      await lab.getByRole('link',{name:'راجع مثال تغير ترتيب المؤشر بين صفحتين'}).press('Enter');
      await expect(reader).toHaveURL(pathToFileURL(root+'/course/topics/backend-architecture-api-contracts/lesson.html').href+'#api-pagination-mutable-proof');
      await expect(reader.locator('#api-pagination-mutable-proof')).toBeFocused();
    }
    expect(network).toEqual([]);
  }finally{await context.close();}
});
