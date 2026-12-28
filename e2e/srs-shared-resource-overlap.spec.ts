import {expect,test,type Locator} from '@playwright/test';
import {spawnSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {getTopicLearningContent} from '../src/lib/learningContent';

const slug='srs',route='/learn/'+slug,id='srs-shared-resource-overlap';
const title='تدريب قبول: المحطة فاضية، بس المشرف مش متاح';
const scenarios=[
  ['C1','R1 / K2 · 09:10–09:20','reviewer','رفض: تعارض المشرف.'],
  ['C2','R2 / K1 · 09:10–09:20','bench','رفض: تعارض المحطة.'],
  ['C3','R1 / K1 · 09:10–09:20','both','رفض: تعارض الموردين.'],
  ['C4','R2 / K2 · 09:10–09:20','allow','قبول وفق العقد الافتراضي.'],
  ['C5','R1 / K1 · 09:30–09:45','allow','قبول عند الحد.'],
  ['C6','R3 / K3 · 09:10–09:20','allow','قبول: الموعد الملغى لا يحجز المورد.'],
  ['C7','R2 / K2 · 09:30–09:30','invalid','رفض: مدة غير صالحة.'],
] as const;

const base=[
  {reviewer:'R1',bench:'K1',start:540,end:570,confirmed:true},
  {reviewer:'R3',bench:'K3',start:540,end:570,confirmed:false},
];

async function verifyQuestions(section:Locator){
  await expect(section.getByRole('group',{name:'جدول الموعدين الابتدائيين'})).toBeVisible();
  await expect(section.locator('[data-overlap-baseline="A1"]')).toContainText('A1 · CONFIRMED');
  await expect(section.locator('[data-overlap-baseline="A1"]')).toContainText('09:00–09:30');
  await expect(section.locator('[data-overlap-baseline="A2"]')).toContainText('A2 · CANCELLED');
  await expect(section.locator('[data-overlap-baseline="A2"]')).toContainText('09:00–09:30');
  expect(await section.locator('[data-overlap-baseline="A1"] bdi').allTextContents()).toEqual(['A1 · CONFIRMED','R1','K1','09:00–09:30']);
  expect(await section.locator('[data-overlap-baseline="A2"] bdi').allTextContents()).toEqual(['A2 · CANCELLED','R3','K3','09:00–09:30']);
  await expect(section.locator('[data-overlap-case]')).toHaveCount(7);
  await expect(section).toContainText('لا تجمع نتائج الحالات فوق بعضها');
  await expect(section).toContainText('newStart < oldEnd && oldStart < newEnd');
  // Evaluate only the fictional acceptance expectations, not a product or API.
  for(const [id,description,expected] of scenarios){
    const printed=await section.locator('[data-overlap-case="'+id+'"] bdi').textContent();
    expect(printed).toBe(description);
    const parsed=description.match(/^(R\d+) \/ (K\d+) · (\d\d):(\d\d)–(\d\d):(\d\d)$/)!;
    const [,reviewer,bench,h1,m1,h2,m2]=parsed;
    const start=Number(h1)*60+Number(m1),end=Number(h2)*60+Number(m2);
    const overlapping=base.filter(row=>row.confirmed&&start<row.end&&row.start<end);
    const r=overlapping.some(row=>row.reviewer===reviewer),k=overlapping.some(row=>row.bench===bench);
    expect(end<=start?'invalid':r&&k?'both':r?'reviewer':k?'bench':'allow').toBe(expected);
    if(id==='C1'||id==='C2')expect(overlapping.some(row=>row.reviewer===reviewer&&row.bench===bench)).toBe(false);
  }
  await expect(section.getByRole('group',{name:'مهمة تطبيق القاعدة في مشروعك'})).toContainText('لم تُفحص بعد');
}

async function verifyAnswers(section:Locator){
  const summary=section.locator(':scope > details > summary'),details=summary.locator('..');
  expect((await summary.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await expect(details).not.toHaveAttribute('open','');
  await expect(section.locator('[data-overlap-answer="C1"]')).toBeHidden();
  await summary.press('Enter');await expect(summary).toBeFocused();
  await expect(details).toHaveAttribute('open','');
  for(const [id,,expected,label] of scenarios){
    const result=section.locator('[data-overlap-answer="'+id+'"]');
    await expect(result).toBeVisible();await expect(result).toContainText(label);
    await expect(result).toContainText(expected==='allow'?(id==='C4'?'إضافة موعد مؤكّد واحد':'إضافة موعد واحد صحيح'):expected==='invalid'||expected==='both'||expected==='reviewer'||expected==='bench'?'دون موعد جديد':'');
  }
  await expect(details).toContainText('بتفلت الحالتان 1 و2');
  await expect(section).toContainText('لم تُنفّذ على تطبيق أو قاعدة');
}

for(const javaScriptEnabled of [true,false]){
  test('shared-resource SRS exercise preserves native questions, answers and exact return scripts '+javaScriptEnabled,async({browser,baseURL})=>{
    const context=await browser.newContext({baseURL,javaScriptEnabled,viewport:{width:320,height:800}});
    try{
      const page=await context.newPage();await page.goto(route);
      const index=page.locator('#reader-example-index');await index.press('Enter');
      await index.locator('..').getByRole('link',{name:title,exact:true}).press('Enter');
      await expect(page).toHaveURL(route+'#'+id);
      const section=page.getByRole('region',{name:title,exact:true});
      await expect(section.getByRole('heading',{name:title,exact:true})).toBeFocused();
      await verifyQuestions(section);await verifyAnswers(section);
      for(const font of [16,32]){
        await page.evaluate(font=>document.documentElement.style.setProperty('font-size',font+'px','important'),font);
        expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
      }
      await section.getByRole('link',{name:'ارجع لنفس المثال في فهرس الدرس'}).press('Enter');
      await expect(page.locator('#reader-example-index-link-'+id)).toBeFocused();
    }finally{await context.close();}
  });
}

test('saved SRS exercise retains hypothetical cases, answers and current version in genuine offline HTML',async({page,context})=>{
  await page.setViewportSize({width:320,height:800});await page.goto(route+'#'+id);
  await expect.poll(()=>page.evaluate(()=>Boolean(navigator.serviceWorker?.controller)),{timeout:20000}).toBe(true);
  await page.getByRole('button',{name:'حفظ للمطالعة بدون إنترنت',exact:true}).click();
  const saved=page.getByRole('button',{name:'إزالة النسخة المحفوظة بدون إنترنت',exact:true});
  await expect(saved).toBeVisible({timeout:90000});
  const fresh=await context.newPage();await fresh.setViewportSize({width:320,height:800});
  const cdp=await context.newCDPSession(fresh);await cdp.send('Network.enable');await cdp.send('Network.setCacheDisabled',{cacheDisabled:true});
  await page.close();await context.setOffline(true);
  expect((await fresh.goto(route+'#'+id))?.fromServiceWorker()).toBe(true);
  const section=fresh.getByRole('region',{name:title,exact:true});
  await verifyQuestions(section);await verifyAnswers(section);
  await expect(fresh.locator('.learning-activities')).toHaveAttribute('data-offline-content-version',String(getTopicLearningContent(slug)!.contentVersion));
  expect(await fresh.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
});

test('both extracted course archives preserve the shared-resource exercise and a blank rubric',async({page,browser},testInfo)=>{
  await page.goto('/dashboard');
  await expect(page.getByTestId('archive-readiness')).toContainText('الحزمتان جاهزتان للتجهيز',{timeout:30000});
  const context=await browser.newContext({offline:true,javaScriptEnabled:false,viewport:{width:320,height:800}});
  try{
    const reader=await context.newPage(),network:string[]=[];
    reader.on('request',req=>{if(/^https?:/.test(req.url()))network.push(req.url());});
    for(const [label,kind] of [['تنزيل مواد المسار فقط','materials'],['تنزيل الحزمة مع سجلاتي','personal']] as const){
      const [download]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:label,exact:true}).press('Enter')]);
      const root=testInfo.outputPath(kind),unzip=spawnSync('python3',['-m','zipfile','-e',await download.path(),root],{encoding:'utf8'});
      expect(unzip.status,unzip.stderr).toBe(0);
      const folder=root+'/course/topics/'+slug+'/';
      await reader.goto(pathToFileURL(folder+'lesson.html').href);
      const entry=reader.locator('#archive-example-link-'+id);await entry.press('Enter');
      const section=reader.getByRole('region',{name:title,exact:true});
      await expect(section.getByRole('heading',{name:title,exact:true})).toBeFocused();
      await verifyQuestions(section);await verifyAnswers(section);
      expect(readFileSync(folder+'learning-summary.md','utf8')).toContain('المشرف والمحطة موردان مستقلان');
      expect(readFileSync(folder+'rubric-evidence-'+slug+'.md','utf8')).toContain('لم يُفحص بعد');
      await section.getByRole('link',{name:'ارجع لنفس المثال في فهرس هذا الملف'}).press('Enter');
      await expect(entry).toBeFocused();
      expect(await reader.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }
    expect(network).toEqual([]);
  }finally{await context.close();}
});
