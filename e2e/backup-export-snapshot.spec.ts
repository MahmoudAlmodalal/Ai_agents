import { expect, test } from '@playwright/test';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import {getTopicLearningContent} from '../src/lib/learningContent';

const slug='project-operations-runbook';
const route='/learn/'+slug;
const id='backup-export-snapshot-proof';
const title='مختبر الاستعادة: القراءتان نجحتا، بس هل تمثلان نفس نقطة البيانات؟';
const run=(source:string)=>spawnSync('python3',['-I','-c',source],{
  env:{NODE_ENV:'test',PATH:process.env.PATH!},encoding:'utf8',timeout:10000,
});
function verify(source:string){
  const actual=run(source);
  expect(actual.status,actual.stderr).toBe(0);
  expect(actual.stderr).toBe('');
  expect(actual.stdout.trim().split('\n')).toEqual([
    'separate reads: available=1 status=approved integrity=ok fk-errors=0 rule-valid=False',
    'fresh source: available=0 status=approved',
    'one read transaction: available=1 status=pending integrity=ok fk-errors=0 rule-valid=True',
    'fresh source: available=0 status=approved',
    'deferred first read after commit: available=0 status=approved integrity=ok fk-errors=0 rule-valid=True',
    'fresh source: available=0 status=approved',
    'Synthetic sequential export only; real backup and service restore NOT RUN',
  ]);
  for(const [before,after,diagnostic] of [
    ['equipment_row = stock(reader) if read_before_commit else None','equipment_row = stock(reader)',"AssertionError: ('deferred first read after commit', 'export'"],
    ['if use_snapshot:','if False:',"AssertionError: ('one read transaction', 'export'"],
    ['valid_pair = pair in [(1, "pending"), (0, "approved")]','valid_pair = integrity == "ok" and not foreign_errors',"AssertionError: ('separate reads', 'export'"],
    ["UPDATE requests SET status='approved'","UPDATE requests SET status='pending'","AssertionError: ('fresh source'"],
  ]){
    const changed=source.replace(before,after);
    expect(changed).not.toBe(source);
    const bad=run(changed);
    expect(bad.status).not.toBe(0);
    expect(bad.stderr).toContain(diagnostic);
  }
}
for(const javaScriptEnabled of [true,false]){
  test('actual SQLite read snapshot retains coherent exported pair after independent commit scripts '+javaScriptEnabled,async({browser,baseURL})=>{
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
      await expect(lab.locator('details')).toContainText('rule-valid=False');
      await expect(lab.locator('details')).toContainText('available=1 status=pending');
      await expect(lab.locator('details')).toContainText('available=0 status=approved');
      await expect(lab.locator('details')).toContainText('BEGIN DEFERRED → COMMIT (writer) → SELECT (reader)');
      await expect(lab).toContainText('ليست اختبار أداة backup حقيقية');
      if(javaScriptEnabled){
        await context.grantPermissions(['clipboard-read','clipboard-write']);
        await lab.getByRole('button',{name:'نسخ مختبر اتساق لقطة التصدير'}).press('Enter');
        await expect.poll(()=>page.evaluate(()=>navigator.clipboard.readText())).toBe(source);
      }
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس الدرس'}).press('Enter');
      await expect(page.locator('#reader-example-index-link-'+id)).toBeFocused();
      await lab.getByRole('link',{name:'راجع التحقق من هوية النسخة قبل الاستعادة'}).press('Enter');
      await expect(page.locator('#backup-identity-proof')).toBeFocused();
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
      await page.evaluate(()=>{document.documentElement.style.fontSize='32px';});
      expect(await page.evaluate(()=>getComputedStyle(document.documentElement).fontSize)).toBe('32px');
      await expect(lab.locator('details')).toContainText('BEGIN DEFERRED → COMMIT (writer) → SELECT (reader)');
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }finally{await context.close();}
  });
}
test('saved operations lesson preserves the three exact snapshot cases and current revision offline',async({page,context})=>{
  await page.setViewportSize({width:320,height:800});await page.goto(route+'#'+id);
  const source=(await page.getByRole('region',{name:title,exact:true}).locator('pre code').textContent())!;
  await expect.poll(()=>page.evaluate(()=>Boolean(navigator.serviceWorker?.controller)),{timeout:20000}).toBe(true);
  await page.getByRole('button',{name:'حفظ للمطالعة بدون إنترنت',exact:true}).click();
  const saved=page.getByRole('button',{name:'إزالة النسخة المحفوظة بدون إنترنت',exact:true});
  const error=page.locator('[aria-label="أدوات قراءة الموضوع"]').getByRole('alert');
  await expect(saved.or(error)).toBeVisible({timeout:90000});if(await error.isVisible())throw Error(await error.innerText());
  const fresh=await context.newPage();await fresh.setViewportSize({width:320,height:800});
  const cdp=await context.newCDPSession(fresh);await cdp.send('Network.enable');await cdp.send('Network.setCacheDisabled',{cacheDisabled:true});
  await page.close();await context.setOffline(true);expect((await fresh.goto(route+'#'+id))?.fromServiceWorker()).toBe(true);
  const lab=fresh.getByRole('region',{name:title,exact:true});await expect(lab.getByRole('heading')).toBeFocused();
  const actual=(await lab.locator('pre code').textContent())!;expect(actual).toBe(source);verify(actual);
  await lab.locator(':scope > details > summary').press('Enter');
  await expect(lab).toContainText('BEGIN DEFERRED → COMMIT (writer) → SELECT (reader)');
  await expect(fresh.locator('.learning-activities')).toHaveAttribute('data-offline-content-version',String(getTopicLearningContent(slug)!.contentVersion));
});
test('both extracted archives preserve exact synthetic snapshot experiment and limitations',async({page,browser},testInfo)=>{
  await page.goto(route+'#'+id);
  const source=(await page.getByRole('region',{name:title,exact:true}).locator('pre code').textContent())!;
  await page.goto('/dashboard');
  await expect(page.getByTestId('archive-readiness')).toContainText('الحزمتان جاهزتان للتجهيز',{timeout:30000});
  const context=await browser.newContext({offline:true,javaScriptEnabled:false,viewport:{width:320,height:800}});
  try{
    const reader=await context.newPage(), network:string[]=[];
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
      const actual=(await lab.locator('pre code').textContent())!;
      expect(actual).toBe(source);
      verify(actual);
      await lab.locator(':scope > details > summary').press('Enter');
      await expect(lab).toContainText('rule-valid=False');
      await expect(lab).toContainText('BEGIN DEFERRED → COMMIT (writer) → SELECT (reader)');
      expect(readFileSync(folder+'learning-summary.md','utf8')).toContain('قد تجمع قراءتان منفصلتان صفوفًا من نقطتي بيانات مختلفتين');
      expect(readFileSync(folder+'learning-summary.md','utf8')).toContain('BEGIN DEFERRED قبل الالتزام');
      expect(readFileSync(folder+'rubric-evidence-'+slug+'.md','utf8')).toContain('لم يُفحص بعد');
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس هذا الملف'}).press('Enter');
      await expect(entry).toBeFocused();
      expect(await reader.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
      expect(network).toEqual([]);
    }
  }finally{await context.close();}
});
