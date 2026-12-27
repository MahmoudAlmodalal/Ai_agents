import { expect,test } from '@playwright/test';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { getTopicLearningContent } from '../src/lib/learningContent';

const slug='database-performance-engineering', route='/learn/'+slug;
const id='db-latest-reading-proof';
const title='مختبر التقرير: عندي تاريخ آخر قراءة، ليش حالة المعدّة غلط؟';
const run=(source:string)=>spawnSync('python3',['-I','-c',source],{
  env:{NODE_ENV:'test',PATH:process.env.PATH!},encoding:'utf8',timeout:5000,
});
function verify(source:string){
  const actual=run(source);
  expect(actual.status,actual.stderr).toBe(0);
  expect(actual.stderr).toBe('');
  expect(actual.stdout.trim().split('\n')).toEqual([
    'MAX time: A appears twice; C has no reading',
    'MAX seq: 3 rows, but A is the older tick 15',
    'rank then select: A=3 MAINTENANCE; B=5 AVAILABLE; C=UNKNOWN',
    'filter before rank: A falsely appears available; after rank: B only',
    'late tick 19: A still reading 3',
    'new tick 22: A now reading 7',
    'at tick 27: A at boundary FRESH; B STALE; C MISSING; D FRESH; E FUTURE',
    'same snapshot A: age 4 and 5 FRESH; age 6 STALE',
    'CSV: 5 matching rows, including UNKNOWN reasons and evaluation tick',
    'SQLite/CSV fixture only; screen, performance, real status and API NOT RUN',
  ]);
  for(const [before,after,diagnostic] of [
    ['ORDER BY observed_tick DESC, seq DESC','ORDER BY observed_tick DESC, seq ASC',"('latest'"],
    ['ORDER BY observed_tick DESC, seq DESC','ORDER BY seq DESC',"('latest'"],
    ['PARTITION BY equipment_id','',"('latest'"],
    ['ON r.equipment_id=e.id AND r.rn=1','ON r.equipment_id=e.id WHERE r.rn=1',"('latest'"],
    ['if available_history_only else ""','if False else ""',"('historical'"],
    ['elif tick > evaluated_tick:', 'elif False:',"('freshness'"],
    ['evaluated_tick - tick > max_age:', 'evaluated_tick - tick >= max_age:',"('freshness'"],
    ['current = status if reason == "FRESH" else "UNKNOWN"','current = status or "UNKNOWN"',"('freshness'"],
    ['writer.writerows(display_rows)','writer.writerows([r for r in display_rows if r[5] != "MISSING"])',"('export coverage'"],

  ]){
    const mutation=source.replace(before,after);
    expect(mutation).not.toBe(source);
    const failed=run(mutation);
    expect(failed.status).not.toBe(0);
    expect(failed.stderr).toContain('AssertionError: '+diagnostic);
  }
}

async function verifyFreshnessCards(lab:import('@playwright/test').Locator){
  const cards=lab.locator('[data-reading-freshness]');
  await expect(cards).toHaveCount(5);
  const expected=[
    ['A','A · AVAILABLE','عمرها 5 بالضبط'],
    ['B','B · UNKNOWN / STALE','نحفظ AVAILABLE كتاريخ فقط'],
    ['C','C · UNKNOWN / MISSING','لا معرّف أو وقت أو حالة تاريخية'],
    ['D','D · MAINTENANCE','العمر صفر صالح'],
    ['E','E · UNKNOWN / FUTURE','لا نستبدلها بصمت بقراءة 9 عند 26'],
  ];
  for(const [id,label,detail] of expected){
    const card=lab.locator('[data-reading-freshness="'+id+'"]');
    await expect(card.locator('strong')).toHaveText(label);
    await expect(card).toContainText(detail);
    const bounds=(await card.boundingBox())!;
    expect(bounds.x).toBeGreaterThanOrEqual(0);
    expect(bounds.x+bounds.width).toBeLessThanOrEqual(320);
  }
  await expect(lab).toContainText('نفس لقطة A تصبح قديمة حين يصبح وقت التقييم 28');
  await expect(lab).toContainText('لا نستنتج أنها ظهرت في واجهة أو ملف مشروع فعلي');
}

for(const javaScriptEnabled of [true,false]){
  test('actual SQLite latest reading preserves per-item history and tie semantics scripts '+javaScriptEnabled, async({browser,baseURL})=>{
    const context=await browser.newContext({baseURL,javaScriptEnabled,viewport:{width:320,height:800}});
    try{
      const page=await context.newPage();
      await page.goto(route+'#'+id);
      const lab=page.getByRole('region',{name:title,exact:true});
      await expect(lab.getByRole('heading',{name:title,exact:true,level:4})).toBeFocused();
      const source=(await lab.locator('pre code').textContent())!;
      verify(source);
      await verifyFreshnessCards(lab);
      const summary=lab.locator('summary');
      expect((await summary.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await summary.press('Enter');
      await expect(lab.locator('details')).toContainText('عدد الصفوف وحده لم يكشف الخطأ');
      await expect(lab.locator('details')).toContainText('فلتر الحالة بعد اختيار أحدث سجل');
      await expect(lab).toContainText('لا أداء أو PostgreSQL أو API أو قاعدة فعلية');
      if(javaScriptEnabled){
        await context.grantPermissions(['clipboard-read','clipboard-write']);
        await lab.getByRole('button',{name:'نسخ مختبر أحدث قراءة'}).press('Enter');
        await expect.poll(()=>page.evaluate(()=>navigator.clipboard.readText())).toBe(source);
      }
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس الدرس'}).press('Enter');
      await expect(page.locator('#reader-example-index-link-'+id)).toBeFocused();
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }finally{await context.close();}
  });
}

test('genuine saved database lesson keeps latest reading sample and authoritative version offline',async({page,context})=>{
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
  await expect(lab.getByRole('heading',{name:title,exact:true,level:4})).toBeFocused();
  expect(await lab.locator('pre code').textContent()).toBe(source);
  await verifyFreshnessCards(lab);
  await lab.locator('summary').press('Enter');
  await expect(lab.locator('details')).toContainText('فلتر الحالة بعد اختيار أحدث سجل');
  await expect(fresh.locator('.learning-activities')).toHaveAttribute('data-offline-content-version',String(getTopicLearningContent(slug)!.contentVersion));
  expect(await fresh.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
});

test('both extracted archives preserve latest reading source, example and blank rubric',async({page,browser},testInfo)=>{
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
      await expect(lab.getByRole('heading',{name:title,exact:true,level:4})).toBeFocused();
      const code=(await lab.locator('pre code').textContent())!;
      expect(code).toBe(source);
      verify(code);
      await verifyFreshnessCards(lab);
      await lab.locator(':scope > details > summary').press('Enter');
      await expect(lab).toContainText('فلتر الحالة بعد اختيار أحدث سجل');
      expect(readFileSync(folder+'learning-summary.md','utf8')).toContain('مختبر أحدث قراءة');
      expect(readFileSync(folder+'learning-summary.md','utf8')).toContain('UNKNOWN يحتفظ بالسبب');
      expect(readFileSync(folder+'rubric-evidence-'+slug+'.md','utf8')).toContain('لم يُفحص بعد');
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس هذا الملف'}).press('Enter');
      await expect(entry).toBeFocused();
      expect(await reader.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }
    expect(network).toEqual([]);
  }finally{await context.close();}
});
