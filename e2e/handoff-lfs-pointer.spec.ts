import { expect,test } from '@playwright/test';
import { spawnSync } from 'node:child_process';
import { readFileSync, mkdirSync, writeFileSync, readdirSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { getTopicLearningContent } from '../src/lib/learningContent';

const slug='project-handoff-package', route='/learn/'+slug;
const id='handoff-lfs-pointer-proof';
const title='مختبر التسليم: الملف داخل ZIP، هل هو أصل Git LFS الحقيقي؟';
const run=(source:string,inherited:Record<string,string>={})=>spawnSync('python3',['-I','-c',source],{
  env:{NODE_ENV:'test',PATH:process.env.PATH!,...inherited},encoding:'utf8',timeout:30000,
});
const hasLfs=spawnSync("git",["lfs","version"],{env:{NODE_ENV:"test",PATH:process.env.PATH!,GIT_CONFIG_NOSYSTEM:"1",GIT_CONFIG_GLOBAL:"/dev/null",GIT_ALLOW_PROTOCOL:"file"},encoding:"utf8",timeout:5000}).status===0;
function verify(source:string,inherited:Record<string,string>={}){
  expect(run('import ast; ast.parse('+JSON.stringify(source)+')').status).toBe(0);
  if(!hasLfs)return;
  const actual=run(source,inherited);
  expect(actual.status,actual.stderr).toBe(0);
  expect(actual.stderr).toBe('');
  expect(actual.stdout.trim().split('\n')).toEqual([
    'tracked blob: LFS pointer; working file: reviewed asset bytes',
    'Git archive: file exists, CRC ok, pointer only',
    'explicit payload bundle: size match, digest match',
    'different equal-size bundle: size match, digest mismatch',
    'local fixtures only; LFS remote, rendering and deployment NOT RUN',
  ]);
  for(const [before,after] of [
    ['git("lfs", "track", "*.bin")','git("lfs", "track", "*.txt")'],
    ['archived_member = bundle.read(asset)','archived_member = payload'],
    ['correct = compare((repo / asset).read_bytes())','correct = compare(pointer)'],
    ['wrong_equal_size = compare(bytes(reversed(payload)))','wrong_equal_size = compare(payload)'],
    ['hashlib.sha256(member).hexdigest() == oid','hashlib.sha256(payload).hexdigest() == oid'],
  ]){

    const mutation=source.replace(before,after);
    expect(mutation).not.toBe(source);
    const failed=run(mutation,inherited);
    expect(failed.status).not.toBe(0);
    expect(failed.stderr).toContain('AssertionError');
    expect(failed.stdout).not.toContain('local fixtures only; LFS remote, rendering and deployment NOT RUN');
  }
}

for(const javaScriptEnabled of [true,false]){
  test('Git LFS pointer versus actual asset scripts '+javaScriptEnabled, async({browser,baseURL})=>{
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
      await expect(lab.locator('details')).toContainText('الملف العامل يحتوي بايتات الأصل');
      await expect(lab.locator('details')).toContainText('المدخل يحتوي المؤشر فقط');
      await expect(lab.locator('details')).toContainText('الحجم نفسه وبصمة مختلفة');
      await expect(lab.locator('details')).toContainText('CRC ناجح');
      await expect(lab.locator('details')).toContainText('لا تعمم هذه النتيجة');
      await page.evaluate(()=>document.documentElement.style.fontSize='32px');
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
      await page.evaluate(()=>document.documentElement.style.fontSize='16px');
      await expect(lab).toContainText('لا يختبر خادم LFS');
      if(javaScriptEnabled){
        await context.grantPermissions(['clipboard-read','clipboard-write']);
        await lab.getByRole('button',{name:'نسخ مختبر مؤشر Git LFS'}).press('Enter');
        await expect.poll(()=>page.evaluate(()=>navigator.clipboard.readText())).toBe(source);
      }
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس الدرس'}).press('Enter');
      await expect(page.locator('#reader-example-index-link-'+id)).toBeFocused();
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }finally{await context.close();}
  });
}

test('genuine saved Git lesson keeps LFS asset pointer sample and authoritative version offline',async({page,context})=>{
  await page.setViewportSize({width:320,height:800});
  await page.goto(route+'#'+id);
  const source=(await page.getByRole('region',{name:title,exact:true}).locator('pre code').textContent())!;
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
  const recovered=(await lab.locator('pre code').textContent())!;
  expect(recovered).toBe(source);
  verify(recovered);
  await lab.locator('summary').press('Enter');
  await expect(lab.locator('details')).toContainText('المدخل يحتوي المؤشر فقط');
  await expect(lab.locator('details')).toContainText('الحجم نفسه وبصمة مختلفة');
  await expect(lab.locator('details')).toContainText('لا تعمم هذه النتيجة');
  await expect(fresh.locator('.learning-activities')).toHaveAttribute('data-offline-content-version',String(getTopicLearningContent(slug)!.contentVersion));
  expect(await fresh.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
});

test('both extracted archives preserve LFS asset pointer source, example and blank rubric',async({page,browser},testInfo)=>{
  await page.goto(route+'#'+id);
  const source=(await page.getByRole('region',{name:title,exact:true}).locator('pre code').textContent())!;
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
      await expect(lab).toContainText('المدخل يحتوي المؤشر فقط');
      await expect(lab).toContainText('الحجم نفسه وبصمة مختلفة');
      expect(readFileSync(folder+'learning-summary.md','utf8')).toContain('مؤشر Git LFS لا يساوي بايتات الأصل');
      expect(readFileSync(folder+'learning-summary.md','utf8')).toContain('بنفس الحجم لكن بايتات معكوسة تفشل');
      expect(readFileSync(folder+'rubric-evidence-'+slug+'.md','utf8')).toContain('لم يُفحص بعد');
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس هذا الملف'}).press('Enter');
      await expect(entry).toBeFocused();
      expect(await reader.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }
    expect(network).toEqual([]);
  }finally{await context.close();}
});

test('LFS asset pointer lab leaves synthetic parent and inherited Git configuration unchanged',async({page},testInfo)=>{
  test.skip(!hasLfs,'Requires locally installed Git LFS for the actual runtime fixture.');
  await page.goto(route+'#'+id);
  const source=(await page.getByRole('region',{name:title,exact:true}).locator('pre code').textContent())!;
  const root=testInfo.outputPath('synthetic-parent');
  mkdirSync(root+'/tmp',{recursive:true});
  mkdirSync(root+'/template/hooks',{recursive:true});
  writeFileSync(root+'/template/hooks/pre-commit','#!/bin/sh\nexit 91\n',{mode:0o700});
  writeFileSync(root+'/sentinel.txt','synthetic parent unchanged');
  writeFileSync(root+'/config','[user]\n\tname = Synthetic Parent\n');
  verify(source,{
    TMPDIR:root+'/tmp',HOME:root,GIT_DIR:root+'/no-repo',GIT_WORK_TREE:root,
    GIT_OBJECT_DIRECTORY:root+'/no-objects',GIT_CONFIG_GLOBAL:root+'/config',
    GIT_TEMPLATE_DIR:root+'/template',GIT_CONFIG_COUNT:'1',
    GIT_CONFIG_KEY_0:'core.hooksPath',GIT_CONFIG_VALUE_0:root+'/template/hooks',
    GIT_ALLOW_PROTOCOL:'none',
  });
  expect(readdirSync(root+'/tmp')).toEqual([]);
  expect(readdirSync(root).sort()).toEqual(['config','sentinel.txt','template','tmp']);
  expect(readFileSync(root+'/sentinel.txt','utf8')).toBe('synthetic parent unchanged');
  expect(readFileSync(root+'/config','utf8')).toBe('[user]\n\tname = Synthetic Parent\n');
  expect(readFileSync(root+'/template/hooks/pre-commit','utf8')).toBe('#!/bin/sh\nexit 91\n');
});


test('LFS practice refuses optimized Python before fixture creation without requiring Git LFS',async({page},testInfo)=>{
  await page.goto(route+'#'+id);
  const lab=page.getByRole('region',{name:title,exact:true});
  const source=(await lab.locator('pre code').textContent())!;
  const root=testInfo.outputPath('guard');
  mkdirSync(root,{recursive:true});
  const env={PATH:process.env.PATH!,HOME:root,TMPDIR:root,NODE_ENV:'test' as const};
  for(const [flags,extra] of [[['-O'],{}],[[],{PYTHONOPTIMIZE:'1'}],[[],{PYTHONOPTIMIZE:'2'}]] as const){
    const trap='import tempfile\ndef forbidden(*args, **kwargs):\n    raise RuntimeError("fixture must not start")\ntempfile.TemporaryDirectory = forbidden\n';
    const result=spawnSync('python3',[...flags,'-B','-c',trap+source],{cwd:root,env:{...env,...extra},encoding:'utf8',timeout:10000});
    expect(result.status).toBe(1);
    expect(result.stdout).toBe('');
    expect(result.stderr.trim()).toBe('Checks not run: disable -O and unset PYTHONOPTIMIZE, then rerun.');
    expect(readdirSync(root)).toEqual([]);
  }
});

test('LFS source reaches the exact copy-only example from both search directories',async({page})=>{
  for(const [url,label,selector] of [
    ['/learn/examples','بحث أمثلة وأقسام الشرح','a[data-example-result]'],
    ['/learn/training-files','بحث أسماء ملفات التدريب','a[data-training-code-result]'],
  ] as const){
    await page.goto(url);
    const finder=page.getByRole('search',{name:label});
    await finder.getByRole('searchbox').fill('handoff_lfs_pointer_lab.py');
    const link=finder.locator(selector);
    await expect(link).toHaveCount(1);
    await expect(link).toHaveAttribute('href',route+'#'+id);
    await expect(link).not.toHaveAttribute('download');
    await link.press('Enter');
    await expect(page.locator('#'+id)).toBeFocused();
  }
});
