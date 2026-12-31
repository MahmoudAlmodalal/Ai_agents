import {expect,test} from '@playwright/test';
import {spawnSync} from 'node:child_process';
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {getTopicLearningContent} from '../src/lib/learningContent';
import {observeWorkerReadiness} from './support/worker-readiness';

const slug='mcp-protocol',route='/learn/'+slug,id='mcp-trace-scope-proof';
const title='مختبر سجلات MCP: رقم الطلب نفسه، بس من أي اتصال؟';
const filename='mcp_trace_scope_lab.py';
const expected=[
  'right-among-others matches-fixture mcp-not-run',
  'other-client-only no-target-reply mcp-not-run',
  'old-run-only no-target-reply mcp-not-run',
  'other-id-only no-target-reply mcp-not-run',
  'missing-provenance provenance-unknown mcp-not-run',
  'duplicate-log duplicate-log mcp-not-run',
  'conflicting-log conflicting-log mcp-not-run',
  'wrong-revision content-mismatch mcp-not-run',
  'no-record no-target-reply mcp-not-run',
  'partial-target provenance-unknown mcp-not-run',
  'known-other-client no-target-reply mcp-not-run',
  'known-old-run no-target-reply mcp-not-run',
  'different-request-id no-target-reply mcp-not-run',
  'matched-with-possible-extra matched-with-unresolved-log mcp-not-run',
  'matched-with-excluded-extra matches-fixture mcp-not-run',
];
function run(source:string,root:string){
  mkdirSync(root,{recursive:true});
  const target=root+'/'+filename;
  writeFileSync(target,source,'utf8');
  return spawnSync('python3',[target],{cwd:root,encoding:'utf8',timeout:5000,env:{NODE_ENV:'test',PATH:process.env.PATH!,HOME:root,PYTHONNOUSERSITE:'1'}});
}
function checkRun(source:string,root:string){
  const result=run(source,root);
  expect(result.status,result.stderr).toBe(0);
  expect(result.stderr).toBe('');
  expect(result.stdout.trim().split('\n')).toEqual(expected);
}
for(const javaScriptEnabled of [true,false]){
  test('MCP trace scope is reachable from the exact reader index (scripts '+javaScriptEnabled+')',async({browser,baseURL})=>{
    const context=await browser.newContext({baseURL,javaScriptEnabled,viewport:{width:320,height:800}});
    try{
      const page=await context.newPage();
      await page.goto(route);
      const index=page.locator('#reader-example-index');
      await index.press('Enter');
      await index.locator('..').getByRole('link',{name:title,exact:true}).press('Enter');
      await expect(page).toHaveURL(route+'#'+id);
      const example=page.getByRole('region',{name:title,exact:true});
      await expect(example.getByRole('heading')).toBeFocused();
      const source=(await example.locator('pre code').textContent())!;
      expect(source).toContain('and row[1] == TARGET[1]');
      const summary=example.locator('summary');
      expect((await summary.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await summary.press('Enter');
      await expect(example.locator('details')).toContainText('صفان متطابقان ليسا دليلين مستقلين');
      await expect(example).toContainText('لا إرسال طلب ولا قراءة سجل فعلي');
      await expect(example).toContainText('لا نعلن أن سجل الطلب فريد ومكتمل');
      await expect(example).toContainText('matched-with-unresolved-log');
      await page.evaluate(()=>document.documentElement.style.fontSize='32px');
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
      if(javaScriptEnabled){
        await context.grantPermissions(['clipboard-read','clipboard-write']);
        await example.getByRole('button',{name:'نسخ مختبر نطاق سجل MCP'}).press('Enter');
        await expect.poll(()=>page.evaluate(()=>navigator.clipboard.readText())).toBe(source);
      }
      await example.getByRole('link',{name:'ارجع لنفس المثال في فهرس الدرس'}).press('Enter');
      await expect(page.locator('#reader-example-index-link-'+id)).toBeFocused();
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }finally{await context.close();}
  });
}

test('exact MCP trace scope source checks fifteen host log cases and catches seven changed scope guards',async({page},testInfo)=>{
  await page.goto(route+'#'+id);
  const source=(await page.getByRole('region',{name:title,exact:true}).locator('pre code').textContent())!;
  const root=testInfo.outputPath('training');
  checkRun(source,root);
  for(const [name,from,to,marker] of [
    ['ignore-client','if row[0] == TARGET[0]','if True',"AssertionError: ('right-among-others', 'duplicate-log'"],
    ['ignore-run','and row[1] == TARGET[1]','and True',"AssertionError: ('right-among-others', 'duplicate-log'"],
    ['ignore-id','and row[2] == TARGET[2]','and True',"AssertionError: ('other-id-only', 'matches-fixture'"],
    ['ignore-duplicates','if len(matches) > 1:','if False:',"AssertionError: ('duplicate-log', 'matches-fixture'"],
    ['ignore-client-contradiction','and row[0] in (None, TARGET[0])','and True',"AssertionError: ('known-other-client', 'provenance-unknown'"],
    ['ignore-run-contradiction','and row[1] in (None, TARGET[1])','and True',"AssertionError: ('known-old-run', 'provenance-unknown'"],
    ['ignore-possible-extra','if possible:\n        return "matched-with-unresolved-log"','if False:\n        return "matched-with-unresolved-log"',"AssertionError: ('matched-with-possible-extra', 'matches-fixture'"],
  ] as const){
    const variant=source.replace(from,to);
    expect(variant).not.toBe(source);
    const rejected=run(variant,root+'/'+name);
    expect(rejected.status).not.toBe(0);
    expect(rejected.stderr).toContain(marker);
  }
});

test('MCP trace scope source and correct revision reopen from a genuine offline saved lesson',async({page,context,baseURL})=>{
  await page.setViewportSize({width:320,height:800});
  const readiness=observeWorkerReadiness(page,new URL(baseURL!).origin);
  await page.goto(route+'#'+id);
  const source=(await page.getByRole('region',{name:title,exact:true}).locator('pre code').textContent())!;
  await readiness.wait();
  await page.getByRole('button',{name:'حفظ للمطالعة بدون إنترنت',exact:true}).click();
  const saved=page.getByRole('button',{name:'إزالة النسخة المحفوظة بدون إنترنت',exact:true});
  const error=page.locator('[aria-label="أدوات قراءة الموضوع"]').getByRole('alert');
  await expect(saved.or(error)).toBeVisible({timeout:90000});
  if(await error.isVisible())throw Error('Save refused: '+await error.innerText());
  const fresh=await context.newPage();
  await fresh.setViewportSize({width:320,height:800});
  const cdp=await context.newCDPSession(fresh);
  await cdp.send('Network.enable');await cdp.send('Network.setCacheDisabled',{cacheDisabled:true});
  await page.close();await context.setOffline(true);
  expect((await fresh.goto(route+'#'+id))?.fromServiceWorker()).toBe(true);
  const example=fresh.getByRole('region',{name:title,exact:true});
  await expect(example.getByRole('heading')).toBeFocused();
  expect(await example.locator('pre code').textContent()).toBe(source);
  await example.locator('summary').press('Enter');
  await expect(example.locator('details')).toContainText('صفان متطابقان ليسا دليلين مستقلين');
  await expect(fresh.locator('.learning-activities')).toHaveAttribute('data-offline-content-version',String(getTopicLearningContent(slug)!.contentVersion));
  expect(await fresh.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
});

test('both archives retain the exact MCP trace scope source, blank rubric and local return',async({page,browser},testInfo)=>{
  await page.goto(route+'#'+id);
  const source=(await page.getByRole('region',{name:title,exact:true}).locator('pre code').textContent())!;
  await page.goto('/dashboard');
  await expect(page.getByTestId('archive-readiness')).toContainText('الحزمتان جاهزتان للتجهيز',{timeout:30000});
  const context=await browser.newContext({offline:true,javaScriptEnabled:false,viewport:{width:320,height:800}});
  try{
    const reader=await context.newPage(),network:string[]=[];
    reader.on('request',req=>{if(/^https?:/.test(req.url()))network.push(req.url());});
    for(const [label,kind] of [['تنزيل مواد المسار فقط','materials'],['تنزيل الحزمة مع سجلاتي','personal']] as const){
      const [download]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:label,exact:true}).press('Enter')]);
      const root=testInfo.outputPath(kind);
      const unzip=spawnSync('python3',['-m','zipfile','-e',await download.path(),root],{encoding:'utf8'});
      expect(unzip.status,unzip.stderr).toBe(0);
      const folder=root+'/course/topics/'+slug+'/';
      await reader.goto(pathToFileURL(folder+'lesson.html').href);
      const entry=reader.locator('#archive-example-link-'+id);
      await entry.press('Enter');
      const example=reader.getByRole('region',{name:title,exact:true});
      await expect(example.getByRole('heading')).toBeFocused();
      const recovered=(await example.locator('pre code').textContent())!;
      expect(recovered).toBe(source);
      await example.locator(':scope > details > summary').press('Enter');
      await expect(example).toContainText('صفان متطابقان ليسا دليلين مستقلين');
      expect(readFileSync(folder+'learning-summary.md','utf8')).toContain('مختبر سجلات MCP');
      expect(readFileSync(folder+'rubric-evidence-'+slug+'.md','utf8')).toContain('لم يُفحص بعد');
      checkRun(recovered,root+'/training');
      await example.getByRole('link',{name:'ارجع لنفس المثال في فهرس هذا الملف'}).press('Enter');
      await expect(entry).toBeFocused();
      expect(await reader.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }
    expect(network).toEqual([]);
  }finally{await context.close();}
});
