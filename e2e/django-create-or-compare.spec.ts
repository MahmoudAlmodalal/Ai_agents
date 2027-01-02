import {expect,test} from '@playwright/test';
import {spawnSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {getTopicLearningContent} from '../src/lib/learningContent';

const slug='django-backend',route='/learn/'+slug,id='django-create-or-compare-proof';
const title='مختبر Django: رجع get_or_create بدون خطأ، هل تغيّرت الكمية؟';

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
    'first: CREATED, A/R1=2',
    'repeat: SAME; changed input: CONFLICT; A/R1 still 2',
    'defaults are not updates: created=False, stored=2',
    'quantity in lookup: duplicate rejected; original remains',
    'same ref in another team: new row, B/R1=5',
    'explicit update: created=False, A/R1=3; B/R1 unchanged',
    'callable defaults: existing skipped; C/R2 created=6; replay skipped',
    'create_defaults and defaults: D/R3 created=4, updated=9; separate calls',
    'outer rollback: callable ran; created row absent; on_commit not called',
    'outer commit: E/R4=8; five exact rows; one on_commit marker',
    'SQLite fixture; permissions, concurrency, API and PostgreSQL NOT RUN',
  ]);
  for(const mutated of [
    source.replace('if obj.quantity == quantity:', 'if True:'),
    source.replace('obj, created = Entry.objects.get_or_create(\n        team=team', 'obj, created = Entry.objects.update_or_create(\n        team=team'),
    source.replace('constraints = [\n            models.UniqueConstraint(\n                fields=["team", "ref"], name="unique_team_ref"\n            )\n        ]','constraints = []'),
    source.replace('team=team, ref=ref, defaults={"quantity": quantity}', 'ref=ref, defaults={"team": team, "quantity": quantity}'),
    source.replace('obj, created = Entry.objects.update_or_create(\n        team="A"', 'obj, created = Entry.objects.get_or_create(\n        team="A"'),
    source.replace('team="C", ref="R2", defaults={"quantity": record("get-repeat", 8)}','team="C", ref="R2", defaults={"quantity": record("get-repeat", 8)()}'),
    source.replace('create_defaults={"quantity": record("create", 4)}','create_defaults={"quantity": record("wrong-create", 9)}'),
    source.replace('transaction.on_commit(lambda: committed.append("rolled"))','committed.append("rolled")'),
    source.replace('transaction.on_commit(lambda: committed.append("E/R4"))','pass'),

  ]){
    expect(mutated).not.toBe(source);
    const bad=run(mutated);
    expect(bad.status).not.toBe(0);
    expect(bad.stderr).toContain('AssertionError');
    expect(bad.stdout).not.toContain('SQLite fixture; permissions');
  }
}

for(const javaScriptEnabled of [true,false]){
  test('Django get_or_create distinguishes identity, replay and explicit update (scripts '+javaScriptEnabled+')',async({browser,baseURL})=>{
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
      await expect(lab.getByRole('listitem')).toHaveCount(6);
      await expect(lab.locator('details')).toContainText('created=False لا يثبت توافق البيانات الجديدة');
      await expect(lab.locator('details')).toContainText('نفس العلامة تحمل معنى مختلفًا');
      await expect(lab.locator('details')).toContainText('استدعاء الدالة ليس التزامًا');
      await expect(lab.locator('details')).toContainText('علامة الدالة في قائمة Python تبقى');
      await expect(lab).toContainText('أو ترحيل PostgreSQL');
      if(javaScriptEnabled){
        await context.grantPermissions(['clipboard-read','clipboard-write']);
        await lab.getByRole('button',{name:'نسخ مختبر الإنشاء أو المقارنة'}).press('Enter');
        await expect.poll(()=>page.evaluate(()=>navigator.clipboard.readText())).toBe(code);
      }
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس الدرس'}).press('Enter');
      await expect(page.locator('#reader-example-index-link-'+id)).toBeFocused();
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }finally{await context.close();}
  });
}

test('Django create or compare source executes with the exact installed runtime',async({page})=>{
  test.skip(!process.env.AI_DJANGO_TEST_PATH,'Requires a separate Django 5.2 package directory.');
  await page.goto(route+'#'+id);
  verify((await page.getByRole('region',{name:title,exact:true}).locator('pre code').textContent())!);
});

test('Django create or compare is preserved by genuine saved lesson navigation',async({page,context})=>{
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
  await expect(lab.locator('details')).toContainText('نفس العلامة تحمل معنى مختلفًا');
  await expect(fresh.locator('.learning-activities')).toHaveAttribute('data-offline-content-version',String(getTopicLearningContent(slug)!.contentVersion));
  expect(await fresh.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
});

test('both extracted archives preserve exact Django create or compare source and blank rubric',async({page,browser},testInfo)=>{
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
      await expect(lab).toContainText('نفس العلامة تحمل معنى مختلفًا');
      expect(readFileSync(folder+'learning-summary.md','utf8')).toContain('الإنشاء أو القراءة لا يحدّث defaults');
      expect(readFileSync(folder+'learning-summary.md','utf8')).toContain('سجل قائمة Python لا يرجع');
      expect(readFileSync(folder+'rubric-evidence-'+slug+'.md','utf8')).toContain('لم يُفحص بعد');
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس هذا الملف'}).press('Enter');
      await expect(entry).toBeFocused();
      expect(await reader.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }
    expect(network).toEqual([]);
  }finally{await context.close();}
});
