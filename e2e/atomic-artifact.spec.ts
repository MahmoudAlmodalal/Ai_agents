import {expect,test} from '@playwright/test';
import {spawnSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {getTopicLearningContent} from '../src/lib/learningContent';

const slug='google-ai-studio',route='/learn/'+slug,id='mock-atomic-artifact-proof';
const title='مختبر: فشل توليد ملف JSON، هل ضاعت النسخة السابقة؟';

function run(source:string){
  return spawnSync('python3',['-I','-B','-c',source],{
    env:{NODE_ENV:'test',PATH:process.env.PATH!},encoding:'utf8',timeout:15000,
  });
}
function verifySyntax(source:string){
  const syntax=run('import ast,base64; ast.parse(base64.b64decode("'+Buffer.from(source).toString('base64')+'"))');
  expect(syntax.status,syntax.stderr).toBe(0);
  expect(source).toContain('with TemporaryDirectory() as tmp:');
  expect(source).toContain('dir=target.parent');
  expect(source).toContain('os.replace(stage, target)');
  expect(source).toContain('object_pairs_hook=unique_members');
}
function verifyRuntime(source:string){
  verifySyntax(source);
  const good=run(source);
  expect(good.status,good.stderr).toBe(0);
  expect(good.stderr).toBe('');
  expect(good.stdout.trim().split('\n')).toEqual([
    "direct partial write: previous bytes lost, JSON invalid",
    "ordinary parser: four ambiguous texts collapse to approved object",
    "during previous exact bytes kept; no staging file",
    "cut-json previous exact bytes kept; no staging file",
    "wrong-id previous exact bytes kept; no staging file",
    "wrong-type previous exact bytes kept; no staging file",
    "duplicate-root previous exact bytes kept; no staging file",
    "duplicate-nested previous exact bytes kept; no staging file",
    "duplicate-same previous exact bytes kept; no staging file",
    "duplicate-escaped previous exact bytes kept; no staging file",
    "old-revision previous exact bytes kept; no staging file",
    "before previous exact bytes kept; no staging file",
    "success: approved revision 2 and exact rows at target",
    "after replacement: error raised, revision 2 already at target",
    "temporary local fixtures; crash, durability, concurrent writers NOT RUN",
  ]);
  for(const [mutated,error] of [
    [source.replace('validate_candidate(stage)  # Validate bytes read from the closed file.','pass'), 'AssertionError'],
    [source.replace('json.loads(stage.read_bytes(), object_pairs_hook=unique_members)','json.loads(stage.read_bytes())'), 'AssertionError'],
    [source.replace('if name in result:', 'if False:'), 'AssertionError'],
    [source.replace('if any(type(item["quantity"]) is not int for item in data["items"]):','if False:'), 'AssertionError'],
    [source.replace('out.write(payload[:middle])','out.write(payload[:middle]); target.write_bytes(payload[:middle])'), 'during'],
    [source.replace('stage.unlink(missing_ok=True)','pass'), 'during'],
    [source.replace('if fault == "after":','if False:'), 'AssertionError'],
  ] as const){
    expect(mutated).not.toBe(source);
    const bad=run(mutated);
    expect(bad.status).not.toBe(0);
    expect(bad.stderr).toContain('AssertionError');
    expect(bad.stderr).toContain(error);
    expect(bad.stdout).not.toContain('temporary local fixtures; crash, durability, concurrent writers NOT RUN');
  }
}

for(const javaScriptEnabled of [true,false]){
  test('Atomic artifact training distinguishes pre/post replacement failures (scripts '+javaScriptEnabled+')',async({browser,baseURL})=>{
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
      await expect(lab.getByRole('listitem')).toHaveCount(4);
      await expect(lab.locator('details')).toContainText('في العشر حالات بايتات النسخة السابقة بقيت مطابقة');
      await expect(lab).toContainText('حتى لو كانت القيمتان متساويتين');
      await expect(lab.getByRole('link',{name:'راجع سياسة رفض الأعضاء المكررة في جسم الطلب'})).toHaveAttribute('href','/learn/backend-architecture-api-contracts#api-request-contract-proof');
      await expect(lab.locator('details')).toContainText('revision 2 موجودة بالفعل');
      await expect(lab).toContainText('لا يختبر fsync أو انهيارًا فعليًا أو نموذجًا');
      if(javaScriptEnabled){
        await context.grantPermissions(['clipboard-read','clipboard-write']);
        await lab.getByRole('button',{name:'نسخ مختبر استبدال ملف المخرجات'}).press('Enter');
        await expect.poll(()=>page.evaluate(()=>navigator.clipboard.readText())).toBe(code);
      }
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس الدرس'}).press('Enter');
      await expect(page.locator('#reader-example-index-link-'+id)).toBeFocused();
      await lab.getByRole('link',{name:'راجع الفرق بين اكتمال التوليد وقبول المرشح'}).press('Enter');
      await expect(page).toHaveURL('/learn/google-ai-studio#mock-generation-completion-proof');
      await expect(page.locator('#mock-generation-completion-proof')).toBeFocused();
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }finally{await context.close();}
  });
}

test('Atomic artifact source executes with the exact installed runtime',async({page})=>{
  await page.goto(route+'#'+id);
  verifyRuntime((await page.getByRole('region',{name:title,exact:true}).locator('pre code').textContent())!);
});

test('Atomic artifact evidence is preserved by genuine saved lesson navigation',async({page,context})=>{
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
  const recovered=(await lab.locator('pre code').textContent())!;
  expect(recovered).toBe(code);
  verifyRuntime(recovered);
  await lab.locator('summary').press('Enter');
  await expect(lab.locator('details')).toContainText('revision 2 موجودة بالفعل');
  await expect(fresh.locator('.learning-activities')).toHaveAttribute('data-offline-content-version',String(getTopicLearningContent(slug)!.contentVersion));
  expect(await fresh.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
});

test('both extracted archives preserve exact atomic artifact source and blank rubric',async({page,browser},testInfo)=>{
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
      verifyRuntime(code);
      await lab.locator(':scope > details > summary').press('Enter');
      await expect(lab).toContainText('revision 2 موجودة بالفعل');
      await expect(lab).toContainText('في العشر حالات بايتات النسخة السابقة بقيت مطابقة');
      const requestLink=lab.getByRole('link',{name:'راجع سياسة رفض الأعضاء المكررة في جسم الطلب'});
      await requestLink.press('Enter');
      await expect(reader.locator('#api-request-contract-proof')).toBeFocused();
      await reader.goBack();await expect(lab.getByRole('heading')).toBeVisible();
      expect(readFileSync(folder+'learning-summary.md','utf8')).toContain('مختبر حفظ ملف التدريب مستقل');
      expect(readFileSync(folder+'rubric-evidence-'+slug+'.md','utf8')).toContain('لم يُفحص بعد');
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس هذا الملف'}).press('Enter');
      await expect(entry).toBeFocused();
      expect(await reader.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }
    expect(network).toEqual([]);
  }finally{await context.close();}
});
