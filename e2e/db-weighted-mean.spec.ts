import { expect, test } from '@playwright/test';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import {getTopicLearningContent} from '../src/lib/learningContent';

const slug='database-performance-engineering';
const route='/learn/'+slug;
const id='db-weighted-mean-proof';
const title='مختبر SQL: هل متوسط متوسطات المجموعات هو المتوسط الكلي؟';
function run(source:string){
  return spawnSync('python3',['-I','-B','-c',source],{
    env:{NODE_ENV:'test',PATH:process.env.PATH!},encoding:'utf8',timeout:5000,
  });
}
function verify(source:string){
  const base=run(source);
  expect(base.status,base.stderr).toBe(0);
  expect(base.stderr).toBe('');
  expect(base.stdout.trim().split('\n')).toEqual([
    "('A', 3, 2, 10, 5.0)",
    "('B', 4, 4, 80, 20.0)",
    "('C', 2, 0, None, None)",
    "('D', 1, 1, 0, 0.0)",
    "raw: expected=10 known=7 total=90 complete=None",
    "mean of groups=8.333; integer=12",
    "known weighted=12.857; zero-imputed=9.000",
    "C only: expected=2 known=0 known mean=None",
    "overlapping tags: [('X', 4, 3, 30), ('Y', 7, 5, 80)]",
    "overlap pooled: expected=11 known=8 total=110 mean=13.750",
    "shared identity: [('B', 1, 2)]",
    "unique slots: expected=10 known=7 total=90 mean=12.857",
    "SUM(DISTINCT duration)=30, not the total 90",
    "SQLite fixtures only; real latency, PostgreSQL and UI NOT RUN",
  ]);
  for(const [before,after,diagnostic] of [
    ['COUNT(duration) AS n','COUNT(*) AS n','group coverage'],
    ['1.0*SUM(total)/NULLIF(SUM(n),0),','AVG(mean),','weighted known mean'],
    ['1.0*SUM(total)/NULLIF(SUM(n),0),','SUM(total)/NULLIF(SUM(n),0),','weighted known mean'],
    ['CASE WHEN SUM(n)=SUM(expected)','CASE WHEN 1=1','combined full mean'],
    ['AVG(duration) AS mean','COALESCE(AVG(duration),0) AS mean','group coverage'],
    ['SELECT DISTINCT batch,slot FROM membership','SELECT batch,slot FROM membership','unique pooled slots'],
    ['SELECT DISTINCT batch,slot FROM membership','SELECT batch,slot FROM membership GROUP BY slot','unique pooled slots'],
    ['COUNT(s.duration), SUM(s.duration), AVG(s.duration),','COUNT(s.duration), SUM(DISTINCT s.duration), AVG(s.duration),','unique pooled slots'],
    ['HAVING COUNT(*) > 1','HAVING COUNT(*) > 2','overlap identity'],
    ['ON s.batch=m.batch AND s.slot=m.slot','ON s.slot=m.slot','tag rows'],
  ]){
    const changed=source.replace(before,after);
    expect(changed).not.toBe(source);
    const bad=run(changed);
    expect(bad.status).not.toBe(0);
    expect(bad.stderr).toContain(diagnostic);
  }
}
for(const javaScriptEnabled of [true,false]){
  test('actual SQLite queries distinguish pooled known mean and group means scripts '+javaScriptEnabled,async({browser,baseURL})=>{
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
      await expect(lab.locator('details')).toContainText('هو متوسط المعلوم فقط');
      await expect(lab.locator('details')).toContainText('المقام صفر');
      await expect(lab.locator('details')).toContainText('قياس B-1 محسوب مرتين');
      await expect(lab.locator('details')).toContainText('SUM(DISTINCT duration)');
      await expect(lab.locator('details')).toContainText('لا تخلط هوية القياس مع قيمته');
      await expect(lab).toContainText('لم يُنفّذ PostgreSQL أو واجهة أو قياس زمن فعلي');
      if(javaScriptEnabled){
        await context.grantPermissions(['clipboard-read','clipboard-write']);
        await lab.getByRole('button',{name:'نسخ مختبر متوسط القياسات المعلومة'}).press('Enter');
        await expect.poll(()=>page.evaluate(()=>navigator.clipboard.readText())).toBe(source);
      }
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس الدرس'}).press('Enter');
      await expect(page.locator('#reader-example-index-link-'+id)).toBeFocused();
      await lab.getByRole('link',{name:'راجع الفترات الناقصة والصفر المؤكد'}).press('Enter');
      await expect(page.locator('#db-coverage-aggregate-proof')).toBeFocused();
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }finally{await context.close();}
  });
}
test('both actual extracted ZIPs preserve exact SQLite weighted mean fixture and limitations',async({page,browser},testInfo)=>{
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
      const unpack=spawnSync('python3',['-m','zipfile','-e',await file.path(),root],{encoding:'utf8'});
      expect(unpack.status,unpack.stderr).toBe(0);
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
      await expect(lab).toContainText('المقام صفر');
      expect(readFileSync(folder+'learning-summary.md','utf8')).toContain('المتوسط المعلوم الحقيقي 90/7');
      expect(readFileSync(folder+'learning-summary.md','utf8')).toContain('11 عضوية، 8 معلومة، مجموع 110');
      await expect(lab).toContainText('قياس B-1 محسوب مرتين');
      expect(readFileSync(folder+'rubric-evidence-'+slug+'.md','utf8')).toContain('لم يُفحص بعد');
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس هذا الملف'}).press('Enter');
      await expect(entry).toBeFocused();
      expect(await reader.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
      expect(network).toEqual([]);
    }
  }finally{await context.close();}
});

test('genuine saved database lesson keeps weighted mean source and authoritative version offline',async({page,context})=>{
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
  const cached=(await lab.locator('pre code').textContent())!;
  expect(cached).toBe(source);
  verify(cached);
  await lab.locator('summary').press('Enter');
  await expect(lab.locator('details')).toContainText('المقام صفر');
  await expect(fresh.locator('.learning-activities')).toHaveAttribute('data-offline-content-version',String(getTopicLearningContent(slug)!.contentVersion));
  expect(await fresh.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
});
