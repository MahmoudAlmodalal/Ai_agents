import {expect,test} from '@playwright/test';
import {spawnSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {getTopicLearningContent} from '../src/lib/learningContent';

const slug='django-backend',route='/learn/'+slug,id='django-delete-policy-proof';
const title='مختبر Django: هل on_delete يساوي سياسة الحذف في SQL؟';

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
    "database actions: ['NO ACTION', 'NO ACTION']",
    "raw inside atomic: (['B', 'C'], [(1, 'A'), (2, 'B'), (3, 'C')], [(1, 'B')])",
    "raw commit rejected; restored: (['A', 'B', 'C'], [(1, 'A'), (2, 'B'), (3, 'C')], [(1, 'B')])",
    "ORM PROTECT; unchanged: (['A', 'B', 'C'], [(1, 'A'), (2, 'B'), (3, 'C')], [(1, 'B')])",
    "ORM CASCADE: (['B', 'C'], [(2, 'B'), (3, 'C')], [(1, 'B')])",
    "Django 5.2 SQLite fixture; production deletion policy NOT RUN",
  ]);
  for(const mutated of [
    source.replace('Equipment.objects.filter(pk="A").delete()', 'Equipment.objects.filter(pk="C").delete()'),
    source.replace('on_delete=models.PROTECT','on_delete=models.CASCADE'),
    source.replace('["A"])\n                affected','["C"])\n                affected'),
    source.replace('affected = cursor.rowcount','affected = 0'),
    source.replace('after_protect = snapshot()', 'Draft.objects.filter(pk=2).delete()\n    after_protect = snapshot()'),
    source.replace('final = snapshot()', 'Draft.objects.filter(pk=3).delete()\n    final = snapshot()'),
  ]){
    expect(mutated).not.toBe(source);
    const bad=run(mutated);
    expect(bad.status).not.toBe(0);
    expect(bad.stderr).toContain('AssertionError');
    expect(bad.stdout).not.toContain('Django 5.2 SQLite fixture; production deletion policy NOT RUN');
  }
}

for(const javaScriptEnabled of [true,false]){
  test('Django model deletion policy versus SQL constraint (scripts '+javaScriptEnabled+')',async({browser,baseURL})=>{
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
      await expect(lab.getByRole('listitem')).toHaveCount(4);
      await expect(lab.locator('details')).toContainText('NO ACTION للعلاقتين');
      await expect(lab.locator('details')).toContainText('القيد المؤجل يرفض الالتزام');
      await expect(lab.locator('details')).toContainText('حذف B يرفع ProtectedError');
      await expect(lab.locator('details')).toContainText('لا تُسجّل rowcount=1 كحذف ملتزم');
      await expect(lab.locator('details')).toContainText('تبقى B وC والمسودتان 2 و3 وإيصال B');
      await expect(lab).toContainText('لا يعتبر هذا إثباتًا لصلاحية الحذف');
      if(javaScriptEnabled){
        await context.grantPermissions(['clipboard-read','clipboard-write']);
        await lab.getByRole('button',{name:'نسخ مختبر سياسة الحذف في Django'}).press('Enter');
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

test('Django delete policy source executes with the exact installed runtime',async({page})=>{
  test.skip(!process.env.AI_DJANGO_TEST_PATH,'Requires a separate Django 5.2 package directory.');
  await page.goto(route+'#'+id);
  verify((await page.getByRole('region',{name:title,exact:true}).locator('pre code').textContent())!);
});

test('Django delete policy is preserved by genuine saved lesson navigation',async({page,context})=>{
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
  const actual=(await lab.locator('pre code').textContent())!;expect(actual).toBe(code);verify(actual);
  await lab.locator('summary').press('Enter');
  await expect(lab.locator('details')).toContainText('القيد المؤجل يرفض الالتزام');
  await expect(lab.locator('details')).toContainText('حذف B يرفع ProtectedError');
  await expect(lab.locator('details')).toContainText('لا تُسجّل rowcount=1 كحذف ملتزم');
  await expect(lab.locator('details')).toContainText('تبقى B وC والمسودتان 2 و3 وإيصال B');
  await expect(fresh.locator('.learning-activities')).toHaveAttribute('data-offline-content-version',String(getTopicLearningContent(slug)!.contentVersion));
  expect(await fresh.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
});

test('both extracted archives preserve exact Django delete policy source and blank rubric',async({page,browser},testInfo)=>{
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
      await expect(lab).toContainText('القيد المؤجل يرفض الالتزام');
      await expect(lab).toContainText('حذف B يرفع ProtectedError');
      await expect(lab).toContainText('لا تُسجّل rowcount=1 كحذف ملتزم');
      await expect(lab).toContainText('تبقى B وC والمسودتان 2 و3 وإيصال B');
      expect(readFileSync(folder+'learning-summary.md','utf8')).toContain('سياسة حذف ORM لا تعني إجراء SQL مماثلًا');
      expect(readFileSync(folder+'learning-summary.md','utf8')).toContain('حذف A الخام داخل atomic يؤثر بصف واحد');
      expect(readFileSync(folder+'learning-summary.md','utf8')).toContain('حذف B عبر ORM يرفع ProtectedError');
      expect(readFileSync(folder+'rubric-evidence-'+slug+'.md','utf8')).toContain('لم يُفحص بعد');
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس هذا الملف'}).press('Enter');
      await expect(entry).toBeFocused();
      expect(await reader.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }
    expect(network).toEqual([]);
  }finally{await context.close();}
});

test('Django delete policy filename reaches exact authored example in both search directories',async({page})=>{
  await page.setViewportSize({width:320,height:800});
  for(const [url,label,selector] of [
    ['/learn/examples','بحث أمثلة وأقسام الشرح','a[data-example-result]'],
    ['/learn/training-files','بحث أسماء ملفات التدريب','a[data-training-code-result]'],
  ] as const){
    await page.goto(url);
    const search=page.getByRole('search',{name:label});
    const field=search.getByRole('searchbox');
    await field.fill('django_delete_policy_lab.py');
    const link=search.locator(selector);
    await expect(link).toHaveCount(1);
    await expect(link).toHaveAttribute('href',route+'#'+id);
    await expect(link).not.toHaveAttribute('download');
    await field.press('Enter');
    await expect(link).toBeFocused();
    await link.press('Enter');
    await expect(page).toHaveURL(route+'#'+id);
    await expect(page.locator('#'+id)).toBeFocused();
  }
});
