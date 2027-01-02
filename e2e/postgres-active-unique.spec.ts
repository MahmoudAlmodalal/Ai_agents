import {expect,test} from '@playwright/test';
import {spawnSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {getTopicLearningContent} from '../src/lib/learningContent';

const slug='postgresql-database-setup',route='/learn/'+slug,id='postgres-active-unique-proof';
const title='مختبر PostgreSQL: عضوية نشطة واحدة، وتاريخ العضويات يبقى؟';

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
    "multiple archived; one active per team-account pair",
    "duplicate insert/update 23505; unknown 23514; null 23502",
    "active IDs 102,104,105; all six records kept",
    "missing predicate 42P10; index as constraint 42704",
    "targeted duplicate: RETURNING []; active id 102 unchanged",
    "targeted archive: RETURNING [107]; seven records",
    "untargeted conflict: RETURNING []; C/U3 still absent",
    "targeted primary key conflict 23505; new id 108 created, eight exact rows",
    "naive commit: missing target RETURNING []; A/U1 has zero active",
    "guarded 102 -> 999: target not matched; rollback",
    "guarded 102 -> 109: target not matched; rollback",
    "guarded 103 -> 101: source not matched; rollback",
    "guarded 102 -> 101: exact nine rows; A/U1 active 101",
    "PGlite memory fixture only; server migration and concurrency NOT RUN",
  ]);
  for(const [mutated,error] of [
    [source.replace(" WHERE status = 'active'",""), '23505'],
    [source.replace('ON memberships(team_id, account_id)','ON memberships(account_id)'), '23505'],
    [source.replace('status text NOT NULL','status text'), 'missing status'],
    [source.replace("CHECK (status IN ('active','archived')));",");"), 'unrecognized status'],
    [source.replace("status='active' WHERE id=102; COMMIT;","status='active' WHERE id=101; COMMIT;"), 'exact replaced membership'],
    [source.replace('const partialTarget = " ON CONFLICT(team_id,account_id) WHERE status=\'active\'"','const partialTarget = " ON CONFLICT(team_id,account_id)"'), '42P10'],
    [source.replace('const partialTarget = " ON CONFLICT(team_id,account_id) WHERE status=\'active\'"','const partialTarget = " ON CONFLICT"'), 'unrelated primary key'],
    [source.replace("INSERT INTO memberships VALUES (107,'A','U1','archived')","INSERT INTO memberships VALUES (109,'A','U1','archived')"), 'archived history inserted'],
    [source.replace("INSERT INTO memberships VALUES (104,'C','U3','active')","INSERT INTO memberships VALUES (109,'C','U3','active')"), 'untargeted conflict returns no row'],

    [source.replace('if (activated.length !== 1 || activated[0].id !== toId ||','if (false && (activated.length !== 1 || activated[0].id !== toId ||').replace('activated[0].status !== "active") throw','activated[0].status !== "active")) throw'), 'Missing expected rejection'],
    [source.replace("AND team_id='A' AND account_id='U1' AND status=$2", "AND status=$2"), 'Missing expected rejection'],
    [source.replace('if (archived.length !== 1 || archived[0].id !== fromId ||','if (false && (archived.length !== 1 || archived[0].id !== fromId ||').replace('archived[0].status !== "archived") throw','archived[0].status !== "archived")) throw'), 'AssertionError'],
  ] as const){
    expect(mutated).not.toBe(source);
    const bad=run(mutated);
    expect(bad.status).not.toBe(0);
    expect(bad.stderr).toContain(error);
    expect(bad.stdout).not.toContain('PGlite memory fixture only');
  }
}

for(const javaScriptEnabled of [true,false]){
  test('PostgreSQL partial unique index checks status, scope and history (scripts '+javaScriptEnabled+')',async({browser,baseURL})=>{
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
      await expect(lab.getByRole('listitem')).toHaveCount(7);
      await expect(lab.locator('details')).toContainText('عضويتان مؤرشفتان 101 و102');
      await expect(lab.locator('details')).toContainText('102, 104, 105');
      await expect(lab.locator('details')).toContainText('العضوية C/U3 غير موجودة');
      await expect(lab.locator('details')).toContainText('لا تعتبر قائمة فارغة دليلًا');
      await expect(lab.locator('details')).toContainText('ينجح COMMIT وتبقى A/U1 بلا عضوية نشطة');
      await expect(lab.locator('details')).toContainText('بقاء الصفوف التسعة بالقيم نفسها');
      await expect(lab).toContainText('لا يحدد مَن يحق له التفعيل أو الإلغاء');
      if(javaScriptEnabled){
        await context.grantPermissions(['clipboard-read','clipboard-write']);
        await lab.getByRole('button',{name:'نسخ مختبر التفرد الجزئي'}).press('Enter');
        await expect.poll(()=>page.evaluate(()=>navigator.clipboard.readText())).toBe(code);
      }
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس الدرس'}).press('Enter');
      await expect(page.locator('#reader-example-index-link-'+id)).toBeFocused();
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }finally{await context.close();}
  });
}

test('PostgreSQL partial unique source executes with the exact installed runtime',async({page})=>{
  test.skip(!process.env.AI_PGLITE_TEST_PATH,'Requires an isolated directory with pinned PGlite 0.6.4 installed.');
  await page.goto(route+'#'+id);
  verifyRuntime((await page.getByRole('region',{name:title,exact:true}).locator('pre code').textContent())!);
});

test('PostgreSQL partial uniqueness is preserved by genuine saved lesson navigation',async({page,context})=>{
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
  if(process.env.AI_PGLITE_TEST_PATH){ const actual=run(code); expect(actual.status,actual.stderr).toBe(0); expect(actual.stdout).toContain('guarded 102 -> 101: exact nine rows; A/U1 active 101'); }
  await lab.locator('summary').press('Enter');
  await expect(lab.locator('details')).toContainText('102, 104, 105');
  await expect(lab.locator('details')).toContainText('العضوية C/U3 غير موجودة');
  await expect(fresh.locator('.learning-activities')).toHaveAttribute('data-offline-content-version',String(getTopicLearningContent(slug)!.contentVersion));
  expect(await fresh.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
});

test('both extracted archives preserve exact PostgreSQL partial unique source and blank rubric',async({page,browser},testInfo)=>{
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
      if(process.env.AI_PGLITE_TEST_PATH){ const actual=run(code);expect(actual.status,actual.stderr).toBe(0);expect(actual.stdout).toContain('guarded 102 -> 101: exact nine rows; A/U1 active 101'); }
      await lab.locator(':scope > details > summary').press('Enter');
      await expect(lab).toContainText('102, 104, 105');
      await expect(lab).toContainText('العضوية C/U3 غير موجودة');
      expect(readFileSync(folder+'learning-summary.md','utf8')).toContain('هدف ON CONFLICT يحتاج شرط الفهرس الجزئي');
      expect(readFileSync(folder+'learning-summary.md','utf8')).toContain('تفرد حسب حالة السجل مع الاحتفاظ بالتاريخ');
      expect(readFileSync(folder+'learning-summary.md','utf8')).toContain('UPDATE صفر صف ليس خطأ');
      expect(readFileSync(folder+'rubric-evidence-'+slug+'.md','utf8')).toContain('لم يُفحص بعد');
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس هذا الملف'}).press('Enter');
      await expect(entry).toBeFocused();
      expect(await reader.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }
    expect(network).toEqual([]);
  }finally{await context.close();}
});
