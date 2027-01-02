import { expect,test } from '@playwright/test';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { getTopicLearningContent } from '../src/lib/learningContent';

const slug='python-backend-foundation', route='/learn/'+slug;
const id='python-iterator-validation-proof';
const title='مختبر Python: التحقق نجح، ليش ما ظل ولا صف للعرض؟';
const run=(source:string)=>spawnSync('python3',['-I','-c',source],{
  env:{NODE_ENV:'test',PATH:process.env.PATH!},encoding:'utf8',timeout:5000,
});
function verify(source:string){
  const actual=run(source);
  expect(actual.status,actual.stderr).toBe(0);
  expect(actual.stderr).toBe('');
  expect(actual.stdout.trim().split('\n')).toEqual([
    'all valid: True, second pass=[]',
    'invalid middle: False, remainder=BH-03 (not a validated batch)',
    'empty: all=True, no input rows',
    'one: READY, returned=1, read=1',
    'exact limit: READY, returned=3, read=3',
    'empty: EMPTY, returned=0, read=0',
    'bad middle: INVALID, returned=0, read=3',
    'boolean: INVALID, returned=0, read=1',
    'too many: TOO_MANY, returned=0, read=4',
    'reused buffer: READY but all three rows alias BH-03=4',
    'copy after collection: BH-03=4 three times, zero lost',
    'snapshot one: READY, returned=1, read=1',
    'snapshot exact limit: READY, returned=3, read=3',
    'snapshot empty: EMPTY, returned=0, read=0',
    'snapshot bad middle: INVALID, returned=0, read=3',
    'snapshot boolean: INVALID, returned=0, read=1',
    'snapshot too many: TOO_MANY, returned=0, read=4',
    'exhausted: cleanup before leaving with, 3 rows read',
    'bounded reject: open inside with, released on exit; 4/5 rows read',
    'producer failure: error propagated, 1 row read, released, no result',
    'caller failure: error propagated, suspended generator released',
    'swallowed: with returned, error logged, both released, no result',
    'propagated: READ_ERROR, same log and cleanup, no result',
    'normal: with returned, READY with 3 original rows, both released',
    'Memory fixture only; file, API and database NOT RUN',
  ]);
  for(const [before,after,diagnostic] of [
    ['islice(stream, LIMIT + 1)', 'islice(stream, LIMIT)', "('too many',"],
    ['if not rows:', 'if False:', "('empty',"],
    ['if not all(valid(row) for row in rows):','if not any(valid(row) for row in rows):', "('bad middle',"],
    ['if len(rows) > LIMIT:', 'if False:', "('too many',"],
    ['type(row[1]) is int', 'isinstance(row[1], int)', "('boolean',"],
    ['return prepare(tuple(row) for row in stream)','return prepare(row for row in stream)',"('snapshot one',"],
    ['return prepare(tuple(row) for row in stream)','return prepare(tuple(row) for row in list(stream))',"('snapshot exact limit',"],
    ['return prepare(tuple(row) for row in stream)','return prepare(tuple(row) for row in islice(stream, LIMIT))',"('snapshot too many',"],
    ['from contextlib import closing','from contextlib import nullcontext as closing','AssertionError'],
    ['events.append("release")','pass','AssertionError'],
    ['managed_source(GOOD, seen, events, fail_at=1)','managed_source(GOOD, seen, events, fail_at=None)','AssertionError'],
    ['raise RuntimeError("synthetic caller failure")','pass','AssertionError'],
    ['if not swallow:\n            raise','if not swallow:\n            pass','AssertionError'],
    ['if not swallow:\n            raise','raise','AssertionError'],
    ['events.append("scope-release")','pass','AssertionError'],
    ['status = "WITH_RETURNED"','status = "READY"','AssertionError'],


  ]){
    const mutation=source.replace(before,after);
    expect(mutation).not.toBe(source);
    const failed=run(mutation);
    expect(failed.status).not.toBe(0);
    expect(failed.stderr).toContain(diagnostic);
  }
}

for(const javaScriptEnabled of [true,false]){
  test('actual Python iterator validation preserves bounded batch scripts '+javaScriptEnabled, async({browser,baseURL})=>{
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
      await expect(lab.locator('details')).toContainText('الذي لم يتحقق منه all');
      await expect(lab.locator('details')).toContainText('لا تدّعي أنها تحققت من الصف الخامس');
      await expect(lab.locator('details')).toContainText('قبول READY هنا خطأ مقصود للتشخيص');
      await expect(lab.locator('details')).toContainText('قبل طلب الصف التالي');
      await expect(lab.locator('details')).toContainText('tuple وحدها لا تعزلها');
      await expect(lab.locator('details')).toContainText('حد القراءة ليس إغلاقًا');
      await expect(lab.locator('details')).toContainText('دون قراءة BH-05');
      await expect(lab.locator('details')).toContainText('خطأ القراءة مختلف عن رفض الدفعة');
      await expect(lab.locator('details')).toContainText('التنظيف وتسجيل الخطأ ليسا نجاحًا');
      await expect(lab.locator('details')).toContainText('READ_ERROR');

      await expect(lab).toContainText('لا يتحقق من تفرد المعرّف');
      if(javaScriptEnabled){
        await context.grantPermissions(['clipboard-read','clipboard-write']);
        await lab.getByRole('button',{name:'نسخ مختبر التحقق من المولّد'}).press('Enter');
        await expect.poll(()=>page.evaluate(()=>navigator.clipboard.readText())).toBe(source);
      }
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس الدرس'}).press('Enter');
      await expect(page.locator('#reader-example-index-link-'+id)).toBeFocused();
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }finally{await context.close();}
  });
}

test('genuine saved Python lesson keeps iterator validation sample and authoritative version offline',async({page,context})=>{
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
  expect(await lab.locator('pre code').textContent()).toBe(source);
  verify((await lab.locator('pre code').textContent())!);
  await lab.locator('summary').press('Enter');
  await expect(lab.locator('details')).toContainText('لا تعتبر أول ثلاثة دفعة كاملة');
  await expect(lab.locator('details')).toContainText('النسخ إلى tuple بعد الجمع لا يستعيد الصفر المفقود');
  await expect(lab.locator('details')).toContainText('دون قراءة BH-05');
  await expect(lab.locator('details')).toContainText('التنظيف وتسجيل الخطأ ليسا نجاحًا');
  await expect(fresh.locator('.learning-activities')).toHaveAttribute('data-offline-content-version',String(getTopicLearningContent(slug)!.contentVersion));
  expect(await fresh.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
});

test('both extracted archives preserve iterator validation source, example and blank rubric',async({page,browser},testInfo)=>{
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
      await expect(lab).toContainText('لا تعتبر أول ثلاثة دفعة كاملة');
      await expect(lab).toContainText('النسخ إلى tuple بعد الجمع لا يستعيد الصفر المفقود');
      await expect(lab).toContainText('خطأ القراءة مختلف عن رفض الدفعة');
      await expect(lab).toContainText('التنظيف وتسجيل الخطأ ليسا نجاحًا');
      expect(readFileSync(folder+'learning-summary.md','utf8')).toContain('أحداث التسجيل والتنظيف متماثلة');
      expect(readFileSync(folder+'learning-summary.md','utf8')).toContain('مختبر التحقق من المولّد');
      expect(readFileSync(folder+'learning-summary.md','utf8')).toContain('النسخ بعد الجمع متأخر');
      expect(readFileSync(folder+'learning-summary.md','utf8')).toContain('توقف islice عند 4 من 5 يبقي المولّد مفتوحًا داخل with');
      expect(readFileSync(folder+'rubric-evidence-'+slug+'.md','utf8')).toContain('لم يُفحص بعد');
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس هذا الملف'}).press('Enter');
      await expect(entry).toBeFocused();
      expect(await reader.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }
    expect(network).toEqual([]);
  }finally{await context.close();}
});
