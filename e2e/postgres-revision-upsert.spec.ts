import {expect,test} from '@playwright/test';
import {spawnSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {getTopicLearningContent} from '../src/lib/learningContent';

const slug='services-selectors',route='/learn/'+slug,id='postgres-revision-upsert-proof';
const title='مختبر PostgreSQL: وصل تحديث قديم بعد الجديد، هل UPSERT يحمي الحالة؟';

function run(source:string){
  return spawnSync(process.execPath,['--input-type=module'],{cwd:process.env.AI_PGLITE_TEST_PATH!,input:source,env:{NODE_ENV:'test',PATH:process.env.PATH!},encoding:'utf8',timeout:20000,maxBuffer:8*1024*1024});
}
function verifySyntax(source:string){
  const syntax=spawnSync(process.execPath,['--check','--input-type=module'],{input:source,encoding:'utf8',timeout:5000});
  expect(syntax.status,syntax.stderr).toBe(0);
  expect(source).toContain('new PGlite("memory://")');
}
function verifyRuntime(source:string){
  verifySyntax(source);
  const good=run(source);
  expect(good.status,good.stderr).toBe(0);
  expect(good.stderr).toBe('');
  expect(good.stdout.trim().split('\n')).toEqual([
    "unconditional: A changed from rev 3 to stale rev 2",
    "A 2 99 STALE returned=0 stored=3/4",
    "A 4 0 APPLIED returned=1 stored=4/0",
    "A 4 0 REPLAY returned=0 stored=4/0",
    "A 4 7 CONFLICT returned=0 stored=4/0",
    "A 1 8 STALE returned=0 stored=4/0",
    "B 9 6 APPLIED returned=1 stored=9/6",
    "C 1 2 APPLIED returned=1 stored=1/2",
    "invalid quantity rejected 23514; exact final rows A,B,C",
    "duplicate A 5/6 rejected 21000; A,B,C unchanged; D absent",
    "duplicate A 6/5 rejected 21000; A,B,C unchanged; D absent",
    "one row per key applied A=6/5,D=1/2; original unchanged",
    "mixed: 4 distinct keys, SQL completed, RETURNING only D=2/0",
    "A STALE; B REPLAY; C CONFLICT; D APPLIED; exact readback verified",
    "sequential PGlite memory fixture; concurrency and API NOT RUN",
  ]);
  for(const [mutated,error] of [
    [source.replace('WHERE snapshots.rev < EXCLUDED.rev ',''), 'AssertionError'],
    [source.replace('WHERE snapshots.rev < EXCLUDED.rev ','WHERE snapshots.rev <= EXCLUDED.rev '), 'AssertionError'],
    [source.replace('stored.available === row.available ? "REPLAY" : "CONFLICT"','"REPLAY"'), 'AssertionError'],
    [source.replace('WHERE team=$1 AND item=$2','WHERE $1::text IS NOT NULL AND item=$2'), 'AssertionError'],
    [source.replace('[d1, a5, a6]', '[d1, a5]'), 'AssertionError'],
    [source.replace('[d1, a6, a5]', '[d1, a6]'), 'AssertionError'],
    [source.replace('await bulk([d1, a6])','await bulk([d1, a5])'), 'AssertionError'],
    [source.replace('WHERE batch.rev < EXCLUDED.rev ','WHERE batch.rev <= EXCLUDED.rev '), 'AssertionError'],
    [source.replace('left.team === right.team && left.item === right.item','left.item === right.item'), 'AssertionError'],
  ] as const){
    expect(mutated).not.toBe(source);
    const bad=run(mutated);
    expect(bad.status).not.toBe(0);
    expect(bad.stderr).toContain(error);
    expect(bad.stdout).not.toContain('sequential PGlite memory fixture; concurrency and API NOT RUN');
  }
}

for(const javaScriptEnabled of [true,false]){
  test('PostgreSQL revision upsert tests exact scoped records and result meaning (scripts '+javaScriptEnabled+')',async({browser,baseURL})=>{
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
      await expect(lab.locator('details')).toContainText('حتى عند عكس ترتيب إصداري A');
      await expect(lab.locator('details')).toContainText('A موجود بإصدار 3 وكمية 4');
      await expect(lab.locator('details')).toContainText('REPLAY / CONFLICT / STALE');
      await expect(lab.locator('details')).toContainText('RETURNING أعاد D فقط');
      await expect(lab.locator('details')).toContainText('نجاح الجملة أن كل أربعة صفوف طُبّقت');
      await expect(lab).toContainText('بين RETURNING والقراءة في نظام متزامن قد يتغير السجل');
      if(javaScriptEnabled){
        await context.grantPermissions(['clipboard-read','clipboard-write']);
        await lab.getByRole('button',{name:'نسخ مختبر تحديث اللقطة حسب الإصدار'}).press('Enter');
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

test('PostgreSQL revision upsert source executes with the exact installed runtime',async({page})=>{
  test.skip(!process.env.AI_PGLITE_TEST_PATH,'Requires an isolated directory with pinned PGlite 0.6.4 installed.');
  await page.goto(route+'#'+id);
  verifyRuntime((await page.getByRole('region',{name:title,exact:true}).locator('pre code').textContent())!);
});

test('PostgreSQL revision upsert is preserved by genuine saved lesson navigation',async({page,context})=>{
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
  await expect(lab.locator('details')).toContainText('REPLAY / CONFLICT / STALE');
  await expect(fresh.locator('.learning-activities')).toHaveAttribute('data-offline-content-version',String(getTopicLearningContent(slug)!.contentVersion));
  expect(await fresh.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
});

test('both extracted archives preserve exact PostgreSQL revision upsert source and blank rubric',async({page,browser},testInfo)=>{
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
      if(process.env.AI_PGLITE_TEST_PATH){
        const replay=run(code);
        expect(replay.status,replay.stderr).toBe(0);
        expect(replay.stdout).toContain('duplicate A 6/5 rejected 21000; A,B,C unchanged; D absent');
        expect(replay.stdout).toContain('one row per key applied A=6/5,D=1/2; original unchanged');
        expect(replay.stdout).toContain('A STALE; B REPLAY; C CONFLICT; D APPLIED; exact readback verified');
      }
      await lab.locator(':scope > details > summary').press('Enter');
      await expect(lab).toContainText('REPLAY / CONFLICT / STALE');
      expect(readFileSync(folder+'learning-summary.md','utf8')).toContain('لا تستبدل لقطة حديثة بإصدار أقدم');
      expect(readFileSync(folder+'learning-summary.md','utf8')).toContain('نجاح الجملة لا يثبت تطبيق كل المرشحين');
      expect(readFileSync(folder+'rubric-evidence-'+slug+'.md','utf8')).toContain('لم يُفحص بعد');
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس هذا الملف'}).press('Enter');
      await expect(entry).toBeFocused();
      expect(await reader.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }
    expect(network).toEqual([]);
  }finally{await context.close();}
});
