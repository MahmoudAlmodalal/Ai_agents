import {expect,test} from '@playwright/test';
import {spawnSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {getTopicLearningContent} from '../src/lib/learningContent';

const slug='database-performance-engineering',route='/learn/'+slug,id='db-django-prefetch-filter-proof';
const title='مختبر Django: أضفت prefetch_related، ليش صار عدد الاستعلامات أكبر؟';

function run(source:string){
  return spawnSync('python3',['-s','-c','import django; assert django.VERSION[:2] == (5, 2)\n'+source],{
    env:{NODE_ENV:'test',PATH:process.env.PATH!,PYTHONPATH:process.env.AI_DJANGO_TEST_PATH!},encoding:'utf8',timeout:15000,
  });
}
function verifySyntax(source:string){
  const syntax=spawnSync('python3',['-I','-c','import ast,sys; ast.parse(sys.stdin.read())'],{input:source,env:{NODE_ENV:'test',PATH:process.env.PATH!},encoding:'utf8',timeout:5000});
  expect(syntax.status,syntax.stderr).toBe(0);
  expect(source).toContain('"NAME": ":memory:"');
}
function verifyRuntime(source:string){
  verifySyntax(source);
  const good=run(source);
  expect(good.status,good.stderr).toBe(0);
  expect(good.stderr).toBe('');
  expect(good.stdout.trim().split('\n')).toEqual([
    "1 groups: 2/3/2; exact same filtered rows",
    "3 groups: 4/5/2; exact same filtered rows",
    "all() after ordinary prefetch: 2 queries, WRONG rows for available-only view",
    "to_attr: filtered list 0 new queries; full relation still complete, 3 new queries",
    "after write: both cached views still CAM-1/CAM-2, 0 reads",
    "parent refresh: to_attr still old; ordinary relation reads CAM-2",
    "fresh filtered load: CAM-2; B/C empty, 2 reads; four rows intact",
    "isolated Django SQLite reads and one write; latency, PostgreSQL and API NOT RUN",
  ]);
  for(const [mutated,error] of [
    [source.replace('Equipment.objects.filter(available=True).order_by("code")','Equipment.objects.order_by("code")'), 'AssertionError'],
    [source.replace('return rows(filtered_categories(limit), lambda category: category.available_items)','return rows(filtered_categories(limit), lambda category: category.items.all())'), 'AssertionError'],
    [source.replace('base(limit).prefetch_related("items"),','base(limit),'), 'AssertionError'],
    [source.replace('Category.objects.order_by("code")[:limit]','Category.objects.order_by("-code")[:limit]'), 'AssertionError'],
    [source.replace('to_attr="available_items"','to_attr="other_items"'), 'AttributeError'],
    [source.replace('filter(code="CAM-1").update(available=False)','filter(code="CAM-2").update(available=False)'), 'AssertionError'],
    [source.replace('measure(lambda: rows(loaded, lambda category: category.available_items))\n    old_ordinary','measure(lambda: filtered_prefetch(3))\n    old_ordinary'), 'AssertionError'],
    [source.replace('measure(ordinary_a.refresh_from_db)','measure(lambda: None)'), 'AssertionError'],
    [source.replace('fresh, fresh_count = measure(lambda: filtered_prefetch(3))','fresh, fresh_count = measure(lambda: rows(loaded, lambda category: category.available_items))'), 'AssertionError'],
  ] as const){
    expect(mutated).not.toBe(source);
    const bad=run(mutated);
    expect(bad.status).not.toBe(0);
    expect(bad.stderr).toContain(error);
    expect(bad.stdout).not.toContain('isolated Django SQLite reads');
  }
}

for(const javaScriptEnabled of [true,false]){
  test('Django filtered prefetch measures exact rows and query count (scripts '+javaScriptEnabled+')',async({browser,baseURL})=>{
    const context=await browser.newContext({baseURL,javaScriptEnabled,viewport:{width:320,height:800}});
    try{
      const page=await context.newPage();
      await page.goto(route+'#'+id);
      const lab=page.getByRole('region',{name:title,exact:true});
      await expect(lab.getByRole('heading')).toBeFocused();
      const code=(await lab.locator('pre code').textContent())!;
      verifySyntax(code);
      const summary=lab.locator('summary');
      expect((await summary.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await summary.press('Enter');
      await expect(lab.getByRole('listitem')).toHaveCount(6);
      await expect(lab.locator('details')).toContainText('التحميل الكامل ثم filter يرفعها إلى 5');
      await expect(lab.locator('details')).toContainText('قراءة available_items لا تضيف استعلامًا');
      await expect(lab.locator('details')).toContainText('صفر استعلام لا يعني بيانات حديثة');
      await expect(lab.locator('details')).toContainText('فتظل القائمة القديمة حتى بعد تحديث الفئة');
      await expect(lab).toContainText('لا يقيس زمنًا أو ذاكرة أو حملًا أو SQL PostgreSQL');
      if(javaScriptEnabled){
        await context.grantPermissions(['clipboard-read','clipboard-write']);
        await lab.getByRole('button',{name:'نسخ مختبر تحميل العلاقات المفلترة'}).press('Enter');
        await expect.poll(()=>page.evaluate(()=>navigator.clipboard.readText())).toBe(code);
      }
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس الدرس'}).press('Enter');
      await expect(page.locator('#reader-example-index-link-'+id)).toBeFocused();
      await lab.getByRole('link',{name:'راجع الفرق بين تكرار قراءة QuerySet وإعادة الاستعلام'}).press('Enter');
      await expect(page).toHaveURL('/learn/django-backend#django-queryset-cache-proof');
      await expect(page.locator('#django-queryset-cache-proof')).toBeFocused();
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }finally{await context.close();}
  });
}

test('Django filtered prefetch source executes with the exact installed runtime',async({page})=>{
  test.skip(!process.env.AI_DJANGO_TEST_PATH,'Requires a separate Django 5.2 package directory.');
  await page.goto(route+'#'+id);
  verifyRuntime((await page.getByRole('region',{name:title,exact:true}).locator('pre code').textContent())!);
});

test('Django filtered prefetch is preserved by genuine saved lesson navigation',async({page,context})=>{
  await page.setViewportSize({width:320,height:800});
  await page.goto(route+'#'+id);
  const code=(await page.getByRole('region',{name:title,exact:true}).locator('pre code').textContent())!;
  await expect.poll(()=>page.evaluate(()=>Boolean(navigator.serviceWorker?.controller)),{timeout:20000}).toBe(true);
  await page.getByRole('button',{name:'حفظ للمطالعة بدون إنترنت',exact:true}).click();
  const saved=page.getByRole('button',{name:'إزالة النسخة المحفوظة بدون إنترنت',exact:true});
  const error=page.locator('[aria-label="أدوات قراءة الموضوع"]').getByRole('alert');
  await expect(saved.or(error)).toBeVisible({timeout:90000});
  if(await error.isVisible())throw Error('Save refused: '+await error.innerText());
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
  const offlineCode=(await lab.locator('pre code').textContent())!;
  expect(offlineCode).toBe(code);
  if(process.env.AI_DJANGO_TEST_PATH)verifyRuntime(offlineCode);
  await lab.locator('summary').press('Enter');
  await expect(lab.locator('details')).toContainText('قراءة available_items لا تضيف استعلامًا');
  await expect(lab.locator('details')).toContainText('صفر استعلام لا يعني بيانات حديثة');
  await expect(lab.locator('details')).toContainText('فتظل القائمة القديمة حتى بعد تحديث الفئة');
  await expect(fresh.locator('.learning-activities')).toHaveAttribute('data-offline-content-version',String(getTopicLearningContent(slug)!.contentVersion));
  expect(await fresh.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
});

test('both extracted archives preserve exact Django filtered prefetch source and blank rubric',async({page,browser},testInfo)=>{
  await page.goto(route+'#'+id);
  const source=(await page.getByRole('region',{name:title,exact:true}).locator('pre code').textContent())!;
  await page.goto('/dashboard');
  await expect(page.getByTestId('archive-readiness')).toContainText('الحزمتان جاهزتان للتجهيز',{timeout:30000});
  const context=await browser.newContext({offline:true,javaScriptEnabled:false,viewport:{width:320,height:800}});
  try{
    const reader=await context.newPage(),network:string[]=[];
    reader.on('request',req=>{if(/^https?:/.test(req.url()))network.push(req.url());});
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
      verifySyntax(code);
      if(process.env.AI_DJANGO_TEST_PATH)verifyRuntime(code);
      await lab.locator(':scope > details > summary').press('Enter');
      await expect(lab).toContainText('قراءة available_items لا تضيف استعلامًا');
      await expect(lab).toContainText('صفر استعلام لا يعني بيانات حديثة');
      expect(readFileSync(folder+'learning-summary.md','utf8')).toContain('قِس التحميل المسبق مع نفس شروط العلاقة');
      expect(readFileSync(folder+'rubric-evidence-'+slug+'.md','utf8')).toContain('لم يُفحص بعد');
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس هذا الملف'}).press('Enter');
      await expect(entry).toBeFocused();
      expect(await reader.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }
    expect(network).toEqual([]);
  }finally{await context.close();}
});
