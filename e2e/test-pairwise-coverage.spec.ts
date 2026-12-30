import { expect,test } from '@playwright/test';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { getTopicLearningContent } from '../src/lib/learningContent';

const slug='full-stack-journey-testing';
const anchor='test-pairwise-coverage-proof';
const title='مختبر: كل زوج من المدخلات مفحوص، بس تركيبة كاملة ناقصة';
const output=[
  'axes 1-2: 4/4 pairs',
  'axes 1-3: 4/4 pairs',
  'axes 2-3: 4/4 pairs',
  'not run in pairwise: 001, 010, 100, 111',
  'correct/pairwise: 4/4 passed',
  'correct/all: 8/8 passed',
  'broken/pairwise: 4/4 passed',
  'broken/all: 7/8 passed',
  "111 expected ('ar', 'compact', 'offline') actual ('ar', 'compact', 'hidden')",
  'constrained success pairs: 11/11 (raw 12)',
  'success coverage: 5/6 run; pass: 5/5',
  'success NOT RUN: 011',
  'outside success scope: 100, 101',
  'negative contract tests: 2/2 passed',
  'browser / app / storage: NOT RUN',
].join('\n');
function execute(source:string){
  const result=spawnSync('python3',['-I','-c',source],{
    env:{NODE_ENV:'test',PATH:process.env.PATH!},encoding:'utf8',timeout:5000,
  });
  expect(result.status,result.stderr).toBe(0);
  expect(result.stderr).toBe('');
  expect(result.stdout.trim()).toBe(output);
  // Deliberate mutations must fail coverage, membership or negative checks.
  for(const [from,to] of [
    ['(1, 1, 0)]','(1, 1, 1)]'],
    ['assert covered_pairs == possible_pairs','assert covered_pairs == raw_pairs'],
    ['(1, 1, 0), (1, 1, 1)]','(1, 1, 0), (1, 0, 1)]'],
    ['return "missing-address" if courier and not has_address else "eligible"','return "eligible"'],
  ] as const){
    const incomplete=source.replace(from,to);
    expect(incomplete).not.toBe(source);
    const wrong=spawnSync('python3',['-I','-c',incomplete],{
      env:{NODE_ENV:'test',PATH:process.env.PATH!},encoding:'utf8',timeout:5000,
    });
    expect(wrong.status).not.toBe(0);
    expect(wrong.stderr).toContain('AssertionError');
  }
}

for (const javaScriptEnabled of [true,false]){
  test('pairwise coverage misses a triple despite covering every pair (scripts '+javaScriptEnabled+')',async({browser,baseURL})=>{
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
      execute(source);
      const reveal=lab.locator('summary');
      expect((await reveal.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await reveal.press('Enter');
      const result=lab.getByLabel('مخرجات تغطية الأزواج المتوقعة');
      expect(await result.textContent()).toBe(output);
      expect(await result.evaluate(el=>[getComputedStyle(el).direction,el.scrollWidth<=el.clientWidth])).toEqual(['ltr',true]);
      await expect(lab).toContainText('التركيبة 111 لم تُشغّل فيها');
      await expect(lab).toContainText('لا تحسب التركيبات غير الممكنة كاختبارات ناجحة');
      await expect(lab).toContainText('011 بقيت لم تُشغّل');
      await expect(lab).toContainText('المقام الأصغر تابع للعقد المعلن');
      await expect(lab).toContainText('لم نفحص المتصفح أو الوصولية');
      if(javaScriptEnabled){
        await context.grantPermissions(['clipboard-read','clipboard-write']);
        await lab.getByRole('button',{name:'نسخ مختبر تغطية الأزواج'}).press('Enter');
        await expect.poll(()=>page.evaluate(()=>navigator.clipboard.readText())).toBe(source);
      }
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس الدرس',exact:true}).press('Enter');
      await expect(page.locator('#reader-example-index-link-'+anchor)).toBeFocused();
      await lab.getByRole('link',{name:'راجع الفرق بين تغطية المدخلات وقوة التأكيد'}).press('Enter');
      await expect(page.locator('#test-assertion-strength-proof')).toBeFocused();
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }finally{await context.close();}
  });
}

test('both extracted offline archives retain the exact pairwise example and unknown combinations',async({page,browser},testInfo)=>{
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
      execute((await lab.locator('pre code').textContent())!);
      await lab.locator(':scope > details > summary').press('Enter');
      expect(await lab.getByLabel('مخرجات تغطية الأزواج المتوقعة').textContent()).toBe(output);
      expect(readFileSync(folder+'learning-summary.md','utf8')).toContain('تغطية الأزواج ليست تغطية كل التركيبات');
      expect(readFileSync(folder+'rubric-evidence-'+slug+'.md','utf8')).toContain('لم يُفحص بعد');
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس هذا الملف',exact:true}).press('Enter');
      await expect(entry).toBeFocused();
      expect(requests).toEqual([]);
      expect(await reader.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }
  }finally{await context.close();}
});

test('the genuinely saved pairwise lesson runs its constrained success and negative cases offline',async({page,context})=>{
  const route='/learn/'+slug;
  await page.goto(route+'#'+anchor);
  const source=(await page.getByRole('region',{name:title,exact:true}).locator('pre code').textContent())!;
  await expect.poll(()=>page.evaluate(()=>Boolean(navigator.serviceWorker?.controller)),{timeout:20000}).toBe(true);
  await page.getByRole('button',{name:'حفظ للمطالعة بدون إنترنت',exact:true}).press('Enter');
  await expect(page.getByRole('button',{name:'إزالة النسخة المحفوظة بدون إنترنت',exact:true})).toBeVisible({timeout:60000});
  await page.close();await context.setOffline(true);
  const fresh=await context.newPage();
  await fresh.setViewportSize({width:320,height:800});
  const cdp=await context.newCDPSession(fresh);
  await cdp.send('Network.enable');await cdp.send('Network.setCacheDisabled',{cacheDisabled:true});
  expect((await fresh.goto(route+'#'+anchor))?.fromServiceWorker()).toBe(true);
  const lab=fresh.getByRole('region',{name:title,exact:true});
  await expect(lab.getByRole('heading')).toBeFocused();
  const recovered=(await lab.locator('pre code').textContent())!;
  expect(recovered).toBe(source);execute(recovered);
  await lab.locator(':scope > details > summary').press('Enter');
  expect(await lab.getByLabel('مخرجات تغطية الأزواج المتوقعة').textContent()).toBe(output);
  await expect(fresh.locator('.learning-activities')).toHaveAttribute('data-offline-content-version',String(getTopicLearningContent(slug)!.contentVersion));
});
