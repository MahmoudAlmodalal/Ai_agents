import {expect,test} from '@playwright/test';
import {spawnSync} from 'node:child_process';
import {existsSync,readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {getTopicLearningContent} from '../src/lib/learningContent';

const slug='full-stack-journey-testing';
const route='/learn/'+slug;
const anchor='test-expected-failure-proof';
const title='مختبر: المجموعة خضراء، بس اختبار معروف إنه يفشل';
const filename='expected_failure_lab.py';
const output=[
  'plain-broken: tests=3 pass=1 fail=1 errors=0 skipped=1 xfail=0 xpass=0 suite_ok=False reason=-',
  'marked-broken: tests=3 pass=1 fail=0 errors=0 skipped=1 xfail=1 xpass=0 suite_ok=True reason=AssertionError',
  'marked-unavailable: tests=3 pass=1 fail=0 errors=0 skipped=1 xfail=1 xpass=0 suite_ok=True reason=RuntimeError',
  'marked-fixed: tests=3 pass=1 fail=0 errors=0 skipped=1 xfail=0 xpass=1 suite_ok=False reason=-',
  'reviewed-fixed: tests=3 pass=2 fail=0 errors=0 skipped=1 xfail=0 xpass=0 suite_ok=True reason=-',
  'second-role body: NOT RUN in all cases',
  'all-good: methods=1 failures=0 naive=1 parent_pass=1 suite_ok=True',
  'subcases: R-A:OK, R-B:OK, R-C:OK',
  'two-bad: methods=1 failures=2 naive=-1 parent_pass=0 suite_ok=False',
  'subcases: R-A:AssertionError, R-B:OK, R-C:AssertionError',
  'application / database / CI: NOT RUN',
].join('\n');
function run(source:string,mutate=false){
  const execute=(code:string)=>spawnSync('python3',['-I','-B','-c',code],{
    env:{NODE_ENV:'test',PATH:process.env.PATH!},encoding:'utf8',timeout:5000,
  });
  const r=execute(source);
  expect(r.status,r.stderr).toBe(0);
  expect(r.stderr).toBe('');
  expect(r.stdout.trim()).toBe(output);
  if(mutate)for(const changed of [
    source.replace('if marked:','if False:'),
    source.replace('@unittest.skip("second role fixture not prepared")',''),
    source.replace('raise RuntimeError','raise AssertionError'),
    source.replace('("R-A", "draft"), ("R-B", "approved"), ("R-C", "draft")','("R-A", "approved"), ("R-B", "approved"), ("R-C", "draft")'),
    source.replace('with self.subTest(record=record):','with self.subTest(record="R-X"):'),
    source.replace('self.parent_pass += 1','self.parent_pass += 3'),
  ]){
    expect(changed).not.toBe(source);
    const wrong=execute(changed);
    expect(wrong.status).not.toBe(0);
    expect(wrong.stderr).toContain('AssertionError');
  }
}

for(const javaScriptEnabled of [true,false]){
  test('expected failure, skip and unexpected success remain distinct in the actual example (scripts '+javaScriptEnabled+')',async({browser,baseURL})=>{
    const context=await browser.newContext({baseURL,javaScriptEnabled,viewport:{width:320,height:800}});
    try{
      const page=await context.newPage();
      await page.goto(route+'#reader-example-index');
      const index=page.locator('#reader-example-index');
      if(await index.locator('..').getAttribute('open')===null)await index.press('Enter');
      await page.getByRole('link',{name:title,exact:true}).press('Enter');
      const lab=page.getByRole('region',{name:title,exact:true});
      await expect(lab.getByRole('heading')).toBeFocused();
      const source=(await lab.locator('pre.code-content code').textContent())!;
      run(source,true);
      await expect(lab.locator('.code-header .code-lang')).toContainText(filename);
      await expect(lab.locator('a[download="'+filename+'"]')).toHaveCount(0);
      const reveal=lab.locator('summary');
      expect((await reveal.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await reveal.press('Enter');
      const result=lab.getByLabel('مخرجات الفشل المتوقّع');
      expect(await result.textContent()).toBe(output);
      expect(await result.evaluate(el=>[getComputedStyle(el).direction,el.scrollWidth<=el.clientWidth])).toEqual(['ltr',true]);
      await expect(lab).toContainText('لا 3 نجاحات');
      await expect(lab).toContainText('خطأ القراءة لا يثبت حدوث عيب العنوان');
      await expect(lab).toContainText('حتى reviewed-fixed يبقى الدور الثاني Not Run');
      await expect(lab).toContainText('الطرح البسيط يعطي -1');
      await expect(lab).toContainText('B نجح كحالة فرعية');
      if(javaScriptEnabled){
        await context.grantPermissions(['clipboard-read','clipboard-write']);
        await lab.getByRole('button',{name:'نسخ مختبر الفشل المتوقّع'}).press('Enter');
        await expect.poll(()=>page.evaluate(()=>navigator.clipboard.readText())).toBe(source);
      }
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس الدرس',exact:true}).press('Enter');
      await expect(page.locator('#reader-example-index-link-'+anchor)).toBeFocused();
      await lab.getByRole('link',{name:'راجع قوة تأكيد الاختبار'}).press('Enter');
      await expect(page.locator('#test-assertion-strength-proof')).toBeFocused();
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }finally{await context.close();}
  });
}

test('the saved lesson finds and reopens the exact expected failure sample offline',async({page,context})=>{
  await page.setViewportSize({width:320,height:800});
  await page.goto(route+'#'+anchor);
  const source=(await page.getByRole('region',{name:title,exact:true}).locator('pre.code-content code').textContent())!;
  await expect.poll(()=>page.evaluate(()=>Boolean(navigator.serviceWorker?.controller)),{timeout:20000}).toBe(true);
  await page.getByRole('button',{name:'حفظ للمطالعة بدون إنترنت',exact:true}).press('Enter');
  await expect(page.getByRole('button',{name:'إزالة النسخة المحفوظة بدون إنترنت',exact:true})).toBeVisible({timeout:60000});
  await page.goto('/saved');
  await expect(page.locator('#saved-lesson-'+slug)).toBeVisible();
  await context.addInitScript(()=>Object.defineProperty(navigator,'onLine',{configurable:true,value:false}));
  const cdp=await context.newCDPSession(page);
  await cdp.send('Network.enable');await cdp.send('Network.setCacheDisabled',{cacheDisabled:true});
  await context.setOffline(true);
  expect((await page.reload())?.fromServiceWorker()).toBe(true);
  const search=page.getByRole('searchbox',{name:'ابحث في الدروس المحفوظة'});
  await search.fill('code: expected_failure_lab');
  const link=page.locator('a[data-saved-offline-example-slug="'+slug+'"][href="'+route+'#'+anchor+'"]');
  await expect(link).toHaveCount(1);
  await search.press('Enter');await expect(link).toBeFocused();
  const [response]=await Promise.all([page.waitForResponse(r=>r.request().isNavigationRequest()&&new URL(r.url()).pathname===route),link.press('Enter')]);
  expect(response.fromServiceWorker()).toBe(true);
  const lab=page.getByRole('region',{name:title,exact:true});
  await expect(lab.getByRole('heading')).toBeFocused();
  expect(await lab.locator('pre.code-content code').textContent()).toBe(source);
  run(source);
  await expect(page.locator('.learning-activities')).toHaveAttribute('data-offline-content-version',String(getTopicLearningContent(slug)!.contentVersion));
});

test('both extracted archives preserve the expected failure example, summary and blank rubric',async({page,browser},testInfo)=>{
  await page.goto(route+'#'+anchor);
  const source=(await page.getByRole('region',{name:title,exact:true}).locator('pre.code-content code').textContent())!;
  await page.goto('/dashboard');
  await expect(page.getByTestId('archive-readiness')).toContainText('الحزمتان جاهزتان للتجهيز',{timeout:30000});
  const context=await browser.newContext({offline:true,javaScriptEnabled:false,viewport:{width:320,height:800}});
  try{
    const reader=await context.newPage();
    const network:string[]=[];reader.on('request',r=>{if(/^https?:/.test(r.url()))network.push(r.url());});
    for(const [label,kind] of [['تنزيل مواد المسار فقط','materials'],['تنزيل الحزمة مع سجلاتي','personal']] as const){
      const [file]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:label,exact:true}).press('Enter')]);
      const root=testInfo.outputPath(kind);
      const extract=spawnSync('python3',['-m','zipfile','-e',await file.path(),root],{encoding:'utf8'});
      expect(extract.status,extract.stderr).toBe(0);
      const folder=root+'/course/topics/'+slug+'/';
      expect(existsSync(folder+'labs/'+filename)).toBe(false);
      expect(existsSync(folder+'examples/'+filename)).toBe(false);
      await reader.goto(pathToFileURL(folder+'lesson.html').href);
      const entry=reader.locator('#archive-example-link-'+anchor);
      await entry.press('Enter');
      const lab=reader.getByRole('region',{name:title,exact:true});
      await expect(lab.getByRole('heading')).toBeFocused();
      expect(await lab.locator('pre.code-content code').textContent()).toBe(source);
      run(source);
      await lab.locator(':scope > details > summary').press('Enter');
      expect(await lab.getByLabel('مخرجات الفشل المتوقّع').textContent()).toBe(output);
      expect(readFileSync(folder+'learning-summary.md','utf8')).toContain('المجموعة الناجحة ليست كل الحالات ناجحة');
      expect(readFileSync(folder+'learning-summary.md','utf8')).toContain('testsRun=1 مقابل failures=2');
      expect(readFileSync(folder+'rubric-evidence-'+slug+'.md','utf8')).toContain('لم يُفحص بعد');
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس هذا الملف',exact:true}).press('Enter');
      await expect(entry).toBeFocused();
      expect(await reader.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }
    expect(network).toEqual([]);
  }finally{await context.close();}
});
