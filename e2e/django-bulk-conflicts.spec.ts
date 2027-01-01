import {expect,test} from '@playwright/test';
import {spawnSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {getTopicLearningContent} from '../src/lib/learningContent';

const slug='django-backend',route='/learn/'+slug,id='django-bulk-conflicts-proof';
const title='مختبر Django: رجعت ثلاثة كائنات من الدفعة، هل انحفظت كلها؟';

function run(source:string){
  return spawnSync('python3',['-s','-c','import django; assert django.VERSION[:2] == (5, 2)\n'+source],{
    env:{NODE_ENV:'test',PATH:process.env.PATH!,PYTHONPATH:process.env.AI_DJANGO_TEST_PATH!},encoding:'utf8',timeout:15000,
  });
}
function verify(source:string){
  const syntax=spawnSync('python3',['-I','-c','import ast,sys; ast.parse(sys.stdin.read())'],{input:source,env:{NODE_ENV:'test',PATH:process.env.PATH!},encoding:'utf8',timeout:5000});
  expect(syntax.status,syntax.stderr).toBe(0);
  expect(source).toContain('"NAME": ":memory:"');
  if(!process.env.AI_DJANGO_TEST_PATH)return;
  const good=run(source);
  expect(good.status,good.stderr).toBe(0);
  expect(good.stdout.trim().split('\n')).toEqual([
    'strict: duplicate rejects batch; A=2; B and C absent',
    'strict C: check constraint rejected',
    'ignore: returned 3 objects without PKs; stored A=2, B=5',
    'C absent; A old value; only B newly stored',
    'duplicate one batch: count=1; A=7 B=5',
    'duplicate two batches: count=2; A=8 B=5',
    'missing PK: count=1; A=7 B=5; missing row absent',
    'distinct existing PKs: count=2; A=7 B=8',
    'same values: count=2; stored quantities unchanged',
    'one call: statements=ok,rejected; A=2 B=5; inputs=7,-1',
    'separate calls: first count=1; second rejected; A=7 B=5',
    'outer atomic: first count=1; second rejected; A=2 B=5',
    'Django 5.2 SQLite fixture; PostgreSQL, API and concurrency NOT RUN',
  ]);
  for(const [mutated,error] of [
    [source.replace('ignore_conflicts=True','ignore_conflicts=False'),'IntegrityError'],
    [source.replace('max_length=20, unique=True','max_length=20'),'check actual rows'],
    [source.replace('condition=models.Q(quantity__gte=0)','condition=models.Q(quantity__gte=-1)'),'quantity constraint missing'],
    [source.replace('Entry(ref="B", quantity=5)','Entry(ref="B", quantity=6)'),'check actual rows'],
    [source.replace('updates(a.pk), ["quantity"], batch_size=2','updates(a.pk), ["quantity"], batch_size=1'),'AssertionError'],
    [source.replace('updates(a.pk), ["quantity"], batch_size=1','updates(a.pk), ["quantity"], batch_size=2'),'AssertionError'],
    [source.replace('missing_pk = 9999','missing_pk = b.pk'),'AssertionError'],
    [source.replace('updates(b.pk), ["quantity"], batch_size=2','updates(a.pk), ["quantity"], batch_size=2'),'AssertionError'],
    [source.replace('Entry.objects.bulk_update(items, ["quantity"], batch_size=1)','Entry.objects.bulk_update(items, ["quantity"], batch_size=2)'),'statement outcomes'],
    [source.replace('Entry.objects.bulk_update(items, ["quantity"], batch_size=1)','Entry.objects.bulk_update(items[:1], ["quantity"]); Entry.objects.bulk_update(items[1:], ["quantity"])'),'one call rolled back'],
    [source.replace('with transaction.atomic():','if True:'),'outer rollback'],
    [source.replace('Entry(pk=a.pk, quantity=2), Entry(pk=b.pk, quantity=5)','Entry(pk=a.pk, quantity=3), Entry(pk=b.pk, quantity=5)'),'same values'],
  ] as const){
    expect(mutated).not.toBe(source);
    const bad=run(mutated);
    expect(bad.status).not.toBe(0);
    expect(bad.stderr).toContain(error);
    expect(bad.stdout).not.toContain('Django 5.2 SQLite fixture; PostgreSQL');
  }
}

for(const javaScriptEnabled of [true,false]){
  test('Django bulk_create distinguishes returned objects and confirmed stored rows (scripts '+javaScriptEnabled+')',async({browser,baseURL})=>{
    const context=await browser.newContext({baseURL,javaScriptEnabled,viewport:{width:320,height:800}});
    try{
      const page=await context.newPage();
      await page.goto(route+'#'+id);
      const lab=page.getByRole('region',{name:title,exact:true});
      await expect(lab.getByRole('heading')).toBeFocused();
      const code=(await lab.locator('pre code').textContent())!;
      verify(code);
      const summary=lab.locator('summary');
      expect((await summary.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await summary.press('Enter');
      await expect(lab.getByRole('listitem')).toHaveCount(9);
      await expect(lab.locator('details')).toContainText('لا تعتبر طول القائمة عدد الصفوف الجديدة');
      await expect(lab.locator('details')).toContainText('القراءة الفعلية تعيد A=2 وB=5 فقط');
      await expect(lab).toContainText('لا ترحيل PostgreSQL');
      await expect(lab.locator('details')).toContainText('نفس العدد 2 لا يثبت تحديث هويتين مختلفتين');
      await expect(lab.locator('details')).toContainText('القراءة تؤكد القيم لم تتغير');
      await expect(lab.locator('details')).toContainText('حجم الدفعة لا يحدد وحده حد المعاملة');
      if(javaScriptEnabled){
        await context.grantPermissions(['clipboard-read','clipboard-write']);
        await lab.getByRole('button',{name:'نسخ مختبر تجاهل تعارض الدفعة'}).press('Enter');
        await expect.poll(()=>page.evaluate(()=>navigator.clipboard.readText())).toBe(code);
      }
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس الدرس'}).press('Enter');
      await expect(page.locator('#reader-example-index-link-'+id)).toBeFocused();
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
      await page.evaluate(()=>document.documentElement.style.fontSize='32px');
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }finally{await context.close();}
  });
}

test('Django bulk conflict source executes with the exact installed runtime',async({page})=>{
  test.skip(!process.env.AI_DJANGO_TEST_PATH,'Requires a separate Django 5.2 package directory.');
  await page.goto(route+'#'+id);
  verify((await page.getByRole('region',{name:title,exact:true}).locator('pre code').textContent())!);
});

test('Django bulk conflict is preserved by genuine saved lesson navigation',async({page,context})=>{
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
  expect(await lab.locator('pre code').textContent()).toBe(code);
  await lab.locator('summary').press('Enter');
  await expect(lab.locator('details')).toContainText('القراءة الفعلية تعيد A=2 وB=5 فقط');
  await expect(lab.locator('details')).toContainText('حجم الدفعة لا يحدد وحده حد المعاملة');
  verify(code);
  await expect(fresh.locator('.learning-activities')).toHaveAttribute('data-offline-content-version',String(getTopicLearningContent(slug)!.contentVersion));
  expect(await fresh.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
});

test('both extracted archives preserve exact Django bulk conflict source and blank rubric',async({page,browser},testInfo)=>{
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
      verify(code);
      await lab.locator(':scope > details > summary').press('Enter');
      await expect(lab).toContainText('القراءة الفعلية تعيد A=2 وB=5 فقط');
      expect(readFileSync(folder+'learning-summary.md','utf8')).toContain('العدد 2 نفسه لا يعني صفين مختلفين');
      expect(readFileSync(folder+'rubric-evidence-'+slug+'.md','utf8')).toContain('لم يُفحص بعد');
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس هذا الملف'}).press('Enter');
      await expect(entry).toBeFocused();
      expect(await reader.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }
    expect(network).toEqual([]);
  }finally{await context.close();}
});
