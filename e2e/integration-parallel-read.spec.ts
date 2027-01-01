import { expect, test } from '@playwright/test';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import {getTopicLearningContent} from '../src/lib/learningContent';

const slug='frontend-backend-integration';
const route='/learn/'+slug;
const id='integration-parallel-read-proof';
const title='مختبر قراءتين: فشل واحد، هل توقّف الطلب الثاني؟';
function run(source:string){
  return spawnSync(process.execPath,['--input-type=module','-e',source],{
    env:{NODE_ENV:'test',PATH:process.env.PATH!},encoding:'utf8',timeout:5000,
  });
}
function verify(source:string){
  const base=run(source);
  expect(base.status,base.stderr).toBe(0);
  expect(base.stderr).toBe('');
  expect(base.stdout.trim().split('\n')).toEqual([
    'first rejection: notices still pending',
    'later: catalog=ERROR; notices=EMPTY',
    'other failure: catalog=READY(Camera); notices=ERROR',
    'reverse completion: catalog=READY(Camera); notices=EMPTY',
    'fulfilled string: catalog=INVALID_DATA; notices=READY',
    'fulfilled object: catalog=INVALID_DATA; notices=READY',
    'fulfilled null: catalog=INVALID_DATA; notices=READY',
    'fulfilled bad row: catalog=INVALID_DATA; notices=READY',
    'fulfilled blank: catalog=INVALID_DATA; notices=READY',
    'fulfilled sparse: catalog=INVALID_DATA; notices=READY',
    'fulfilled invalid notice: catalog=READY; notices=INVALID_DATA',
    'progressive: catalog=READY; notices=PENDING; group=pending',
    'progressive: catalog=READY; notices=ERROR; group=done',
    'progressive: catalog=PENDING; notices=ERROR; group=pending',
    'progressive: catalog=EMPTY; notices=ERROR; group=done',
    'progressive: catalog=INVALID_DATA; notices=PENDING; group=pending',
    'progressive: catalog=INVALID_DATA; notices=READY; group=done',
    'Local promises only; HTTP, UI, writes and cancellation NOT RUN',
  ]);
  for(const [before,after,diagnostic] of [
    ['return { state: "ERROR", rows: null };','return { state: "EMPTY", rows: [] };','failed vs empty'],
    ['panel(results[index])','panel(results[1-index])','failed vs empty'],
    ['Promise.allSettled(promises)','Promise.all(promises)','fixture catalog failure'],
    ['() => "GROUP_REJECTED"','() => "ALL_FULFILLED"','GROUP_REJECTED'],
    ['!Array.isArray(rows) ||','false ||','fulfilled invalid: string'],
    ['![...rows].every','!rows.every','fulfilled invalid: sparse'],
    ['typeof row === "string" && row.trim()','typeof row === "string"','fulfilled invalid: blank'],
    ['return { state: "INVALID_DATA", rows: null };','return { state: "EMPTY", rows: [] };','fulfilled invalid: string'],
    ['states[item.name] = panel({ status: "fulfilled", value });','states.notices = panel({ status: "fulfilled", value });','progressive early ready'],
    ['states[item.name] = panel({ status: "rejected", reason });','states.catalog = panel({ status: "rejected", reason });','progressive ready preserved'],
    ['let groupDone = false;', 'let groupDone = true;', 'progressive group not done'],
  ]){
    const changed=source.replace(before,after);
    expect(changed).not.toBe(source);
    const bad=run(changed);
    expect(bad.status).not.toBe(0);
    expect(bad.stderr).toContain(diagnostic);
  }
}
for(const javaScriptEnabled of [true,false]){
  test('actual promises distinguish aggregate rejection from independent read outcomes scripts '+javaScriptEnabled,async({browser,baseURL})=>{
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
      await expect(lab.locator('details')).toContainText('رفضت المجموعة، والتنبيهات لا تزال معلقة');
      await expect(lab.locator('details')).toContainText('مرتبة حسب مدخلاتها لا حسب وقت اكتمالها');
      await expect(lab.locator('details')).toContainText('ALL_FULFILLED');
      await expect(lab.locator('details')).toContainText('المصفوفة الفارغة الصحيحة فقط هي EMPTY');
      await expect(lab).toContainText('المثال لا يجري HTTP أو واجهة متصفح أو كتابة أو إلغاء طلب');
      await expect(lab).toContainText('عرض تدريجي قبل حسم المجموعة');
      await expect(lab).toContainText('ليست قياسًا لما عرضه متصفح');
      await page.evaluate(()=>{document.documentElement.style.fontSize='32px';});
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
      await page.evaluate(()=>document.documentElement.style.removeProperty('font-size'));
      if(javaScriptEnabled){
        await context.grantPermissions(['clipboard-read','clipboard-write']);
        await lab.getByRole('button',{name:'نسخ مختبر القراءتين المستقلتين'}).press('Enter');
        await expect.poll(()=>page.evaluate(()=>navigator.clipboard.readText())).toBe(source);
      }
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس الدرس'}).press('Enter');
      await expect(page.locator('#reader-example-index-link-'+id)).toBeFocused();
      await lab.getByRole('link',{name:'راجع وصول قراءة من جلسة انتهت'}).press('Enter');
      await expect(page.locator('#integration-session-switch-proof')).toBeFocused();
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }finally{await context.close();}
  });
}
test('both actual extracted ZIPs preserve exact parallel read fixture and limitations',async({page,browser},testInfo)=>{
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
      await expect(lab).toContainText('مرتبة حسب مدخلاتها لا حسب وقت اكتمالها');
      await expect(lab).toContainText('INVALID_DATA');
      expect(readFileSync(folder+'learning-summary.md','utf8')).toContain('Promise.all يرفض قبل حسم قراءة أخرى');
      expect(readFileSync(folder+'rubric-evidence-'+slug+'.md','utf8')).toContain('لم يُفحص بعد');
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس هذا الملف'}).press('Enter');
      await expect(entry).toBeFocused();
      expect(await reader.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
      expect(network).toEqual([]);
    }
  }finally{await context.close();}
});

test('genuine saved integration lesson keeps parallel read source and authoritative version offline',async({page,context})=>{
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
  verify((await lab.locator('pre code').textContent())!);
  await lab.locator('summary').press('Enter');
  await expect(lab.locator('details')).toContainText('مرتبة حسب مدخلاتها لا حسب وقت اكتمالها');
  await expect(fresh.locator('.learning-activities')).toHaveAttribute('data-offline-content-version',String(getTopicLearningContent(slug)!.contentVersion));
  expect(await fresh.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
});
