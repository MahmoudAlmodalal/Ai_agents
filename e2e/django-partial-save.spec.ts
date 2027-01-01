import {expect,test} from '@playwright/test';
import {spawnSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {getTopicLearningContent} from '../src/lib/learningContent';

const slug='django-backend',route='/learn/'+slug,id='django-partial-save-proof';
const title='مختبر Django: هل حفظ العنوان يحفظ الحقل المشتق معه؟';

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
    "created: Camera / camera / True",
    "full save: Mic / mic / True",
    "partial save: object tripod, stored mic, listed True",
    "explicit fields: Tripod / tripod / True",
    "query update: 1 matched, no save or signal, stored tripod",
    "explicit query update: Light / light; second row unchanged",
    "partial fields: Shelf saved; updated_at remains T0",
    "explicit timestamp field: Lamp saved; updated_at T2",
    "query update at T3: Book saved; updated_at remains T2",
    "query explicit timestamp: updated_at T3; second row unchanged",
    "empty fields: override ran, signal delta=0, SQL=0",
    "empty fields: object Draft/draft, stored Book/book, time T3",
    "unread ['lookup_key', 'title'] ('Case', 'case', False)",
    "read ['listed', 'lookup_key', 'title'] ('Case', 'case', True)",
    "explicit ['lookup_key', 'title'] ('Case', 'case', False)",
  ]);
  for(const mutated of [
    source.replace('self.lookup_key = self.title.lower()','self.lookup_key = self.title'),
    source.replace('item.save(update_fields=["title"])','item.save()'),
    source.replace('item.save(update_fields=["title", "lookup_key"])','item.save(update_fields=["title"])'),
    source.replace('matched = target.update(title="Light")','item.title = "Light"\nitem.save()\nmatched = 1'),
    source.replace('matched = target.update(title="Light", lookup_key="light")','matched = Equipment.objects.update(title="Light", lookup_key="light")'),
    source.replace('item.title = "Shelf"\n    item.save(update_fields=["title", "lookup_key"])','item.title = "Shelf"\n    item.save(update_fields=["title", "lookup_key", "updated_at"])'),
    source.replace('item.save(update_fields=["title", "lookup_key", "updated_at"])','item.save(update_fields=["title", "lookup_key"])'),
    source.replace('target.update(title="Book", lookup_key="book", updated_at=fixed(3))','target.update(title="Book", lookup_key="book")'),
    source.replace('result = item.save(update_fields=[])','result = item.save()'),
    source.replace('result = item.save(update_fields=[])','result = None'),
    source.replace('result = item.save(update_fields=[])','result = item.save(update_fields=["title"])'),
    source.replace('if mode != "unread":', 'if True:'),
    source.replace('delayed.save(update_fields=["title", "lookup_key"])', 'delayed.save()'),
    source.replace('            delayed.save()','            delayed.save(update_fields=["title", "lookup_key"])'),
  ]){
    expect(mutated).not.toBe(source);
    const bad=run(mutated);
    expect(bad.status).not.toBe(0);
    expect(bad.stderr).toContain('AssertionError');
    expect(bad.stdout).not.toContain("explicit ['lookup_key', 'title'] ('Case', 'case', False)");
  }
}

for(const javaScriptEnabled of [true,false]){
  test('Django partial save distinguishes instance values from stored fields (scripts '+javaScriptEnabled+')',async({browser,baseURL})=>{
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
      await expect(lab.getByRole('listitem')).toHaveCount(7);
      await expect(lab.locator('details')).toContainText('لكن القيمة المقروءة من الجدول لا تزال');
      await expect(lab.locator('details')).toContainText('ولم تحصل استدعاءات حفظ');
      await expect(lab.locator('details')).toContainText('الوقت يبقى T2');
      await expect(lab.locator('details')).toContainText('لا يصدر SQL داخل الاستدعاء');
      await expect(lab.locator('details')).toContainText('مجرد القراءة قد توسّع حقول الحفظ');
      await expect(lab).toContainText('لم نختبر PostgreSQL');
      if(javaScriptEnabled){
        await context.grantPermissions(['clipboard-read','clipboard-write']);
        await lab.getByRole('button',{name:'نسخ مختبر حفظ الحقول في Django'}).press('Enter');
        await expect.poll(()=>page.evaluate(()=>navigator.clipboard.readText())).toBe(code);
      }
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس الدرس'}).press('Enter');
      await expect(page.locator('#reader-example-index-link-'+id)).toBeFocused();
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
      await page.evaluate(()=>{document.documentElement.style.fontSize='32px';});
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }finally{await context.close();}
  });
}

test('Django partial save source executes with the exact installed runtime',async({page})=>{
  test.skip(!process.env.AI_DJANGO_TEST_PATH,'Requires a separate Django 5.2 package directory.');
  await page.goto(route+'#'+id);
  verify((await page.getByRole('region',{name:title,exact:true}).locator('pre code').textContent())!);
});

test('Django partial save is preserved by genuine saved lesson navigation',async({page,context})=>{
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
  await expect(lab.locator('details')).toContainText('خيار العرض يبقى true');
  await expect(lab.locator('details')).toContainText('الوقت يبقى T2');
  await expect(lab.locator('details')).toContainText('لا يصدر SQL داخل الاستدعاء');
  await expect(lab.locator('details')).toContainText('مجرد القراءة قد توسّع حقول الحفظ');
  if(process.env.AI_DJANGO_TEST_PATH){
    const fixture=run((await lab.locator('pre code').textContent())!);
    expect(fixture.status,fixture.stderr).toBe(0);
    expect(fixture.stdout).toContain('query explicit timestamp: updated_at T3; second row unchanged');
    expect(fixture.stdout).toContain('empty fields: object Draft/draft, stored Book/book, time T3');
    expect(fixture.stdout).toContain("explicit ['lookup_key', 'title'] ('Case', 'case', False)");
  }
  await expect(fresh.locator('.learning-activities')).toHaveAttribute('data-offline-content-version',String(getTopicLearningContent(slug)!.contentVersion));
  expect(await fresh.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
});

test('both extracted archives preserve exact Django partial save source and blank rubric',async({page,browser},testInfo)=>{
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
      await expect(lab).toContainText('خيار العرض يبقى true');
      await expect(lab).toContainText('الوقت يبقى T2');
      await expect(lab).toContainText('لا يصدر SQL داخل الاستدعاء');
      await expect(lab).toContainText('مجرد القراءة قد توسّع حقول الحفظ');
      expect(readFileSync(folder+'learning-summary.md','utf8')).toContain('الحقل المشتق داخل كائن Python');
      expect(readFileSync(folder+'learning-summary.md','utf8')).toContain('يظل auto_now في الحقل المستبعد عند T0');
      expect(readFileSync(folder+'rubric-evidence-'+slug+'.md','utf8')).toContain('لم يُفحص بعد');
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس هذا الملف'}).press('Enter');
      await expect(entry).toBeFocused();
      expect(await reader.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }
    expect(network).toEqual([]);
  }finally{await context.close();}
});
