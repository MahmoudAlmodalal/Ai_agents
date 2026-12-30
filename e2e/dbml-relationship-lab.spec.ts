import { expect, test } from '@playwright/test';
import { spawnSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const route = '/learn/dbml-dbdiagram-io';
const anchor = 'dbml-relationship-local-lab';
const title = 'مختبر محلي: التصدير نجح، هل المفتاح الأجنبي صحيح؟';

for (const javaScriptEnabled of [true, false]) {
  test(`DBML relationship lab opens from the exact index (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto(route);
      const index = page.locator('#reader-example-index');
      await index.press('Enter');
      await index.locator('..').getByRole('link', { name: title, exact: true }).press('Enter');
      await expect(page).toHaveURL(route + '#' + anchor);
      await expect(page.locator('#' + anchor)).toBeFocused();
      const lab = page.getByRole('region', { name: title, exact: true });
      await expect(lab).toContainText('سياسة الاحتفاظ والصلاحيات تحتاج قرارًا مستقلًا');
      await expect(lab).toContainText('@dbml/core@13.1.1');
      await expect(lab).toContainText('عرض المخطط وتوليد رابطه وتشغيل SQL أو migrations');
      const code = lab.locator('pre code');
      await expect(code).toBeVisible();
      await expect(code).toContainText('exporter.export(dbml, "postgres")');
      if (javaScriptEnabled) {
        await context.grantPermissions(['clipboard-read', 'clipboard-write']);
        await lab.getByRole('button', { name: 'نسخ مختبر علاقات DBML' }).press('Enter');
        await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe(await code.textContent());
      }
      await lab.getByRole('link', { name: 'ارجع لنفس المثال في فهرس الدرس' }).press('Enter');
      await expect(page.locator('#reader-example-index-link-' + anchor)).toBeFocused();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally { await context.close(); }
  });
}

test('the extracted DBML relationship lab really exports SQL and detects incorrect constraints', async ({ page, browser }, testInfo) => {
  await page.goto('/dashboard');
  const [archive] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: 'تنزيل مواد المسار فقط', exact: true }).click(),
  ]);
  const root = testInfo.outputPath('dbml-archive');
  const extracted = spawnSync('python3', ['-m', 'zipfile', '-e', await archive.path(), root], { encoding: 'utf8' });
  expect(extracted.status, extracted.stderr).toBe(0);
  const context = await browser.newContext({ offline: true, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const reader = await context.newPage();
    await reader.goto(pathToFileURL(root + '/course/topics/dbml-dbdiagram-io/lesson.html').href + '#' + anchor);
    const lab = reader.getByRole('region', { name: title, exact: true });
    const code = (await lab.locator('pre code').textContent())!;
    const directory = testInfo.outputPath('training');
    mkdirSync(directory, { recursive: true });
    const filename = directory + '/dbml_relation_lab.cjs';
    const run = (source: string) => {
      writeFileSync(filename, source, 'utf8');
      return spawnSync(process.execPath, [filename], {
        cwd: directory, encoding: 'utf8', timeout: 30000,
        env: { NODE_ENV: 'test', PATH: process.env.PATH!, HOME: directory, NODE_PATH: resolve('node_modules') },
      });
    };
    const good = run(code);
    expect(good.status, good.stderr).toBe(0);
    const lines = good.stdout.trim().split('\n');
    expect(lines.filter(line => line.includes('database-test=not-run'))).toEqual([
      'A-correct matches-training-rule database-test=not-run',
      'B-wrong-target wrong-target database-test=not-run',
      'C-no-fk missing-fk database-test=not-run',
      'D-nullable nullable-student database-test=not-run',
      'E-cascade wrong-delete-policy database-test=not-run',
      'F-missing-column export-rejected database-test=not-run',
      'G-broken-syntax export-rejected database-test=not-run',
    ]);
    expect(good.stdout).toContain('REFERENCES "equipment" ("id") ON DELETE RESTRICT');
    expect(good.stdout).toContain('REFERENCES "users" ("id") ON DELETE CASCADE');
    expect(good.stdout).toContain('D-nullable nullable-student database-test=not-run\n  "user_id" uuid\n');
    expect(good.stdout).toContain("Column 'missing' does not exist");
    for (const [from, to, failure] of [
      ['!relationship.includes(\'REFERENCES "users" ("id")\')', 'false', 'B-wrong-target'],
      ['!sql.includes(\'"user_id" uuid NOT NULL\')', 'false', 'D-nullable'],
      ['!relationship.startsWith(expectedRef)', 'false', 'E-cascade'],
    ]) {
      const edited = code.replace(from, to);
      expect(edited).not.toBe(code);
      const result = run(edited);
      expect(result.status).not.toBe(0);
      expect(result.stderr).toContain(failure);
    }
    await lab.getByRole('link', { name: 'ارجع لنفس المثال في فهرس هذا الملف' }).press('Enter');
    await expect(reader.locator('#archive-example-link-' + anchor)).toBeFocused();
    expect(await reader.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally { await context.close(); }
});

const scopeId='dbml-composite-scope-proof';
const scopeTitle='مفتاحان صحيحان منفصلان، هل العلاقة صحيحة؟';

function runScopedPair(nodeCode:string,pythonCode:string,dir:string){
  mkdirSync(dir,{recursive:true});
  const source=dir+'/scope-probe.cjs';
  writeFileSync(source,nodeCode,'utf8');
  const node=spawnSync(process.execPath,[source],{cwd:dir,encoding:'utf8',timeout:30000,env:{NODE_ENV:'test',PATH:process.env.PATH!,HOME:dir,NODE_PATH:resolve('node_modules')}});
  expect(node.status,node.stderr).toBe(0);
  const lines=node.stdout.trim().split('\n');
  expect(lines.filter(line=>line.startsWith('split:')||line.startsWith('paired:')||line==='postgres-database-test=not-run')).toEqual([
    'split: single=true pair=false','paired: single=false pair=true','postgres-database-test=not-run',
  ]);
  expect(node.stdout).toContain('FOREIGN KEY ("category_id") REFERENCES "categories" ("id")');
  expect(node.stdout).toContain('FOREIGN KEY ("organization_id", "category_id") REFERENCES "categories" ("organization_id", "id")');
  const python=spawnSync('python3',['-I','-c',pythonCode],{cwd:dir,encoding:'utf8',timeout:5000,env:{NODE_ENV:'test',PATH:process.env.PATH!}});
  expect(python.status,python.stderr).toBe(0);
  expect(python.stdout.trim().split('\n')).toEqual([
    "split ['accepted', 'accepted', 'accepted'] [(1, 1, 10), (2, 1, 20), (3, 2, 20)]",
    'split child-only accepted items: [(1, 1, 20), (2, 1, 20), (3, 2, 20)] categories: [(10, 1), (20, 2)] mismatched: [(1,), (2,)] foreign-key-check: []',
    'split parent-move accepted items: [(1, 1, 10), (2, 1, 20), (3, 2, 20)] categories: [(10, 2), (20, 2)] mismatched: [(1,), (2,)] foreign-key-check: []',
    'split child-both accepted items: [(1, 1, 10), (2, 1, 20), (3, 1, 10)] categories: [(10, 1), (20, 2)] mismatched: [(2,)] foreign-key-check: []',
    "paired ['accepted', 'rejected', 'accepted'] [(1, 1, 10), (3, 2, 20)]",
    'paired child-only rejected items: [(1, 1, 10), (3, 2, 20)] categories: [(10, 1), (20, 2)] mismatched: [] foreign-key-check: []',
    'paired parent-move rejected items: [(1, 1, 10), (3, 2, 20)] categories: [(10, 1), (20, 2)] mismatched: [] foreign-key-check: []',
    'paired child-both accepted items: [(1, 1, 10), (3, 1, 10)] categories: [(10, 1), (20, 2)] mismatched: [] foreign-key-check: []',
  ]);
}

for(const javaScriptEnabled of [true,false]){
  test(`composite DBML scope compares real DDL and a separate SQLite fixture (scripts ${javaScriptEnabled})`,async({browser,baseURL},testInfo)=>{
    const context=await browser.newContext({baseURL,javaScriptEnabled,viewport:{width:320,height:800}});
    try{
      const page=await context.newPage();
      await page.goto(route+'#reader-example-index');
      const index=page.locator('#reader-example-index');
      if(await index.locator('..').getAttribute('open')===null)await index.press('Enter');
      const entry=page.getByRole('link',{name:scopeTitle,exact:true});
      await entry.press('Enter');
      const lab=page.getByRole('region',{name:scopeTitle,exact:true});
      await expect(lab.getByRole('heading')).toBeFocused();
      await expect(lab).toContainText('مثال اصطناعي مستقل عن BorrowHub');
      await expect(lab).toContainText('ليست تنفيذ DDL المصدّر لـPostgreSQL');
      await expect(lab).toContainText('لا يوجد ملف تنزيل مستقل لهذين المقطعين');
      const blocks=lab.locator('pre code');
      await expect(blocks).toHaveCount(2);
      const node=(await blocks.first().textContent())!;
      const python=(await blocks.last().textContent())!;
      expect(node).toContain('Ref: items.(organization_id, category_id) > categories.(organization_id, id)');
      expect(python).toContain('sqlite3.connect(":memory:")');
      runScopedPair(node,python,testInfo.outputPath('scoped-training'));
      const reveal=lab.locator('summary');
      expect((await reveal.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await reveal.press('Enter');
      await expect(reveal).toBeFocused();
      const answer=reveal.locator('..');
      await expect(answer).toContainText('الإدخال (2, 1, 20) مقبول');
      await expect(answer).toContainText('الإدخال (2, 1, 20) مرفوض');
      const tuple=answer.locator('bdi[dir=ltr]').filter({hasText:'(2, 1, 20)'});
      await expect(tuple).toHaveCount(2);
      for(const item of await tuple.all())expect(await item.evaluate(el=>getComputedStyle(el).direction)).toBe('ltr');
      await expect(answer).toContainText('ليس تحقق صلاحيات المستخدم');
      await expect(answer).toContainText('التعديل قد يكسر العلاقة من جهتين');
      await expect(answer).toContainText('تغيير المؤسسة والفئة للمعدّة 3 معًا');
      await expect(answer).toContainText('القيود لا تفحص قواعد لم نعبّر عنها');
      await answer.screenshot({path:testInfo.outputPath('scope-answer-320.png')});
      if(javaScriptEnabled){
        await context.grantPermissions(['clipboard-read','clipboard-write']);
        await lab.getByRole('button',{name:'نسخ مثال تصدير المرجع المركب'}).press('Enter');
        await expect.poll(()=>page.evaluate(()=>navigator.clipboard.readText())).toBe(node);
        await lab.getByRole('button',{name:'نسخ مثال الإدخال بالمرجع المركب'}).press('Enter');
        await expect.poll(()=>page.evaluate(()=>navigator.clipboard.readText())).toBe(python);
      }
      await lab.getByRole('link',{name:'ارجع لفحص وجهة المرجع وسياسة الحذف'}).press('Enter');
      await expect(page.locator('#'+anchor)).toBeFocused();
      await page.goBack();
      await expect(page).toHaveURL(route+'#'+scopeId);
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس الدرس',exact:true}).press('Enter');
      await expect(page.locator('#reader-example-index-link-'+scopeId)).toBeFocused();
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }finally{await context.close();}
  });
}

test('both extracted archives run the same composite DBML export and separate SQLite scope examples',async({page,browser},testInfo)=>{
  const {readFileSync}=await import('node:fs');
  await page.goto('/dashboard');
  await expect(page.getByTestId('archive-readiness')).toContainText('الحزمتان جاهزتان للتجهيز',{timeout:30000});
  const context=await browser.newContext({offline:true,javaScriptEnabled:false,viewport:{width:320,height:800}});
  try{
    const reader=await context.newPage();
    const requests:string[]=[];
    reader.on('request',r=>{if(/^https?:/.test(r.url()))requests.push(r.url())});
    for(const [label,kind] of [['تنزيل مواد المسار فقط','materials'],['تنزيل الحزمة مع سجلاتي','personal']] as const){
      const [file]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:label,exact:true}).press('Enter')]);
      const root=testInfo.outputPath(kind);
      const extract=spawnSync('python3',['-m','zipfile','-e',await file.path(),root],{encoding:'utf8'});
      expect(extract.status,extract.stderr).toBe(0);
      const folder=root+'/course/topics/dbml-dbdiagram-io/';
      const manifest=JSON.parse(readFileSync(root+'/resources/availability-manifest.json','utf8'));
      expect(manifest.trainingFileIndex.entries).toBe(77);
      await reader.goto(pathToFileURL(folder+'lesson.html').href);
      const entry=reader.locator('#archive-example-link-'+scopeId);
      await entry.press('Enter');
      const lab=reader.getByRole('region',{name:scopeTitle,exact:true});
      await expect(lab.getByRole('heading')).toBeFocused();
      const blocks=lab.locator('pre code');
      await expect(blocks).toHaveCount(2);
      runScopedPair((await blocks.first().textContent())!,(await blocks.last().textContent())!,testInfo.outputPath(kind+'-training'));
      await lab.locator(':scope > details > summary').press('Enter');
      await expect(lab.locator(':scope > details')).toContainText('الإدخال (2, 1, 20) مرفوض');
      expect(readFileSync(folder+'learning-summary.md','utf8')).toContain('ليست تشغيل DDL المصدّر لـPostgreSQL');
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس هذا الملف',exact:true}).press('Enter');
      await expect(entry).toBeFocused();
      expect(requests).toEqual([]);
      expect(await reader.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }
  }finally{await context.close();}
});

test('composite scope SQLite update probes fail on changed writes and guard disabled assertions',async({page})=>{
  await page.goto(route+'#'+scopeId);
  const source=(await page.getByRole('region',{name:scopeTitle,exact:true}).locator('pre code').last().textContent())!;
  for(const [from,to,marker] of [
    ['"UPDATE items SET category_id = ? WHERE id = ?", (20, 1)','"UPDATE items SET category_id = ? WHERE id = ?", (10, 1)','split child-only'],
    ['"UPDATE categories SET organization_id = ? WHERE id = ?", (2, 10)','"UPDATE categories SET organization_id = ? WHERE id = ?", (1, 10)','split parent-move'],
    ['(1, 10, 3), "accepted"','(2, 10, 3), "accepted"','split child-both'],
    ['db.execute("ROLLBACK TO probe")','pass','probe changed its baseline'],
  ] as const){
    const mutated=source.replace(from,to);
    expect(mutated).not.toBe(source);
    const result=spawnSync('python3',['-I','-c',mutated],{encoding:'utf8',timeout:5000});
    expect(result.status).not.toBe(0);
    expect(result.stderr).toContain(marker);
  }
  for(const [flags,extra] of [[['-O'],{}],[[],{PYTHONOPTIMIZE:'1'}],[[],{PYTHONOPTIMIZE:'2'}]] as const){
    const result=spawnSync('python3',[...flags,'-c',source],{encoding:'utf8',timeout:5000,env:{NODE_ENV:'test',PATH:process.env.PATH!,...extra}});
    expect(result.status).toBe(1);
    expect(result.stdout).toBe('');
    expect(result.stderr.trim()).toBe('Checks not run: disable -O and unset PYTHONOPTIMIZE, then rerun.');
  }
});

test('the updated composite DBML exercise reopens from a genuinely saved lesson',async({page,context},testInfo)=>{
  await page.goto(route+'#'+scopeId);
  await expect.poll(()=>page.evaluate(()=>Boolean(navigator.serviceWorker?.controller)),{timeout:20000}).toBe(true);
  const save=page.getByRole('button',{name:'حفظ للمطالعة بدون إنترنت',exact:true});
  await expect(save).toBeEnabled();await save.press('Enter');
  await expect(page.getByRole('button',{name:'إزالة النسخة المحفوظة بدون إنترنت',exact:true})).toBeVisible({timeout:90000});
  const fresh=await context.newPage();await fresh.setViewportSize({width:320,height:800});
  const cdp=await context.newCDPSession(fresh);await cdp.send('Network.enable');await cdp.send('Network.setCacheDisabled',{cacheDisabled:true});
  await page.close();await context.setOffline(true);
  expect((await fresh.goto(route+'#'+scopeId))?.fromServiceWorker()).toBe(true);
  const lab=fresh.getByRole('region',{name:scopeTitle,exact:true});
  await expect(lab.locator('pre code').last()).toContainText('parent-move');
  runScopedPair((await lab.locator('pre code').first().textContent())!,(await lab.locator('pre code').last().textContent())!,testInfo.outputPath('offline-scoped-training'));
  await expect(fresh.locator('.learning-activities')).toHaveAttribute('data-offline-content-version','7');
  expect(await fresh.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
});
