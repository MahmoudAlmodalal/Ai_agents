import { expect,test } from '@playwright/test';
import { spawnSync } from 'node:child_process';
import { readFileSync, mkdirSync, writeFileSync, readdirSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { getTopicLearningContent } from '../src/lib/learningContent';

const slug='github-docs-collaboration', route='/learn/'+slug;
const id='github-detached-commit-proof';
const title='مختبر Git: حفظت commit وحالة العمل نظيفة، ليش ما عندي فرع؟';
const run=(source:string,inherited:Record<string,string>={})=>spawnSync('python3',['-I','-c',source],{
  env:{NODE_ENV:'test',PATH:process.env.PATH!,...inherited},encoding:'utf8',timeout:30000,
});
function verify(source:string,inherited:Record<string,string>={}){
  const actual=run(source,inherited);
  expect(actual.status,actual.stderr).toBe(0);
  expect(actual.stderr).toBe('');
  expect(actual.stdout.trim().split('\n')).toEqual([
    'exact revision checkout: detached, main unchanged',
    'commit exists and worktree clean; no named branch contains it',
    'new branch holds exact commit; HEAD still detached',
    'attached to new branch; main unchanged; exact SRS present',
    'compatible switch: staged, unstaged and untracked bytes followed',
    'conflicting switch refused: same branch, index and working bytes',
    'no remote, no push, no deployment',
  ]);
  for(const [before,after] of [
    ['git("switch", "--detach", base)','git("switch", "main")'],
    ['git("branch", "recovery-training", saved)','git("branch", "recovery-training", base)'],
    ['git("switch", "recovery-training")','pass'],
    ['git("commit", "-m", "Training change")','pass'],
    ['git("switch", "-c", "parallel-training")','git("branch", "parallel-training")'],
    ['git("add", "--", "README.md")\n    (repo / "SRS.md").write_text("Unstaged SRS"','pass\n    (repo / "SRS.md").write_text("Unstaged SRS"'],
    ['(repo / "draft.txt").write_text("Untracked note",','(repo / "draft.txt").write_text("Different note",'],
    ['refused = run("switch", "main", check=False)','refused = run("switch", "draft-training", check=False)'],
  ]){
    const mutation=source.replace(before,after);
    expect(mutation).not.toBe(source);
    const failed=run(mutation,inherited);
    expect(failed.status).not.toBe(0);
    expect(failed.stderr).toContain('AssertionError');
    expect(failed.stdout).not.toContain('no remote, no push, no deployment');
  }
}

for(const javaScriptEnabled of [true,false]){
  test('actual Git detached commit persists in new named branch scripts '+javaScriptEnabled, async({browser,baseURL})=>{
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
      await expect(lab.locator('details')).toContainText('لا يوجد فرع محلي مسمّى يحتوي B');
      await expect(lab.locator('details')).toContainText('HEAD لسه منفصل حتى نبدّل إلى الاسم الجديد');
      await expect(lab.locator('details')).toContainText('التعديلات الثلاثة انتقلت معنا في نفس مساحة العمل');
      await expect(lab.locator('details')).toContainText('ترفض لحماية التعديل المحلي');
      await expect(lab.getByRole('link',{name:'راجع مختبر Worktree في درس Skills'})).toHaveAttribute('href','/learn/agent-skills#skill-worktree-evidence-proof');
      await expect(lab).toContainText('ليس فحصًا لرفع GitHub');
      if(javaScriptEnabled){
        await context.grantPermissions(['clipboard-read','clipboard-write']);
        await lab.getByRole('button',{name:'نسخ مختبر commit بلا فرع'}).press('Enter');
        await expect.poll(()=>page.evaluate(()=>navigator.clipboard.readText())).toBe(source);
      }
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس الدرس'}).press('Enter');
      await expect(page.locator('#reader-example-index-link-'+id)).toBeFocused();
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }finally{await context.close();}
  });
}

test('genuine saved Git lesson keeps detached commit sample and authoritative version offline',async({page,context})=>{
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
  const offlineCode=(await lab.locator('pre code').textContent())!;
  expect(offlineCode).toBe(source);
  verify(offlineCode);
  await lab.locator('summary').press('Enter');
  await expect(lab.locator('details')).toContainText('HEAD لسه منفصل حتى نبدّل إلى الاسم الجديد');
  await expect(lab.locator('details')).toContainText('التعديلات الثلاثة انتقلت معنا في نفس مساحة العمل');
  await expect(fresh.locator('.learning-activities')).toHaveAttribute('data-offline-content-version',String(getTopicLearningContent(slug)!.contentVersion));
  expect(await fresh.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
});

test('both extracted archives preserve detached commit source, example and blank rubric',async({page,browser},testInfo)=>{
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
      await expect(lab).toContainText('HEAD لسه منفصل حتى نبدّل إلى الاسم الجديد');
      await expect(lab).toContainText('التعديلات الثلاثة انتقلت معنا في نفس مساحة العمل');
      expect(readFileSync(folder+'learning-summary.md','utf8')).toContain('يمكن وجود commit جديد وحالة عمل نظيفة بلا فرع مسمّى يحتويه');
      expect(readFileSync(folder+'learning-summary.md','utf8')).toContain('اسم الفرع لا يعزل مساحة العمل');
      expect(readFileSync(folder+'rubric-evidence-'+slug+'.md','utf8')).toContain('لم يُفحص بعد');
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس هذا الملف'}).press('Enter');
      await expect(entry).toBeFocused();
      expect(await reader.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }
    expect(network).toEqual([]);
  }finally{await context.close();}
});

test('detached commit lab leaves synthetic parent and inherited Git configuration unchanged',async({page},testInfo)=>{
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
