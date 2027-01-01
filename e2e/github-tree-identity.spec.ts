import { expect,test } from '@playwright/test';
import { spawnSync } from 'node:child_process';
import { readFileSync, mkdirSync, writeFileSync, readdirSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { getTopicLearningContent } from '../src/lib/learningContent';

const slug='github-docs-collaboration', route='/learn/'+slug;
const id='github-tree-identity-proof';
const title='مختبر Git: نفس الملفات، هل هذا نفس commit؟';
const run=(source:string,inherited:Record<string,string>={})=>spawnSync('python3',['-I','-c',source],{
  env:{NODE_ENV:'test',PATH:process.env.PATH!,...inherited},encoding:'utf8',timeout:30000,
});
function verify(source:string,inherited:Record<string,string>={}){
  const actual=run(source,inherited);
  expect(actual.status,actual.stderr).toBe(0);
  expect(actual.stderr).toBe('');
  expect(actual.stdout.trim().split('\n')).toEqual([
    'distinct commits; same parent; different messages',
    'same tree and SRS; diff exit 0',
    'neither commit is ancestor; one exclusive commit each',
    'A vs C: SRS-only diff exit 0; SRS bytes match',
    'A vs C: whole diff exit 1; README differs; trees differ',
    'missing path on both: diff exit 0; file NOT PRESENT',
    'SRS absent in base, present in A: diff exit 1',
    'missing revision: comparison NOT COMPLETED',
    'indentation: -w diff exit 0',
    'indentation: exact diff exit 1; blobs and trees differ',
    'synthetic Python: D prints nothing; E prints ready',
    'main unchanged; no remote, merge, push or deployment',
  ]);
  for(const [before,after] of [
    ['b = make_branch("review-b", "Review B")','b = make_branch("review-b", "Review B", "Different requirement")'],
    ['b = make_branch("review-b", "Review B")','b = make_branch("review-b", "Review A")'],
    ['run("diff", "--exit-code", a, b, check=False)','run("diff", "--exit-code", a, base, check=False)'],
    ['run("merge-base", "--is-ancestor", a, b, check=False)','run("merge-base", "--is-ancestor", a, a, check=False)'],
    ['readme="Different setup guide")','readme=None)'],
    ['run("diff", "--exit-code", a, c, "--", "SRS.md", check=False)','run("diff", "--exit-code", a, c, check=False)'],
    ['whole = run("diff", "--exit-code", a, c, check=False)','whole = run("diff", "--exit-code", a, c, "--", "SRS.md", check=False)'],
    ['absent_path = "SRS-typo.md"','absent_path = "SRS.md"'],
    ['added = run("diff", "--exit-code", base, a, "--", "SRS.md", check=False)','added = run("diff", "--exit-code", a, c, "--", "SRS.md", check=False)'],
    ['a, "refs/heads/not-present",','a, c,'],
    ['e = script_branch("review-e", outside)','e = script_branch("review-e", nested)'],
    ['ignored = run("diff", "--exit-code", "-w", d, e,','ignored = run("diff", "--exit-code", d, e,'],
    ['exact = run("diff", "--exit-code", d, e,','exact = run("diff", "--exit-code", "-w", d, e,'],
  ]){
    const mutation=source.replace(before,after);
    expect(mutation).not.toBe(source);
    const failed=run(mutation,inherited);
    expect(failed.status).not.toBe(0);
    expect(failed.stderr).toContain('AssertionError');
    expect(failed.stdout).not.toContain('main unchanged; no remote, merge, push or deployment');
  }
}

for(const javaScriptEnabled of [true,false]){
  test('actual Git equal trees do not imply equal commits or ancestry scripts '+javaScriptEnabled, async({browser,baseURL})=>{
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
      await expect(lab.locator('details')).toContainText('نفس معرّف الشجرة ونفس محتوى SRS');
      await expect(lab.locator('details')).toContainText('لا أحد منهما سلف للآخر');
      await expect(lab.locator('details')).toContainText('الملف المختلف هو README.md فقط');
      await expect(lab.locator('details')).toContainText('لا يعرض ملفًا في أي من الشجرتين');
      await expect(lab.locator('details')).toContainText('تجاهل المسافات خيار عرض للمراجعة');
      await page.evaluate(()=>document.documentElement.style.fontSize='32px');
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
      await page.evaluate(()=>document.documentElement.style.fontSize='16px');
      await expect(lab).toContainText('ولا فحص نشر فعلي');
      if(javaScriptEnabled){
        await context.grantPermissions(['clipboard-read','clipboard-write']);
        await lab.getByRole('button',{name:'نسخ مختبر هوية الشجرة وcommit'}).press('Enter');
        await expect.poll(()=>page.evaluate(()=>navigator.clipboard.readText())).toBe(source);
      }
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس الدرس'}).press('Enter');
      await expect(page.locator('#reader-example-index-link-'+id)).toBeFocused();
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }finally{await context.close();}
  });
}

test('genuine saved Git lesson keeps tree identity sample and authoritative version offline',async({page,context})=>{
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
  await expect(lab.locator('details')).toContainText('لا أحد منهما سلف للآخر');
  await expect(lab.locator('details')).toContainText('الملف المختلف هو README.md فقط');
  await expect(lab.locator('details')).toContainText('تجاهل المسافات خيار عرض للمراجعة');
  await expect(fresh.locator('.learning-activities')).toHaveAttribute('data-offline-content-version',String(getTopicLearningContent(slug)!.contentVersion));
  expect(await fresh.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
});

test('both extracted archives preserve tree identity source, example and blank rubric',async({page,browser},testInfo)=>{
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
      await expect(lab).toContainText('لا أحد منهما سلف للآخر');
      await expect(lab).toContainText('الملف المختلف هو README.md فقط');
      expect(readFileSync(folder+'learning-summary.md','utf8')).toContain('معرّفا commit يختلفان رغم تطابق tree وdiff فارغ');
      expect(readFileSync(folder+'learning-summary.md','utf8')).toContain('diff المحدود إلى SRS يرجع 0، لكن diff الكامل يرجع 1');
      expect(readFileSync(folder+'rubric-evidence-'+slug+'.md','utf8')).toContain('لم يُفحص بعد');
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس هذا الملف'}).press('Enter');
      await expect(entry).toBeFocused();
      expect(await reader.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }
    expect(network).toEqual([]);
  }finally{await context.close();}
});

test('tree identity lab leaves synthetic parent and inherited Git configuration unchanged',async({page},testInfo)=>{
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
