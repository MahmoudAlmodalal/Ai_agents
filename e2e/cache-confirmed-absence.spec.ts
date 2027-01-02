import { expect,test } from '@playwright/test';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { getTopicLearningContent } from '../src/lib/learningContent';

const slug='redis-optional-infrastructure', route='/learn/'+slug;
const id='cache-confirmed-absence-proof';
const title='مختبر Cache: المفتاح غائب، ولا العنصر مش موجود، ولا المصدر تعطل؟';
const filterId='cache-filter-key-proof';
const filterTitle='مختبر: نفس رابط القائمة، لكن الفلتر مختلف';
function verifyFilter(source:string){
  const result=run(source);
  expect(result.status,result.stderr).toBe(0);
  expect(result.stderr).toBe('');
  expect(result.stdout.trim().split('\n')).toEqual([
    "path-only: ([('E-1', 'E-3'), ('E-1', 'E-3'), ('E-1', 'E-3')], 1)",
    "with-status: ([('E-1', 'E-3'), ('E-2',), ('E-1', 'E-3')], 2)",
    "raw query: valid results, 5 reads, 5 keys",
    "status only: desc returned ('E-1', 'E-3') instead of ('E-3', 'E-1')",
    "effective query: [('ok', ('E-1', 'E-3')), ('ok', ('E-1', 'E-3')), ('ok', ('E-1', 'E-3')), ('ok', ('E-3', 'E-1')), ('ok', ('E-2',)), ('ok', ('E-3', 'E-1'))] 3 reads, 3 keys",
    "invalid: [('repeated-field', None), ('unknown-field', None), ('invalid-value', None)] no additional reads or keys",
    "no page: page 2 size 2 returned ('E-1', 'E-3') instead of ('E-4', 'E-5')",
    "no size: page 2 size 1 returned ('E-4', 'E-5') instead of ('E-3',)",
    "complete pages: [('E-1', 'E-3'), ('E-4', 'E-5'), ('E-3',), ('E-4', 'E-5'), (), ()] 4 reads, 4 keys; empty hit",
    "Redis, DB, authorization and latency NOT RUN",
  ]);
  for (const [before, after] of [
    ['("/equipment", status)', '"/equipment"'],
    ['normalized = trial_queries(lambda pairs, effective: ("/equipment", effective))',
     'normalized = trial_queries(lambda pairs, effective: ("/equipment", effective[0]))'],
    ['normalized = trial_queries(lambda pairs, effective: ("/equipment", effective))',
     'normalized = trial_queries(lambda pairs, effective: ("/equipment", pairs))'],
    ['if name not in ("status", "sort"):', 'if False:'],
    ['if name in fields:', 'if False:'],
    ['if status not in source or order not in ("asc", "desc"):', 'if status not in source:'],
    ['reverse=order == "desc"', 'reverse=False'],
    ['fields.get("sort", "asc")','fields.get("sort", "desc")'],
    ['complete = trial_pages(lambda page, size: ("/equipment", "available", "asc", page, size))','complete = trial_pages(lambda page, size: ("/equipment", "available", "asc", page))'],
    ['complete = trial_pages(lambda page, size: ("/equipment", "available", "asc", page, size))','complete = trial_pages(lambda page, size: ("/equipment", "available", "asc", size))'],
    ['if key not in cache:\n            reads += 1\n            start =','if not cache.get(key):\n            reads += 1\n            start ='],
  ]){
    const bad=source.replace(before,after);
    expect(bad).not.toBe(source);
    const mutated=run(bad);
    expect(mutated.status).not.toBe(0);
    expect(mutated.stderr).toContain('AssertionError');
  }
}

const run=(source:string)=>spawnSync('python3',['-I','-c',source],{
  env:{NODE_ENV:'test',PATH:process.env.PATH!},encoding:'utf8',timeout:5000,
});
function verify(source:string){
  const actual=run(source);
  expect(actual.status,actual.stderr).toBe(0);
  expect(actual.stderr).toBe('');
  expect(actual.stdout.trim().split('\n')).toEqual([
    'A: valid zero, then positive-cache hit; expiry=60',
    'B: cached absence after create, expires at 7, then found 3',
    'C: invalidate confirmed absence on create; found 4',
    'D: source failure unknown, never cached; recovery found 2',
    'E: expired absence + source failure is unknown; recovery found 5',
    'F: deleted but cached found 7 until 79; then confirmed absence',
    'G: invalidate on committed delete; source confirms absence, F untouched',
    'H: cache read failure bypasses; source found 6; recovered cache hit',
    'I: source confirmed absence; cache write failed; next read found 8',
    'J: both fail unknown; source recovers absent; cache recovers then hit',
    'exact source reads=21; cache errors=4; hits do not extend TTL',
    'Simulated clock and source only; Redis, real DB and latency NOT RUN',
  ]);
  for(const [before,after,diagnostic] of [
    ['if key in source:', 'if source.get(key):','AssertionError'],
    ['if now < expires:', 'if now <= expires:', 'AssertionError'],
    ['ttl = 5 if outcome[0] == ABSENT else 60','ttl = 60','AssertionError'],
    ['return "source", UNKNOWN, None','return "source", ABSENT, None','AssertionError'],
    ['cache.pop(key, None)','pass','AssertionError'],
    ['del cache[key]','pass','AssertionError'],
    ['cache.pop(key, None)  # Invalidate only the affected key.','pass','AssertionError'],
    ['cache.pop(key, None)  # Invalidate only the affected key.','cache.clear()',"KeyError: 'F'"],
    ['entry = read_cache(key)','entry = cache.get(key)','AssertionError'],
    ['write_cache(key, (now + ttl, outcome))','cache[key] = (now + ttl, outcome)','AssertionError'],
    ['outcome = (UNKNOWN, None)','outcome = (ABSENT, None)','AssertionError'],
  ]){
    const mutation=source.replace(before,after);
    expect(mutation).not.toBe(source);
    const failed=run(mutation);
    expect(failed.status).not.toBe(0);
    expect(failed.stderr).toContain(diagnostic);
  }
}

for(const javaScriptEnabled of [true,false]){
  test('actual cache confirmed absence separates missing key zero and source failure scripts '+javaScriptEnabled, async({browser,baseURL})=>{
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
      await expect(lab.locator('details')).toContainText('الكمية 0 قيمة موجودة');
      await expect(lab.locator('details')).toContainText('لا نعيد الغياب المنتهي');
      await expect(lab).toContainText('الإبطال نفسه ليس دليل حذف');
      await expect(lab.locator('details')).toContainText('تجاوز المخبأ ليس hit ولا غيابًا');
      await expect(lab.locator('details')).toContainText('لا ندّعي أنه مخزّن');
      await expect(lab.locator('details')).toContainText('21 قراءة للمصدر وأربعة أخطاء مخبأ مصطنعة');

      await expect(lab).toContainText('لا فحص Redis');
      if(javaScriptEnabled){
        await context.grantPermissions(['clipboard-read','clipboard-write']);
        await lab.getByRole('button',{name:'نسخ مختبر الغياب المؤكد في المخبأ'}).press('Enter');
        await expect.poll(()=>page.evaluate(()=>navigator.clipboard.readText())).toBe(source);
      }
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس الدرس'}).press('Enter');
      await expect(page.locator('#reader-example-index-link-'+id)).toBeFocused();
      await lab.getByRole('link',{name:'التداخل مع الإبطال وإعادة الملء المتأخر'}).press('Enter');
      await expect(page.locator('#cache-late-refill-proof')).toBeFocused();
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }finally{await context.close();}
  });
}

for(const javaScriptEnabled of [true,false]){
  test('cache key separates actual filtered results from lower source-read counts scripts '+javaScriptEnabled,async({browser,baseURL})=>{
    const context=await browser.newContext({baseURL,javaScriptEnabled,viewport:{width:320,height:800}});
    try{
      const page=await context.newPage();
      await page.goto(route+'#'+filterId);
      const example=page.getByRole('region',{name:filterTitle,exact:true});
      await expect(example.getByRole('heading')).toBeFocused();
      const code=(await example.locator('pre code').textContent())!;
      verifyFilter(code);
      const summary=example.locator('summary');
      await expect(example.getByRole('list')).toBeHidden();
      await summary.press('Enter');
      await expect(example.getByRole('list')).toContainText('هذه نتيجة غير صحيحة، لا نجاح للأداء');
      await expect(example.getByRole('list')).toContainText('قراءتان للمصدر');
      await expect(example).toContainText('قبل البحث في المخبأ');
      await expect(example.getByRole('list')).toContainText('5 قراءات و5 مفاتيح');
      await expect(example.getByRole('list')).toContainText('تساوي مجموعة المعرّفات لا يثبت صحة ترتيب القائمة');
      await expect(example.getByRole('list')).toContainText('بثلاث قراءات وثلاثة مفاتيح');
      await expect(example.getByRole('list')).toContainText('لا تضيف قراءة مصدر أو مفتاحًا');
      await expect(example.getByRole('list')).toContainText('الصفحة 3 بحجم 2 فارغة');
      await expect(example.getByRole('list')).toContainText('hit بلا قراءة إضافية');
      if(javaScriptEnabled){
        await context.grantPermissions(['clipboard-read','clipboard-write']);
        await example.getByRole('button',{name:'نسخ مختبر مفتاح الفلتر'}).press('Enter');
        await expect.poll(()=>page.evaluate(()=>navigator.clipboard.readText())).toBe(code);
      }
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
      await page.evaluate(()=>document.documentElement.style.fontSize='32px');
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
      const auth=example.getByRole('link',{name:'جرّب مثال المخبأ عند تغيّر صلاحية المستخدم'});
      expect((await auth.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await auth.press('Enter');
      await expect(page).toHaveURL('/learn/auth-permissions#auth-cache-scope-proof');
      await expect(page.locator('#auth-cache-scope-proof')).toBeFocused();
    }finally{await context.close();}
  });
}

test('genuine saved Redis lesson keeps confirmed absence sample and authoritative version offline',async({page,context})=>{
  await page.setViewportSize({width:320,height:800});
  await page.goto(route+'#'+id);
  const source=(await page.getByRole('region',{name:title,exact:true}).locator('pre code').textContent())!;
  const filterSource=(await page.getByRole('region',{name:filterTitle,exact:true}).locator('pre code').textContent())!;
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
  await expect(lab.locator('details')).toContainText('لا نعيد الغياب المنتهي');
      await expect(lab).toContainText('الإبطال نفسه ليس دليل حذف');
  await expect(fresh.locator('.learning-activities')).toHaveAttribute('data-offline-content-version',String(getTopicLearningContent(slug)!.contentVersion));
  await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس الدرس'}).press('Enter');
  await fresh.locator('#reader-example-index-link-'+filterId).press('Enter');
  const filter=fresh.getByRole('region',{name:filterTitle,exact:true});
  await expect(filter.getByRole('heading')).toBeFocused();
  expect(await filter.locator('pre code').textContent()).toBe(filterSource);
  verifyFilter(filterSource);

  expect(await fresh.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
});

test('both extracted archives preserve cache confirmed absence source, example and blank rubric',async({page,browser},testInfo)=>{
  await page.goto(route+'#'+id);
  const source=(await page.getByRole('region',{name:title,exact:true}).locator('pre code').textContent())!;
  const filterSource=(await page.getByRole('region',{name:filterTitle,exact:true}).locator('pre code').textContent())!;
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
      await expect(lab).toContainText('لا نعيد الغياب المنتهي');
      expect(readFileSync(folder+'learning-summary.md','utf8')).toContain('مختبر الغياب المؤكد في المخبأ');
      expect(readFileSync(folder+'rubric-evidence-'+slug+'.md','utf8')).toContain('لم يُفحص بعد');
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس هذا الملف'}).press('Enter');
      await expect(entry).toBeFocused();
      const filterEntry=reader.locator('#archive-example-link-'+filterId);
      await filterEntry.press('Enter');
      const filter=reader.getByRole('region',{name:filterTitle,exact:true});
      await expect(filter.getByRole('heading')).toBeFocused();
      expect(await filter.locator('pre code').textContent()).toBe(filterSource);
      verifyFilter(filterSource);
      const summary=readFileSync(folder+'learning-summary.md','utf8');
      expect(summary).toContain('مفتاح المخبأ حسب عوامل الرد');
      expect(summary).toContain('3 قراءات ومفاتيح مقابل 5');
      expect(summary).toContain('تُرفض قبل البحث ولا تضيف قراءات أو مفاتيح');
      expect(summary).toContain('حذف رقم الصفحة أو حجمها يعيد معرّفات خاطئة');
      const auth=filter.getByRole('link',{name:'جرّب مثال المخبأ عند تغيّر صلاحية المستخدم'});
      await expect(auth).toHaveAttribute('href','../auth-permissions/lesson.html#auth-cache-scope-proof');
      await auth.press('Enter');
      await expect(reader).toHaveURL(pathToFileURL(root+'/course/topics/auth-permissions/lesson.html').href+'#auth-cache-scope-proof');
      await expect(reader.locator('#auth-cache-scope-proof')).toBeVisible();
      expect(await reader.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }
    expect(network).toEqual([]);
  }finally{await context.close();}
});
