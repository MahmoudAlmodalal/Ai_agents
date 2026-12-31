import { expect,test } from '@playwright/test';
import { spawnSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import { getTopicLearningContent } from '../src/lib/learningContent';
import { observeWorkerReadiness } from './support/worker-readiness';

const route='/learn/frontend-architecture-planning';
const id='frontend-task-dependency-proof';
const title='مختبر التخطيط: كل مهمة تنتظر الثانية، من وين نبدأ؟';
function run(source:string){
  const result=spawnSync('python3',['-I','-c',source],{
    env:{NODE_ENV:'test',PATH:process.env.PATH!},encoding:'utf8',timeout:30000,
  });
  expect(result.status,result.stderr).toBe(0);
  expect(result.stderr).toBe('');
  expect(result.stdout.trim().split('\n')).toEqual([
    "normal ORDERABLE [['A', 'B'], ['C'], ['D']] [] executed=0",
    "missing UNKNOWN_DEPENDENCY [] ['Z'] executed=0",
    "duplicate DUPLICATE_ID [] ['A'] executed=0",
    "cycle CYCLE_OR_BLOCKED [['B']] ['A', 'C', 'D'] executed=0",
    "self CYCLE_OR_BLOCKED [] ['A'] executed=0",
    "normal-detail NOT_NEEDED [] [] executed=0",
    "invalid-detail NOT_REVIEWED [] [] executed=0",
    "cycle-detail CLASSIFIED ['A', 'C'] ['D'] executed=0",
    "self-detail CLASSIFIED ['A'] [] executed=0",
    "two-cycles CLASSIFIED ['A', 'C', 'X', 'Y'] ['D', 'E', 'Z'] executed=0",
  ]);
  for(const [before,after,label] of [
    ['if waits_for_itself(task)','if True','cycle-detail'],
    ['waiting.extend(graph[dep])','pass','cycle-detail'],
    ['if dep == start:','if dep in graph:','cycle-detail'],
  ]){
    const mutant=source.replace(before,after);
    expect(mutant).not.toBe(source);
    const bad=spawnSync('python3',['-I','-c',mutant],{
      env:{NODE_ENV:'test',PATH:process.env.PATH!},encoding:'utf8',timeout:5000,
    });
    expect(bad.status).not.toBe(0);
    expect(bad.stderr).toContain("AssertionError: ('"+label+"'");
  }
}

for(const javaScriptEnabled of [true,false]){
  test('frontend task dependency plan structure at 320px scripts '+javaScriptEnabled,async({browser,baseURL})=>{
    const context=await browser.newContext({baseURL,javaScriptEnabled,viewport:{width:320,height:800}});
    try{
      const page=await context.newPage();
      await page.goto(route+'#'+id);
      const lab=page.getByRole('region',{name:title,exact:true});
      await expect(lab.getByRole('heading')).toBeFocused();
      const source=(await lab.locator('pre code').textContent())!;
      run(source);
      const summary=lab.locator('summary');
      expect((await summary.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await summary.press('Enter');
      await expect(lab.getByRole('listitem')).toHaveCount(7);
      await expect(lab).toContainText('لا يكفي أن تصل D إلى الدورة');
      await page.evaluate(()=>document.documentElement.style.fontSize='32px');
      await expect(lab.locator('details')).toContainText('CYCLE_OR_BLOCKED');
      await expect(lab.locator('details')).toContainText('UNKNOWN_DEPENDENCY');
      await expect(lab.locator('details')).toContainText('قائمة المتوقفين ليست قائمة أعضاء الدورة');
      await expect(lab).toContainText('ليس دليلًا على اعتماد المدخلات أو تشغيل بناء أو قبول مهمة');
      if(javaScriptEnabled){
        await context.grantPermissions(['clipboard-read','clipboard-write']);
        await lab.getByRole('button',{name:'نسخ مختبر ترتيب اعتماديات المهام'}).press('Enter');
        await expect.poll(()=>page.evaluate(()=>navigator.clipboard.readText())).toBe(source);
      }
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس الدرس'}).press('Enter');
      await expect(page.locator('#reader-example-index-link-'+id)).toBeFocused();
      await lab.getByRole('link',{name:'راجع فحص جاهزية المدخلات بعد ترتيب الخطة'}).press('Enter');
      await expect(page.locator('#frontend-task-readiness-example')).toBeFocused();
    }finally{await context.close();}
  });
}

test('saved task dependencies keep exact cycle evidence and edition offline',async({page,context,baseURL})=>{
  await page.setViewportSize({width:320,height:800});
  const readiness=observeWorkerReadiness(page,new URL(baseURL!).origin);
  await page.goto(route+'#'+id);
  const original=(await page.getByRole('region',{name:title,exact:true}).locator('pre code').textContent())!;
  await readiness.wait();
  await page.getByRole('button',{name:'حفظ للمطالعة بدون إنترنت',exact:true}).press('Enter');
  const saved=page.getByRole('button',{name:'إزالة النسخة المحفوظة بدون إنترنت',exact:true});
  const error=page.locator('[aria-label="أدوات قراءة الموضوع"]').getByRole('alert');
  await expect(saved.or(error)).toBeVisible({timeout:90000});
  if(await error.isVisible())throw Error(await error.innerText());
  const fresh=await context.newPage();
  await fresh.setViewportSize({width:320,height:800});
  const cdp=await context.newCDPSession(fresh);
  await cdp.send('Network.enable');await cdp.send('Network.setCacheDisabled',{cacheDisabled:true});
  await page.close();await context.setOffline(true);
  expect((await fresh.goto(route+'#'+id))?.fromServiceWorker()).toBe(true);
  const lab=fresh.getByRole('region',{name:title,exact:true});
  const recovered=(await lab.locator('pre code').textContent())!;
  expect(recovered).toBe(original);run(recovered);
  await lab.locator(':scope > details > summary').press('Enter');
  await expect(lab).toContainText('لا يكفي أن تصل D إلى الدورة');
  await expect(fresh.locator('[data-offline-content-version]')).toHaveAttribute('data-offline-content-version',String(getTopicLearningContent('frontend-architecture-planning')!.contentVersion));
  expect(await fresh.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
});

test('both actual extracted ZIPs preserve the task dependency example',async({page,browser},testInfo)=>{
  await page.goto(route+'#'+id);
  const original=(await page.getByRole('region',{name:title,exact:true}).locator('pre code').textContent())!;
  await page.goto('/dashboard');
  await expect(page.getByTestId('archive-readiness')).toContainText('الحزمتان جاهزتان للتجهيز',{timeout:30000});
  const context=await browser.newContext({offline:true,javaScriptEnabled:false,viewport:{width:320,height:800}});
  try{
    const reader=await context.newPage();
    for(const [label,kind] of [['تنزيل مواد المسار فقط','materials'],['تنزيل الحزمة مع سجلاتي','personal']] as const){
      const [file]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:label,exact:true}).press('Enter')]);
      const root=testInfo.outputPath(kind);
      const unzip=spawnSync('python3',['-m','zipfile','-e',await file.path(),root],{encoding:'utf8'});
      expect(unzip.status,unzip.stderr).toBe(0);
      await reader.goto(pathToFileURL(root+'/course/topics/frontend-architecture-planning/lesson.html').href);
      const entry=reader.locator('#archive-example-link-'+id);
      await entry.press('Enter');
      const lab=reader.getByRole('region',{name:title,exact:true});
      await expect(lab.getByRole('heading')).toBeFocused();
      const recovered=(await lab.locator('pre code').textContent())!;
      expect(recovered).toBe(original);run(recovered);
      await lab.locator(':scope > details > summary').press('Enter');
      await expect(lab).toContainText('CYCLE_OR_BLOCKED');
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس هذا الملف',exact:true}).press('Enter');
      await expect(entry).toBeFocused();
      expect(await reader.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }
  }finally{await context.close();}
});
