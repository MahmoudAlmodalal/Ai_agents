import { expect,test } from '@playwright/test';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { getTopicLearningContent } from '../src/lib/learningContent';

const slug='python-backend-foundation';
const anchor='python-decimal-policy-proof';
const title='مختبر: نفس القياسات، مجموع مختلف بعد التقريب';
const output=[
  'float sum: 0.30000000000000004',
  'decimal sum: 0.3',
  'Decimal from float matches text: False',
  'rounded rows: 1.01 1.01',
  'round each then sum: 2.02',
  'sum originals then round: 2.01',
  'originals unchanged: 1.005 1.005',
  'zero: accept 0',
  'max: accept 999.999',
  'too large: reject',
  'too precise: reject',
  'negative: reject',
  'not finite: reject',
  'exponent: reject',
  'boolean: reject',
  'JSON number: reject',
  'exact aggregate: 1000.005 display: 1000.01',
  'narrow aggregate: 1000 inexact: True',
  'later display of rounded aggregate: 1000.00',
  'guarded narrow aggregate: rejected before display',
  'stored inputs unchanged; exact display: 1000.01',
  'first operation: 1.23 inexact: True',
  'next exact value: 0.5 sticky inexact: True',
  'cleared flags; exact: 0.5 inexact: False',
  'trailing zero: 1.20 rounded: True inexact: False',
  'Rounded trap rejected exact value with fewer trailing zeros',
].join('\n');
function run(source:string){
  const execute=(code:string)=>spawnSync('python3',['-I','-c',code],{
    env:{NODE_ENV:'test',PATH:process.env.PATH!},encoding:'utf8',timeout:5000,
  });
  const actual=execute(source);
  expect(actual.status,actual.stderr).toBe(0);
  expect(actual.stderr).toBe('');
  expect(actual.stdout.trim()).toBe(output);
  for(const [before,after,diagnostic] of [
    ['ROUND_HALF_UP','ROUND_HALF_EVEN','AssertionError'],
    ['narrow.prec = 4','narrow.prec = 28','AssertionError'],
    ['guarded.traps[Inexact] = True','guarded.traps[Inexact] = False','unexpected precision loss accepted'],
    ['inspection.clear_flags()\n    exact = read_kg("0.2")','exact = read_kg("0.2")','AssertionError'],
    ['inspection.traps[Rounded] = True','inspection.traps[Rounded] = False','expected Rounded for scale change'],
    ['inspection.prec = 3','inspection.prec = 4','AssertionError'],
  ] as const){
    const wrong=source.replaceAll(before,after);
    expect(wrong).not.toBe(source);
    const mismatch=execute(wrong);
    expect(mismatch.status).not.toBe(0);
    expect(mismatch.stderr).toContain(diagnostic);
  }
}

for(const javaScriptEnabled of [true,false]){
  test('decimal data and rounding order differ with the same original values (scripts '+javaScriptEnabled+')',async({browser,baseURL})=>{
    const context=await browser.newContext({baseURL,javaScriptEnabled,viewport:{width:320,height:800}});
    try{
      const page=await context.newPage();
      await page.goto('/learn/'+slug+'#reader-example-index');
      const index=page.locator('#reader-example-index');
      if(await index.locator('..').getAttribute('open')===null)await index.press('Enter');
      await page.getByRole('link',{name:title,exact:true}).press('Enter');
      const lab=page.getByRole('region',{name:title,exact:true});
      await expect(lab.getByRole('heading')).toBeFocused();
      const source=(await lab.locator('pre code').textContent())!;
      run(source);
      const reveal=lab.locator('summary');
      expect((await reveal.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await reveal.press('Enter');
      const expected=lab.getByLabel('مخرجات سياسة التقريب المتوقعة');
      expect(await expected.textContent()).toBe(output);
      expect(await expected.evaluate(el=>[getComputedStyle(el).direction,el.scrollWidth<=el.clientWidth])).toEqual(['ltr',true]);
      await expect(lab).toContainText('وضّح سياسة التقرير ولا تغيّر المصدر');
      await expect(lab).toContainText('الدقة 28 تكفي لهذه العينات الصغيرة فقط');
      await expect(lab).toContainText('لا يعني الحساب وحده دقة جهاز القياس');
      await expect(lab).toContainText('رفع الدقة لاحقًا قبل عرض الناتج لا يستعيد الأجزاء المفقودة');
      await expect(lab).toContainText('علامات السياق تخص ما حدث منذ آخر تصفير');
      await page.evaluate(()=>document.documentElement.style.fontSize='32px');
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
      await page.evaluate(()=>document.documentElement.style.fontSize='');
      if(javaScriptEnabled){
        await context.grantPermissions(['clipboard-read','clipboard-write']);
        await lab.getByRole('button',{name:'نسخ مختبر سياسة التقريب'}).press('Enter');
        await expect.poll(()=>page.evaluate(()=>navigator.clipboard.readText())).toBe(source);
      }
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس الدرس'}).press('Enter');
      await expect(page.locator('#reader-example-index-link-'+anchor)).toBeFocused();
      await lab.getByRole('link',{name:'راجع فحص نوع الإدخال وقت التشغيل'}).press('Enter');
      await expect(page.locator('#python-type-hints-lab')).toBeFocused();
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }finally{await context.close();}
  });
}

test('both extracted offline archives retain the precise original measurement lab',async({page,browser},testInfo)=>{
  await page.goto('/dashboard');
  await expect(page.getByTestId('archive-readiness')).toContainText('الحزمتان جاهزتان للتجهيز',{timeout:30000});
  const context=await browser.newContext({offline:true,javaScriptEnabled:false,viewport:{width:320,height:800}});
  try{
    const reader=await context.newPage();
    const requests:string[]=[];
    reader.on('request',r=>{if(/^https?:/.test(r.url()))requests.push(r.url())});
    for(const [label,kind] of [['تنزيل مواد المسار فقط','materials'],['تنزيل الحزمة مع سجلاتي','personal']] as const){
      const [file]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:label,exact:true}).press('Enter')]);
      const root=testInfo.outputPath(kind);
      const extract=spawnSync('python3',['-m','zipfile','-e',await file.path(),root],{encoding:'utf8'});
      expect(extract.status,extract.stderr).toBe(0);
      const folder=root+'/course/topics/'+slug+'/';
      await reader.goto(pathToFileURL(folder+'lesson.html').href);
      const entry=reader.locator('#archive-example-link-'+anchor);
      await entry.press('Enter');
      const lab=reader.getByRole('region',{name:title,exact:true});
      await expect(lab.getByRole('heading')).toBeFocused();
      run((await lab.locator('pre code').textContent())!);
      await lab.locator(':scope > details > summary').press('Enter');
      expect(await lab.getByLabel('مخرجات سياسة التقريب المتوقعة').textContent()).toBe(output);
      expect(readFileSync(folder+'learning-summary.md','utf8')).toContain('دقة القياس وسياسة التقريب');
      expect(readFileSync(folder+'rubric-evidence-'+slug+'.md','utf8')).toContain('لم يُفحص بعد');
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس هذا الملف'}).press('Enter');
      await expect(entry).toBeFocused();
      expect(requests).toEqual([]);
      expect(await reader.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }
  }finally{await context.close();}
});

test('saved decimal lesson retains the exact source, output and version when offline',async({page,context})=>{
  await page.setViewportSize({width:320,height:800});
  const route='/learn/'+slug+'#'+anchor;
  await page.goto(route);
  const source=(await page.getByRole('region',{name:title,exact:true}).locator('pre code').textContent())!;
  await expect.poll(()=>page.evaluate(()=>Boolean(navigator.serviceWorker?.controller)),{timeout:20000}).toBe(true);
  await page.getByRole('button',{name:'حفظ للمطالعة بدون إنترنت',exact:true}).press('Enter');
  const saved=page.getByRole('button',{name:'إزالة النسخة المحفوظة بدون إنترنت',exact:true});
  const error=page.getByRole('group',{name:'أدوات قراءة الموضوع'}).getByRole('alert');
  await expect(saved.or(error)).toBeVisible({timeout:90000});
  if(await error.isVisible())throw Error(await error.innerText());
  const fresh=await context.newPage();
  await fresh.setViewportSize({width:320,height:800});
  const cdp=await context.newCDPSession(fresh);
  await cdp.send('Network.enable');
  await cdp.send('Network.setCacheDisabled',{cacheDisabled:true});
  await context.setOffline(true);await page.close();
  expect((await fresh.goto(route))?.fromServiceWorker()).toBe(true);
  const lab=fresh.getByRole('region',{name:title,exact:true});
  await expect(lab.getByRole('heading')).toBeFocused();
  const recovered=(await lab.locator('pre code').textContent())!;
  expect(recovered).toBe(source);
  run(recovered);
  await lab.locator('summary').press('Enter');
  expect(await lab.getByLabel('مخرجات سياسة التقريب المتوقعة').textContent()).toBe(output);
  await expect(lab).toContainText('علامات السياق تخص ما حدث منذ آخر تصفير');
  await expect(fresh.locator('.learning-activities')).toHaveAttribute('data-offline-content-version',String(getTopicLearningContent(slug)!.contentVersion));
  expect(await fresh.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
});
