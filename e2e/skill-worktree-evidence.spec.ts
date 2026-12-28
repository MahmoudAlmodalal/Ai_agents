import { expect,test,type Page,type Locator } from '@playwright/test';
import { spawnSync } from 'node:child_process';
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { getTopicLearningContent } from '../src/lib/learningContent';

const slug='agent-skills', route='/learn/'+slug;
const id='skill-worktree-evidence-proof';
const title='مختبر Worktree: الاختبار نجح، بس بأي مجلد وعلى أي نسخة؟';
const run=(source:string,overrides:Record<string,string>={})=>spawnSync('python3',['-I','-B','-c',source],{
  env:{NODE_ENV:'test',PATH:process.env.PATH!,...overrides},encoding:'utf8',timeout:30000,
});
function verify(source:string,overrides?:Record<string,string>){
  const actual=run(source,overrides);
  expect(actual.status,actual.stderr).toBe(0);
  expect(actual.stderr).toBe('');
  expect(actual.stdout.trim().split('\n')).toEqual([
    'before fix: base check=0; ticket check=7',
    'after fix: ticket check=0; working changes=policy.txt,spec.txt; branch diff empty',
    'ticket index has 2 paths; base index is empty',
    'ticket commit visible from base; base HEAD and policy unchanged',
    'Synthetic local Git only; agent, merge, push and product tests NOT RUN',
  ]);
  for(const [before,after,diagnostic] of [
    ['(check(base_dir), check(ticket_dir))','(check(base_dir), check(base_dir))','wrong test directory'],
    ['git(ticket_dir, "add", "--", "policy.txt", "spec.txt")','git(ticket_dir, "add", "--", "policy.txt")',"('staged'"],
    ['git(base_dir, "rev-parse", "training-ticket") == revision','git(base_dir, "rev-parse", "HEAD") == revision','refs not shared'],
  ]){
    const mutation=source.replace(before,after);
    expect(mutation).not.toBe(source);
    const failed=run(mutation,overrides);
    expect(failed.status).not.toBe(0);
    expect(failed.stderr).toContain(diagnostic);
  }
}

async function checkEnlargedWorktree(page:Page,lab:Locator){
  await page.setViewportSize({width:320,height:800});
  await page.evaluate(()=>document.documentElement.style.fontSize='32px');
  const list=lab.locator(':scope > details > ul');
  await expect(list.getByRole('listitem')).toHaveCount(3);
  const sizes=await list.getByRole('listitem').evaluateAll(rows=>rows.map(row=>({width:row.getBoundingClientRect().width,client:row.clientWidth,scroll:row.scrollWidth,height:row.getBoundingClientRect().height})));
  console.log('enlarged Worktree outcome rows',sizes);
  for(const size of sizes){
    // This exact nested example previously shrank its rows to 29px.
    expect(size.width).toBeGreaterThanOrEqual(128);
    expect(size.scroll).toBeLessThanOrEqual(size.client+1);
    expect(size.height).toBeLessThan(2000);
  }
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
  await page.evaluate(()=>document.documentElement.style.fontSize='16px');
}

for(const javaScriptEnabled of [true,false]){
  test('actual Git worktree tests correct directory and committed scope scripts '+javaScriptEnabled, async({browser,baseURL})=>{
    const context=await browser.newContext({baseURL,javaScriptEnabled,viewport:{width:320,height:800}});
    try{
      const page=await context.newPage();
      await page.goto(route+'#'+id);
      const lab=page.getByRole('region',{name:title,exact:true});
      await expect(lab.getByRole('heading')).toBeFocused();
      const workflow=page.locator('.code-container').filter({hasText:'خطوات عزل وتفويض ومراجعة مسار العمل'}).locator('pre code');
      await expect(workflow).toContainText('(cd ../ticket-1-worktree && python manage.py test)');
      await expect(workflow).toContainText('git -C ../ticket-1-worktree diff --cached');
      await expect(workflow).not.toContainText('git merge feat/ticket-1');
      await expect(workflow).not.toContainText('git worktree remove');
      const source=(await lab.locator('pre code').textContent())!;
      verify(source);
      const summary=lab.locator('summary');
      expect((await summary.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await summary.press('Enter');
      await expect(lab.locator('details')).toContainText('نجاح الأصل لا يثبت أن التذكرة نفذت المواصفة الجديدة');
      await expect(lab.locator('details')).toContainText('فرق الفرعين بين الـ commits لا يحتوي شيئًا قبل الحفظ');
      await expect(lab).toContainText('Worktree ليس قيد صلاحيات');
      await checkEnlargedWorktree(page,lab);
      if(javaScriptEnabled){
        await context.grantPermissions(['clipboard-read','clipboard-write']);
        await lab.getByRole('button',{name:'نسخ مختبر دليل Worktree'}).press('Enter');
        await expect.poll(()=>page.evaluate(()=>navigator.clipboard.readText())).toBe(source);
      }
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس الدرس'}).press('Enter');
      await expect(page.locator('#reader-example-index-link-'+id)).toBeFocused();
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
      await lab.getByRole('link',{name:'ارجع لقالب تذكرة الوكيل'}).press('Enter');
      await expect(page.locator('#bounded-agent-brief-title')).toBeFocused();
    }finally{await context.close();}
  });
}

test('actual fixture ignores inherited Git settings, hooks and repository paths',async({page},testInfo)=>{
  await page.goto(route+'#'+id);
  const source=(await page.getByRole('region',{name:title,exact:true}).locator('pre code').textContent())!;
  const root=testInfo.outputPath('synthetic-parent');
  mkdirSync(root+'/tmp',{recursive:true});
  mkdirSync(root+'/template/hooks',{recursive:true});
  writeFileSync(root+'/template/hooks/pre-commit','#!/bin/sh\nexit 91\n',{mode:0o700});
  writeFileSync(root+'/sentinel.txt','unchanged synthetic parent');
  writeFileSync(root+'/config','[user]\n name = Not Training Reviewer\n');
  verify(source,{
    TMPDIR:root+'/tmp',HOME:root,GIT_DIR:root+'/not-a-repo',
    GIT_WORK_TREE:root,GIT_CONFIG_GLOBAL:root+'/config',
    GIT_TEMPLATE_DIR:root+'/template',GIT_OBJECT_DIRECTORY:root+'/not-objects',
    GIT_CONFIG_COUNT:'1',GIT_CONFIG_KEY_0:'core.hooksPath',
    GIT_CONFIG_VALUE_0:root+'/template/hooks',
  });
  expect(readdirSync(root+'/tmp')).toEqual([]);
  expect(readdirSync(root).sort()).toEqual(['config','sentinel.txt','template','tmp']);
  expect(readFileSync(root+'/sentinel.txt','utf8')).toBe('unchanged synthetic parent');
  expect(readFileSync(root+'/config','utf8')).toBe('[user]\n name = Not Training Reviewer\n');
});
test('genuine saved Python lesson keeps worktree evidence sample and authoritative version offline',async({page,context})=>{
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
  expect(await lab.locator('pre code').textContent()).toBe(source);
  await lab.locator('summary').press('Enter');
  await expect(lab.locator('details')).toContainText('فرق الفرعين بين الـ commits لا يحتوي شيئًا قبل الحفظ');
  await checkEnlargedWorktree(fresh,lab);
  await expect(fresh.locator('.learning-activities')).toHaveAttribute('data-offline-content-version',String(getTopicLearningContent(slug)!.contentVersion));
  expect(await fresh.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
});

test('both extracted archives preserve worktree evidence source, example and blank rubric',async({page,browser},testInfo)=>{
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
      await expect(lab).toContainText('فرق الفرعين بين الـ commits لا يحتوي شيئًا قبل الحفظ');
      await checkEnlargedWorktree(reader,lab);
      expect(readFileSync(folder+'learning-summary.md','utf8')).toContain('مختبر Worktree محلي');
      expect(readFileSync(folder+'rubric-evidence-'+slug+'.md','utf8')).toContain('لم يُفحص بعد');
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس هذا الملف'}).press('Enter');
      await expect(entry).toBeFocused();
      expect(await reader.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }
    expect(network).toEqual([]);
  }finally{await context.close();}
});
