import {expect,test} from '@playwright/test';
import {spawnSync} from 'node:child_process';
import {existsSync,readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {getTopicLearningContent} from '../src/lib/learningContent';

const slug='project-portfolio-entry',route='/learn/'+slug;
const id='portfolio-sample-mix-proof';
const title='مختبر Portfolio: المتوسط انخفض، بس كل فئة صارت أبطأ';
const run=(source:string)=>spawnSync('python3',['-I','-c',source],{
  env:{NODE_ENV:'test',PATH:process.env.PATH!},encoding:'utf8',timeout:5000,
});
function verify(source:string){
  const result=run(source);
  expect(result.status,result.stderr).toBe(0);
  expect(result.stderr).toBe('');
  expect(result.stdout.trim().split('\n')).toEqual([
    'before list=20 at 10ms; filter=80 at 100ms',
    'after list=80 at 12ms; filter=20 at 120ms',
    'raw mean: 82.0 -> 33.6 ms',
    'raw decrease: 59.0% (different mix)',
    'fixed 50/50: 55 -> 66 ms; increase=20%',
    'missing filter: comparable mean NOT AVAILABLE, not zero',
    'unexpected detail cohort: 101 input rows; comparison UNCONFIRMED',
    'invalid duration or row: comparison UNCONFIRMED',
    'observed zero: fixed 50/50 mean=2 ms',
    'same counts: 3 vs 3; raw 46.7 -> 18.3 ms',
    "shared: ['CASE-B', 'CASE-C'] missing before: ['CASE-D'] missing after: ['CASE-A']",
    'shared only: 20 -> 25 ms; coverage=2/4; full=False',
    'complete synthetic cases: 4/4, paired 36 -> 40 ms',
    'duplicate CASE-B: comparison UNCONFIRMED',
    'no shared cases: paired mean NOT AVAILABLE',
    'Synthetic arithmetic only; no measured project or user impact',
  ]);
  for(const [before,after] of [
    ['raw_a = mean([ms for _, ms in before])','raw_a = mean([a[group][1] for group in groups])'],
    ['{"list": Fraction(1, 2), "filter": Fraction(1, 2)}','{"list": Fraction(1, 4), "filter": Fraction(3, 4)}'],
    ['return sum(weights[group] * stats[group][1] for group in groups)','return sum(stats[group][0] * stats[group][1] for group in groups) / sum(stats[group][0] for group in groups)'],
    ['        return None\n    return sum(weights','        return 0\n    return sum(weights'],
    ['kind not in groups or type(ms) is not int or ms < 0','type(ms) is not int or ms < 0'],
    ['kind not in groups or type(ms) is not int or ms < 0','kind not in groups or ms < 0'],
    ['kind not in groups or type(ms) is not int or ms < 0','kind not in groups or type(ms) is not int'],
    ['kind not in groups or type(ms) is not int or ms < 0','kind not in groups or type(ms) is not int or ms <= 0'],
    ['case not in planned or case in result','case not in planned'],
    ['shared = sorted(old.keys() & new.keys())','shared = sorted(old.keys() & new.keys())[:1]'],
    ['not missing_old and not missing_new)','len(old) == len(new) and bool(shared))'],
  ]){
    const mutation=source.replace(before,after);expect(mutation).not.toBe(source);
    const failure=run(mutation);
    expect(failure.status).not.toBe(0);
    expect(failure.stderr).toContain('AssertionError');
    expect(failure.stdout).not.toContain('Synthetic arithmetic only');
  }
}
for(const javaScriptEnabled of [true,false]){
  test('portfolio sample mix verifies different aggregate and controlled cohort means scripts '+javaScriptEnabled,async({browser,baseURL})=>{
    const ctx=await browser.newContext({baseURL,javaScriptEnabled,viewport:{width:320,height:800}});
    try{
      const page=await ctx.newPage();await page.goto(route+'#'+id);
      const lab=page.getByRole('region',{name:title,exact:true});await expect(lab.getByRole('heading')).toBeFocused();
      const code=(await lab.locator('pre code').textContent())!;verify(code);
      const summary=lab.locator(':scope > details > summary');
      expect((await summary.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await summary.press('Enter');
      await expect(lab).toContainText('الفئتان أبطأ بنسبة 20٪');
      await expect(lab).toContainText('ليس نتيجة تشغيل 50 طلبًا جديدًا لكل فئة');
      await expect(lab).toContainText('لا تستبدل فئة مفقودة بصفر');
      await expect(lab).toContainText('101 سجلًا، لكن فئتي المقارنة تغطيان 100 فقط');
      await expect(lab).toContainText('المقارنة غير مؤكدة');
      await expect(lab).toContainText('زمن 0ms المسجل بالفعل فهو صالح');
      await expect(lab).toContainText('التغطية 2 من 4 فقط');
      await expect(lab).toContainText('طابِق المعرّف لا موضع السطر');
      if(javaScriptEnabled){
        await ctx.grantPermissions(['clipboard-read','clipboard-write']);
        await lab.getByRole('button',{name:'نسخ مختبر تركيب عينة الأداء'}).press('Enter');
        await expect.poll(()=>page.evaluate(()=>navigator.clipboard.readText())).toBe(code);
      }
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس الدرس'}).press('Enter');
      await expect(page.locator('#reader-example-index-link-'+id)).toBeFocused();
      await lab.getByRole('link',{name:'راجع شرط صحة النتائج قبل المقارنة'}).press('Enter');
      await expect(page.locator('#portfolio-latency-correctness-proof')).toBeFocused();
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }finally{await ctx.close();}
  });
}
test('genuine saved portfolio lesson keeps exact sample comparison and current revision offline',async({page,context})=>{
  await page.setViewportSize({width:320,height:800});await page.goto(route+'#'+id);
  const code=(await page.getByRole('region',{name:title,exact:true}).locator('pre code').textContent())!;
  await expect.poll(()=>page.evaluate(()=>Boolean(navigator.serviceWorker?.controller)),{timeout:20000}).toBe(true);
  await page.getByRole('button',{name:'حفظ للمطالعة بدون إنترنت',exact:true}).click();
  const saved=page.getByRole('button',{name:'إزالة النسخة المحفوظة بدون إنترنت',exact:true});
  const error=page.locator('[aria-label="أدوات قراءة الموضوع"]').getByRole('alert');
  await expect(saved.or(error)).toBeVisible({timeout:90000});if(await error.isVisible())throw Error(await error.innerText());
  const fresh=await context.newPage();await fresh.setViewportSize({width:320,height:800});
  const cdp=await context.newCDPSession(fresh);await cdp.send('Network.enable');await cdp.send('Network.setCacheDisabled',{cacheDisabled:true});
  await page.close();await context.setOffline(true);expect((await fresh.goto(route+'#'+id))?.fromServiceWorker()).toBe(true);
  const lab=fresh.getByRole('region',{name:title,exact:true});await expect(lab.getByRole('heading')).toBeFocused();
  expect(await lab.locator('pre code').textContent()).toBe(code);verify(code);
  await expect(fresh.locator('.learning-activities')).toHaveAttribute('data-offline-content-version',String(getTopicLearningContent(slug)!.contentVersion));
});
test('both extracted ZIPs preserve sample mix source without prefilled learner evidence',async({page,browser},testInfo)=>{
  await page.goto(route+'#'+id);
  const source=(await page.getByRole('region',{name:title,exact:true}).locator('pre code').textContent())!;
  await page.goto('/dashboard');await expect(page.getByTestId('archive-readiness')).toContainText('الحزمتان جاهزتان للتجهيز',{timeout:30000});
  const ctx=await browser.newContext({offline:true,javaScriptEnabled:false,viewport:{width:320,height:800}});
  try{
    const reader=await ctx.newPage(),requests:string[]=[];reader.on('request',r=>{if(/^https?:/.test(r.url()))requests.push(r.url());});
    for(const [label,kind] of [['تنزيل مواد المسار فقط','materials'],['تنزيل الحزمة مع سجلاتي','personal']] as const){
      const [file]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:label,exact:true}).press('Enter')]);
      const root=testInfo.outputPath(kind);
      const unzip=spawnSync('python3',['-m','zipfile','-e',await file.path(),root],{encoding:'utf8'});expect(unzip.status,unzip.stderr).toBe(0);
      const folder=root+'/course/topics/'+slug+'/';
      await reader.goto(pathToFileURL(folder+'lesson.html').href);
      const entry=reader.locator('#archive-example-link-'+id);await entry.press('Enter');
      const lab=reader.getByRole('region',{name:title,exact:true});await expect(lab.getByRole('heading')).toBeFocused();
      const code=(await lab.locator('pre code').textContent())!;expect(code).toBe(source);verify(code);
      await lab.locator(':scope > details > summary').press('Enter');await expect(lab).toContainText('الفئتان أبطأ بنسبة 20٪');
      await expect(lab).toContainText('101 سجلًا، لكن فئتي المقارنة تغطيان 100 فقط');
      expect(existsSync(folder+'labs/portfolio_sample_mix_lab.py')).toBe(false);
      expect(readFileSync(folder+'rubric-evidence-'+slug+'.md','utf8')).toContain('لم يُفحص بعد');
      expect(readFileSync(folder+'learning-summary.md','utf8')).toContain('المشترك B وC فقط (2/4)');
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس هذا الملف'}).press('Enter');await expect(entry).toBeFocused();
      expect(await reader.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }
    expect(requests).toEqual([]);
  }finally{await ctx.close();}
});
