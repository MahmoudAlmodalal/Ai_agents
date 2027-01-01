import {expect,test} from '@playwright/test';
import {spawnSync} from 'node:child_process';
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {getTopicLearningContent} from '../src/lib/learningContent';

const slug='spec-kit-workflow',route='/learn/'+slug,id='spec-acceptance-matrix-proof';
const title='مختبر Spec Kit: سجل الاختبار أخضر، بس هل المتوقع صحيح؟';
const filename='spec_acceptance_matrix_lab.py';
const expected=[
  'complete MATCHES_FIXTURE - product-test=not-run',
  'missing NEEDS_REVIEW missing:retry-fails product-test=not-run',
  'same-count NEEDS_REVIEW missing:retry-fails,duplicate:initial-ok product-test=not-run',
  'extra NEEDS_REVIEW unexpected:extra product-test=not-run',
  'self-consistent-wrong NEEDS_REVIEW expectation-drift:retry-ok,observed-mismatch:retry-ok product-test=not-run',
  'wrong-expectation-only NEEDS_REVIEW expectation-drift:retry-ok product-test=not-run',
  'wrong-attempt-count NEEDS_REVIEW observed-mismatch:retry-fails product-test=not-run',
  'unobserved NEEDS_REVIEW not-run:retry-ok product-test=not-run',
  'not-run-with-copied-value NEEDS_REVIEW not-run:retry-ok,unverified-observation:retry-ok product-test=not-run',
  'blocked NEEDS_REVIEW blocked:retry-ok product-test=not-run',
  'execution-unknown NEEDS_REVIEW execution-unconfirmed:retry-ok,unverified-observation:retry-ok product-test=not-run',
  'observed-without-value NEEDS_REVIEW observation-missing:retry-ok product-test=not-run',
  'prior-run-matching-value NEEDS_REVIEW wrong-run:retry-ok product-test=not-run',
  'prior-run-conflicting-value NEEDS_REVIEW wrong-run:retry-ok product-test=not-run',
  'run-unconfirmed NEEDS_REVIEW run-unconfirmed:retry-ok product-test=not-run',
  'automatic-instead-of-manual NEEDS_REVIEW steps-mismatch:retry-ok product-test=not-run',
  'first-error-not-observed NEEDS_REVIEW steps-mismatch:retry-ok product-test=not-run',
  'wrong-step-order NEEDS_REVIEW steps-mismatch:retry-ok product-test=not-run',
  'trace-missing NEEDS_REVIEW steps-unconfirmed:retry-ok product-test=not-run',
  'trace-empty NEEDS_REVIEW steps-mismatch:retry-ok product-test=not-run',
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
  test('Spec acceptance matrix is reachable from the exact reader index (scripts '+javaScriptEnabled+')',async({browser,baseURL})=>{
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
      expect(source).toContain('want = APPROVED[case]');
      const summary=example.locator('summary');
      expect((await summary.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await summary.press('Enter');
      await expect(example.locator('details')).toContainText('انحراف المتوقع ومخالفة المشاهدة معًا');
      await expect(example).toContainText('لا يثبت تشغيل أداة Spec Kit');
      await expect(example).toContainText('قيمة ready المنسوخة تطابق المرجع');
      await expect(example).toContainText('حالة التنفيذ مفقودة');
      await expect(example.locator('details')).toContainText('لا ننسب الفشل للتشغيل الحالي');
      await expect(example.locator('details')).toContainText('المحاولة الثانية تلقائية بدل يدوية');
      await expect(example.locator('details')).toContainText('إعادة المحاولة سبقت الفشل');
      await page.evaluate(()=>document.documentElement.style.fontSize='32px');
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
      await page.evaluate(()=>document.documentElement.style.removeProperty('font-size'));
      if(javaScriptEnabled){
        await context.grantPermissions(['clipboard-read','clipboard-write']);
        await example.getByRole('button',{name:'نسخ مختبر مصفوفة شروط القبول'}).press('Enter');
        await expect.poll(()=>page.evaluate(()=>navigator.clipboard.readText())).toBe(source);
      }
      await example.getByRole('link',{name:'ارجع لنفس المثال في فهرس الدرس'}).press('Enter');
      await expect(page.locator('#reader-example-index-link-'+id)).toBeFocused();
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }finally{await context.close();}
  });
}

test('exact Spec acceptance matrix source checks twenty coverage/expectation/execution/step cases and detects thirteen changed guards',async({page},testInfo)=>{
  await page.goto(route+'#'+id);
  const source=(await page.getByRole('region',{name:title,exact:true}).locator('pre code').textContent())!;
  const root=testInfo.outputPath('training');
  checkRun(source,root);
  for(const [name,from,to,marker] of [
    ['ignore-missing','for case in sorted(APPROVED.keys() - counts.keys()):','for case in []:',"AssertionError: ('missing', ('MATCHES_FIXTURE'"],
    ['ignore-duplicate','if count > 1:','if False:',"AssertionError: ('same-count', ('NEEDS_REVIEW'"],
    ['ignore-drift','if row["expected"] != want:','if False:',"AssertionError: ('self-consistent-wrong', ('NEEDS_REVIEW'"],
    ['use-report-expectation','elif row["observed"] != want:','elif row["observed"] != row["expected"]:',"AssertionError: ('self-consistent-wrong', ('NEEDS_REVIEW'"],
    ['infer-execution','execution = row.get("execution")','execution = "observed" if row["observed"] is not None else row.get("execution")',"AssertionError: ('not-run-with-copied-value', ('MATCHES_FIXTURE'"],
    ['ignore-unverified-value','if row["observed"] is not None:','if False:',"AssertionError: ('not-run-with-copied-value', ('NEEDS_REVIEW'"],
    ['collapse-blocked','reason = execution if execution in ("not-run", "blocked") else "execution-unconfirmed"','reason = "not-run" if execution in ("not-run", "blocked") else "execution-unconfirmed"',"AssertionError: ('blocked', ('NEEDS_REVIEW'"],
    ['missing-as-not-run','issues.append("observation-missing:" + case)','issues.append("not-run:" + case)',"AssertionError: ('observed-without-value', ('NEEDS_REVIEW'"],
    ['ignore-run','if run_id != EXPECTED_RUN:','if False:',"AssertionError: ('prior-run-matching-value', ('MATCHES_FIXTURE'"],
    ['infer-run','run_id = row.get("run_id")','run_id = row.get("run_id", EXPECTED_RUN)',"AssertionError: ('run-unconfirmed', ('MATCHES_FIXTURE'"],
    ['ignore-observed-steps','elif trace != APPROVED_STEPS[case]:','elif False:',"AssertionError: ('automatic-instead-of-manual', ('MATCHES_FIXTURE'"],
    ['infer-steps','trace = row.get("trace")','trace = APPROVED_STEPS[case] if row.get("trace") is None else row.get("trace")',"AssertionError: ('trace-missing', ('MATCHES_FIXTURE'"],
    ['ignore-order','elif trace != APPROVED_STEPS[case]:','elif sorted(trace) != sorted(APPROVED_STEPS[case]):',"AssertionError: ('wrong-step-order', ('MATCHES_FIXTURE'"],
  ] as const){
    const variant=source.replace(from,to);
    expect(variant).not.toBe(source);
    const rejected=run(variant,root+'/'+name);
    expect(rejected.status).not.toBe(0);
    expect(rejected.stderr).toContain(marker);
  }
});

test('Spec acceptance matrix source and correct revision reopen from a genuine offline saved lesson',async({page,context},testInfo)=>{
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
  const recovered=(await example.locator('pre code').textContent())!;
  expect(recovered).toBe(source);checkRun(recovered,testInfo.outputPath('offline-training'));
  await example.locator('summary').press('Enter');
  await expect(example.locator('details')).toContainText('انحراف المتوقع ومخالفة المشاهدة معًا');
  await expect(example).toContainText('قيمة ready المنسوخة تطابق المرجع');
  await expect(example).toContainText('لا ننسب الفشل للتشغيل الحالي');
  await expect(example).toContainText('المحاولة الثانية تلقائية بدل يدوية');
  await expect(fresh.locator('.learning-activities')).toHaveAttribute('data-offline-content-version',String(getTopicLearningContent(slug)!.contentVersion));
  expect(await fresh.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
});

test('both archives retain the exact Spec acceptance matrix source, blank rubric and local return',async({page,browser},testInfo)=>{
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
      await expect(example).toContainText('انحراف المتوقع ومخالفة المشاهدة معًا');
      await expect(example).toContainText('قيمة ready المنسوخة تطابق المرجع');
      expect(readFileSync(folder+'learning-summary.md','utf8')).toContain('مختبر مصفوفة شروط القبول');
      expect(readFileSync(folder+'learning-summary.md','utf8')).toContain('لا تنسب خطأ التشغيل القديم للحالي');
      await expect(example).toContainText('لا ننسب الفشل للتشغيل الحالي');
      await expect(example).toContainText('المحاولة الثانية تلقائية بدل يدوية');
      expect(readFileSync(folder+'rubric-evidence-'+slug+'.md','utf8')).toContain('لم يُفحص بعد');
      checkRun(recovered,root+'/training');
      await example.getByRole('link',{name:'ارجع لنفس المثال في فهرس هذا الملف'}).press('Enter');
      await expect(entry).toBeFocused();
      expect(await reader.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }
    expect(network).toEqual([]);
  }finally{await context.close();}
});
