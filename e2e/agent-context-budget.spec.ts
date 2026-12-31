import {expect,test} from '@playwright/test';
import {spawnSync} from 'node:child_process';
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {getTopicLearningContent} from '../src/lib/learningContent';

const slug='ai-coding-agent',route='/learn/'+slug,id='agent-context-budget-proof';
const title='مختبر ميزانية السياق: شو لازم يضل قبل ما نرسل الطلب؟';
const filename='agent_context_budget_lab.py';
const expected=[
  'exact PLAN_ONLY task,rules,decision 700 model-not-run',
  'space-for-example PLAN_ONLY task,rules,decision,example 770 model-not-run',
  'space-for-both PLAN_ONLY task,rules,decision,old-log,example 890 model-not-run',
  'one-short BLOCKED_BUDGET - 700 model-not-run',
  'missing-decision BLOCKED_MISSING decision 0 model-not-run',
  'unknown-old-log PLAN_ONLY task,rules,decision,example 770 model-not-run',
  'stale-decision BLOCKED_REVISION decision 0 model-not-run',
  'unknown-revision BLOCKED_UNVERIFIED decision 0 model-not-run',
  'current-unreviewed BLOCKED_REVIEW decision 0 model-not-run',
  'current-review-unknown BLOCKED_REVIEW decision 0 model-not-run',
  'current-reviewed PLAN_ONLY task,rules,decision,old-log,example 890 model-not-run',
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
  test('agent context budget is reachable from the exact reader index (scripts '+javaScriptEnabled+')',async({browser,baseURL})=>{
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
      expect(source).toContain('budget = limit - overhead - reserve');
      const summary=example.locator('summary');
      expect((await summary.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await summary.press('Enter');
      await expect(example.locator('details')).toContainText('السعة الأكبر لا تعوّض قرارًا غير متاح');
      await expect(example).toContainText('ليست نجاح طلب');
      await expect(example).toContainText('النسخة القديمة D1 مرفوضة رغم مراجعتها');
      await expect(example).toContainText('القرار المراجع لا يوسّع إذن تنفيذ الأداة');
      if(javaScriptEnabled){
        await context.grantPermissions(['clipboard-read','clipboard-write']);
        await example.getByRole('button',{name:'نسخ مختبر ميزانية السياق'}).press('Enter');
        await expect.poll(()=>page.evaluate(()=>navigator.clipboard.readText())).toBe(source);
      }
      await example.getByRole('link',{name:'ارجع لنفس المثال في فهرس الدرس'}).press('Enter');
      await expect(page.locator('#reader-example-index-link-'+id)).toBeFocused();
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }finally{await context.close();}
  });
}

test('exact agent context budget source checks eleven hypothetical budget and decision cases and detects seven changed guards',async({page},testInfo)=>{
  await page.goto(route+'#'+id);
  const source=(await page.getByRole('region',{name:title,exact:true}).locator('pre code').textContent())!;
  const root=testInfo.outputPath('training');
  checkRun(source,root);
  for(const [name,from,to,marker] of [
    ['ignore-output-reserve','limit - overhead - reserve','limit - overhead',"AssertionError: ('exact', ('PLAN_ONLY'"],
    ['reject-exact','if used > budget:','if used >= budget:',"AssertionError: ('exact', ('BLOCKED_BUDGET'"],
    ['ignore-budget','if used > budget:','if False:',"AssertionError: ('one-short', ('PLAN_ONLY'"],
    ['unknown-as-zero','size = counts.get(name)','size = counts.get(name) or 0',"AssertionError: ('unknown-old-log', ('PLAN_ONLY'"],
    ['ignore-revision','if revision != required_revision:', 'if False:',"AssertionError: ('stale-decision', ('PLAN_ONLY'"],
    ['ignore-unknown-revision','if revision is None:', 'if False:',"AssertionError: ('unknown-revision', ('BLOCKED_REVISION'"],
    ['ignore-review','if reviewed is not True:', 'if False:',"AssertionError: ('current-unreviewed', ('PLAN_ONLY'"],
  ] as const){
    const variant=source.replace(from,to);
    expect(variant).not.toBe(source);
    const rejected=run(variant,root+'/'+name);
    expect(rejected.status).not.toBe(0);
    expect(rejected.stderr).toContain(marker);
  }
});

test('agent context budget source and correct revision reopen from a genuine offline saved lesson',async({page,context})=>{
  await page.setViewportSize({width:320,height:800});
  await page.goto(route+'#'+id);
  const source=(await page.getByRole('region',{name:title,exact:true}).locator('pre code').textContent())!;
  await expect.poll(()=>page.evaluate(()=>Boolean(navigator.serviceWorker?.controller)),{timeout:20000}).toBe(true);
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
  await expect(example.locator('details')).toContainText('السعة الأكبر لا تعوّض قرارًا غير متاح');
  await expect(fresh.locator('.learning-activities')).toHaveAttribute('data-offline-content-version',String(getTopicLearningContent(slug)!.contentVersion));
  expect(await fresh.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
});

test('both archives retain the exact agent context budget source, blank rubric and local return',async({page,browser},testInfo)=>{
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
      await expect(example).toContainText('السعة الأكبر لا تعوّض قرارًا غير متاح');
      expect(readFileSync(folder+'learning-summary.md','utf8')).toContain('مختبر ميزانية السياق');
      expect(readFileSync(folder+'learning-summary.md','utf8')).toContain('خمس حالات إضافية');
      expect(readFileSync(folder+'rubric-evidence-'+slug+'.md','utf8')).toContain('لم يُفحص بعد');
      checkRun(recovered,root+'/training');
      await example.getByRole('link',{name:'ارجع لنفس المثال في فهرس هذا الملف'}).press('Enter');
      await expect(entry).toBeFocused();
      expect(await reader.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }
    expect(network).toEqual([]);
  }finally{await context.close();}
});
