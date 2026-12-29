import {expect,test} from '@playwright/test';
import {spawnSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {getTopicLearningContent} from '../src/lib/learningContent';

const slug='ai-coding-agent',route='/learn/'+slug,id='agent-process-evidence-proof';
const title='مختبر: ظهر تقرير الاختبارات كاملًا، هل انتهى الأمر بنجاح؟';

function run(source:string){
  return spawnSync('python3',['-I','-B','-c',source],{
    env:{NODE_ENV:'test',PATH:process.env.PATH!},encoding:'utf8',timeout:15000,
  });
}
function verifySyntax(source:string){
  const syntax=run('import ast,base64; ast.parse(base64.b64decode("'+Buffer.from(source).toString('base64')+'"))');
  expect(syntax.status,syntax.stderr).toBe(0);
  expect(source).toContain('shell=False');
  expect(source).toContain('sys.executable');
}
function verifyRuntime(source:string){
  verifySyntax(source);
  const good=run(source);
  expect(good.status,good.stderr).toBe(0);
  expect(good.stderr).toBe('');
  expect(good.stdout.trim().split('\n')).toEqual([
    "good MATCHED_REPORT exit=0",
    "exit7 PROCESS_FAILED exit=7",
    "missing INCOMPLETE_REPORT exit=0",
    "duplicate INVALID_REPORT exit=0",
    "wrong-run WRONG_RUN exit=0",
    "reported-failure REPORTED_FAILURE exit=0",
    "cut-json INVALID_REPORT exit=0",
    "duplicate-field INVALID_REPORT exit=0",
    "duplicate-run INVALID_REPORT exit=0",
    "invalid-utf8 INVALID_REPORT exit=0",
    "invalid-utf8-exit7 PROCESS_FAILED exit=7",
    "timeout TIMED_OUT exit=unknown",
    "timeout output matches complete-looking report: True",
    "missing executable NOT_STARTED exit=unknown",
    "fixed child fixtures only; actual project tests, agent and external effects NOT RUN",
  ]);
  for(const [mutated,error] of [
    [source.replace('if result.returncode != 0:', 'if False:'), 'exit7'],
    [source.replace('return "TIMED_OUT", None, text(exc.stdout), text(exc.stderr)','return report_status(text(exc.stdout)), None, text(exc.stdout), text(exc.stderr)'), 'timeout'],
    [source.replace('if seen != EXPECTED:', 'if False:'), 'missing'],
    [source.replace('or check["id"] in seen',''), 'duplicate'],
    [source.replace('if report["run"] != RUN:', 'if False:'), 'wrong-run'],
    [source.replace('if not all(check["passed"] for check in checks):', 'if False:'), 'reported-failure'],
    [source.replace('json.loads(stdout, object_pairs_hook=unique_fields)', 'json.loads(stdout)'), 'duplicate-field'],
    [source.replace('if name in result:', 'if name in result and name != "run":'), 'duplicate-run'],
    [source.replace('exact_stdout = result.stdout.decode("utf-8")','exact_stdout = result.stdout.decode("utf-8", errors="ignore")'), 'invalid-utf8'],
    [source.replace('if result.returncode != 0:', 'if result.returncode != 0 and chr(65533) not in stdout:'), 'invalid-utf8-exit7'],
  ] as const){
    expect(mutated).not.toBe(source);
    const bad=run(mutated);
    expect(bad.status).not.toBe(0);
    expect(bad.stderr).toContain('AssertionError');
    expect(bad.stderr).toContain(error);
    expect(bad.stdout).not.toContain('actual project tests, agent and external effects NOT RUN');
  }
}

for(const javaScriptEnabled of [true,false]){
  test('Agent process evidence distinguishes exit status, deadline and report (scripts '+javaScriptEnabled+')',async({browser,baseURL})=>{
    const context=await browser.newContext({baseURL,javaScriptEnabled,viewport:{width:320,height:800}});
    try{
      const page=await context.newPage();
      await page.goto(route+'#'+id);
      const lab=page.getByRole('region',{name:title,exact:true});
      await expect(lab.getByRole('heading')).toBeFocused();
      const code=(await lab.locator('pre code').textContent())!;
      verifySyntax(code);
      const summary=lab.locator('summary');
      expect((await summary.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await summary.press('Enter');
      await expect(lab.getByRole('listitem')).toHaveCount(5);
      await expect(lab.locator('details')).toContainText('exit7 يطبع نفس التقرير ثم يرجع 7');
      await expect(lab.locator('details')).toContainText('النتيجة TIMED_OUT حتى لو تطابق النص');
      await expect(lab.locator('details')).toContainText('نرفض أسماء المفاتيح المكررة');
      await expect(lab.locator('details')).toContainText('الرمز 7 يبقى PROCESS_FAILED حتى مع بايتات غير صالحة');
      await expect(lab).toContainText('لا اختبار مشروع أو CI أو وكيل أو آثار خارجية');
      if(javaScriptEnabled){
        await context.grantPermissions(['clipboard-read','clipboard-write']);
        await lab.getByRole('button',{name:'نسخ مختبر نتيجة عملية الوكيل'}).press('Enter');
        await expect.poll(()=>page.evaluate(()=>navigator.clipboard.readText())).toBe(code);
      }
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس الدرس'}).press('Enter');
      await expect(page.locator('#reader-example-index-link-'+id)).toBeFocused();
      await lab.getByRole('link',{name:'راجع فحص شرط الاختبار نفسه وليس اسم الاختبار'}).press('Enter');
      await expect(page).toHaveURL('/learn/ai-coding-agent#agent-test-contract-proof');
      await expect(page.locator('#agent-test-contract-proof')).toBeFocused();
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }finally{await context.close();}
  });
}

test('Agent process evidence source executes with the exact installed runtime',async({page})=>{
  await page.goto(route+'#'+id);
  verifyRuntime((await page.getByRole('region',{name:title,exact:true}).locator('pre code').textContent())!);
});

test('Agent process evidence is preserved by genuine saved lesson navigation',async({page,context})=>{
  await page.setViewportSize({width:320,height:800});
  await page.goto(route+'#'+id);
  const code=(await page.getByRole('region',{name:title,exact:true}).locator('pre code').textContent())!;
  await expect.poll(()=>page.evaluate(()=>Boolean(navigator.serviceWorker?.controller)),{timeout:20000}).toBe(true);
  await page.getByRole('button',{name:'حفظ للمطالعة بدون إنترنت',exact:true}).click();
  const saved=page.getByRole('button',{name:'إزالة النسخة المحفوظة بدون إنترنت',exact:true});
  const error=page.locator('[aria-label="أدوات قراءة الموضوع"]').getByRole('alert');
  await expect(saved.or(error)).toBeVisible({timeout:90000});
  if(await error.isVisible())throw Error('Save refused: '+await error.innerText());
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
  expect(await lab.locator('pre code').textContent()).toBe(code);
  await lab.locator('summary').press('Enter');
  await expect(lab.locator('details')).toContainText('النتيجة TIMED_OUT حتى لو تطابق النص');
      await expect(lab.locator('details')).toContainText('نرفض أسماء المفاتيح المكررة');
      await expect(lab.locator('details')).toContainText('الرمز 7 يبقى PROCESS_FAILED حتى مع بايتات غير صالحة');
  await expect(fresh.locator('.learning-activities')).toHaveAttribute('data-offline-content-version',String(getTopicLearningContent(slug)!.contentVersion));
  expect(await fresh.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
});

test('both extracted archives preserve exact agent process evidence source and blank rubric',async({page,browser},testInfo)=>{
  await page.goto(route+'#'+id);
  const source=(await page.getByRole('region',{name:title,exact:true}).locator('pre code').textContent())!;
  await page.goto('/dashboard');
  await expect(page.getByTestId('archive-readiness')).toContainText('الحزمتان جاهزتان للتجهيز',{timeout:30000});
  const context=await browser.newContext({offline:true,javaScriptEnabled:false,viewport:{width:320,height:800}});
  try{
    const reader=await context.newPage(),network:string[]=[];
    reader.on('request',req=>{if(/^https?:/.test(req.url()))network.push(req.url());});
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
      const code=(await lab.locator('pre code').textContent())!;
      expect(code).toBe(source);
      verifySyntax(code);
      const archivedRun=run(code);
      expect(archivedRun.status,archivedRun.stderr).toBe(0);
      expect(archivedRun.stdout).toContain('duplicate-field INVALID_REPORT exit=0');
      expect(archivedRun.stdout).toContain('invalid-utf8-exit7 PROCESS_FAILED exit=7');
      await lab.locator(':scope > details > summary').press('Enter');
      await expect(lab).toContainText('النتيجة TIMED_OUT حتى لو تطابق النص');
      expect(readFileSync(folder+'learning-summary.md','utf8')).toContain('مختبر نتيجة العملية');
      expect(readFileSync(folder+'rubric-evidence-'+slug+'.md','utf8')).toContain('لم يُفحص بعد');
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس هذا الملف'}).press('Enter');
      await expect(entry).toBeFocused();
      expect(await reader.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }
    expect(network).toEqual([]);
  }finally{await context.close();}
});
