import {expect,test} from '@playwright/test';
import {spawnSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {getTopicLearningContent} from '../src/lib/learningContent';

const slug='project-handoff-package',route='/learn/'+slug,id='handoff-archive-preflight-proof';
const title='مختبر حزمة التسليم: CRC نجح، هل كل مدخل مسموح ومطابق؟';

function run(source:string){
  return spawnSync('python3',['-I','-B','-c',source],{
    env:{NODE_ENV:'test',PATH:process.env.PATH!},encoding:'utf8',timeout:15000,
  });
}
function verifySyntax(source:string){
  const syntax=run('import ast,base64; ast.parse(base64.b64decode("'+Buffer.from(source).toString('base64')+'"))');
  expect(syntax.status,syntax.stderr).toBe(0);
  expect(source).toContain('BytesIO()');
  expect(source).toContain('bundle.infolist()');
  expect(source).not.toContain('extractall(');
  expect(source).not.toContain('.extract(');
}
function verifyRuntime(source:string){
  verifySyntax(source);
  const good=run(source);
  expect(good.status,good.stderr).toBe(0);
  expect(good.stderr).toBe('');
  expect(good.stdout.trim().split('\n')).toEqual([
    "reviewed CRC=ok MATCHED_FIXTURE",
    "duplicate CRC=ok DUPLICATE_ENTRY",
    "parent-token CRC=ok UNSAFE_PATH",
    "absolute CRC=ok UNSAFE_PATH",
    "separator CRC=ok UNSAFE_PATH",
    "link-entry CRC=ok NON_REGULAR",
    "extra CRC=ok SCOPE_MISMATCH",
    "missing CRC=ok SCOPE_MISMATCH",
    "wrong-body CRC=ok CONTENT_MISMATCH",
    "declared-size CRC=ok DECLARED_SIZE_LIMIT",
    "aggregate-size CRC=ok DECLARED_SIZE_LIMIT",
    "entry-count CRC=ok ENTRY_LIMIT",
    "file-parent-first CRC=ok FILE_PARENT_COLLISION",
    "file-parent-last CRC=ok FILE_PARENT_COLLISION",
    "similar-prefix CRC=ok SCOPE_MISMATCH",
    "in-memory fixtures only; EXTRACTED=0; application and remote archive NOT RUN",
  ]);
  for(const [mutated,error,label] of [
    [source.replace('if name in names:', 'if False:'), 'AssertionError','duplicate'],
    [source.replace('if any(part in ("", ".", "..") for part in name.split("/")) or chr(92) in name or ":" in name:', 'if False:'), 'AssertionError','parent-token'],
    [source.replace('if info.create_system != 3 or S_IFMT(info.external_attr >> 16) != S_IFREG:', 'if False:'), 'AssertionError','link-entry'],
    [source.replace('if names != set(EXPECTED):','if False:'), 'KeyError','docs/note.md'],
    [source.replace('if bundle.read(info) != EXPECTED[info.filename]:','if False:'), 'AssertionError','wrong-body'],
    [source.replace('MAX_ENTRIES, MAX_MEMBER, MAX_TOTAL = 4, 128, 200','MAX_ENTRIES, MAX_MEMBER, MAX_TOTAL = 4, 200, 200'), 'AssertionError','declared-size'],
    [source.replace('MAX_ENTRIES, MAX_MEMBER, MAX_TOTAL = 4, 128, 200','MAX_ENTRIES, MAX_MEMBER, MAX_TOTAL = 4, 128, 1000'), 'AssertionError','aggregate-size'],
    [source.replace('if len(infos) > MAX_ENTRIES:', 'if False:'), 'AssertionError','entry-count'],
    [source.replace('if any("/".join(parts[:i]) in names for i in range(1, len(parts))):','if False:'), 'AssertionError','file-parent-first'],
    [source.replace('if any("/".join(parts[:i]) in names for i in range(1, len(parts))):','if any(name != parent and name.startswith(parent) for parent in names):'), 'AssertionError','similar-prefix'],
  ] as const){
    expect(mutated).not.toBe(source);
    const bad=run(mutated);
    expect(bad.status).not.toBe(0);
    expect(bad.stderr).toContain(error);
    expect(bad.stderr).toContain(label);
    expect(bad.stdout).not.toContain('in-memory fixtures only; EXTRACTED=0');
  }
}

for(const javaScriptEnabled of [true,false]){
  test('Handoff archive preflight distinguishes actual members, paths and scope (scripts '+javaScriptEnabled+')',async({browser,baseURL})=>{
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
      await expect(lab.getByRole('listitem')).toHaveCount(5);
      await expect(lab.locator('details')).toContainText('في ترتيبَي التسجيل الحالة FILE_PARENT_COLLISION');
      await expect(lab.locator('details')).toContainText('قراءة الاسم وحده اختارت B');
      await expect(lab.locator('details')).toContainText('الأحجام من بيانات ZIP الوصفية');
      await expect(lab).toContainText('لا تستخدم هذا السكربت كمدقق عام أو Extractor');
      if(javaScriptEnabled){
        await context.grantPermissions(['clipboard-read','clipboard-write']);
        await lab.getByRole('button',{name:'نسخ مختبر فحص مدخلات حزمة التسليم'}).press('Enter');
        await expect.poll(()=>page.evaluate(()=>navigator.clipboard.readText())).toBe(code);
      }
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس الدرس'}).press('Enter');
      await expect(page.locator('#reader-example-index-link-'+id)).toBeFocused();
      await lab.getByRole('link',{name:'راجع بصمة المرجع المستقل'}).press('Enter');
      await expect(page).toHaveURL('/learn/project-handoff-package#handoff-independent-digest-proof');
      await expect(page.locator('#handoff-independent-digest-proof')).toBeFocused();
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }finally{await context.close();}
  });
}

test('Handoff archive preflight source executes with the exact installed runtime',async({page})=>{
  await page.goto(route+'#'+id);
  verifyRuntime((await page.getByRole('region',{name:title,exact:true}).locator('pre code').textContent())!);
});

test('Handoff archive preflight evidence is preserved by genuine saved lesson navigation',async({page,context})=>{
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
  await expect(lab.locator('details')).toContainText('الأحجام من بيانات ZIP الوصفية');
  await expect(fresh.locator('.learning-activities')).toHaveAttribute('data-offline-content-version',String(getTopicLearningContent(slug)!.contentVersion));
  expect(await fresh.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
});

test('both extracted archives preserve exact handoff archive preflight source and blank rubric',async({page,browser},testInfo)=>{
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
      verifyRuntime(code);
      await lab.locator(':scope > details > summary').press('Enter');
      await expect(lab).toContainText('الأحجام من بيانات ZIP الوصفية');
      expect(readFileSync(folder+'learning-summary.md','utf8')).toContain('افحص مجموعة مدخلات ZIP قبل قبول الحزمة');
      expect(readFileSync(folder+'rubric-evidence-'+slug+'.md','utf8')).toContain('لم يُفحص بعد');
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس هذا الملف'}).press('Enter');
      await expect(entry).toBeFocused();
      expect(await reader.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }
    expect(network).toEqual([]);
  }finally{await context.close();}
});
