import {expect,test} from '@playwright/test';
import {spawnSync} from 'node:child_process';
import {pathToFileURL} from 'node:url';
import {readFileSync} from 'node:fs';
import {getTopicLearningContent} from '../src/lib/learningContent';

const slug='project-handoff-package',route='/learn/'+slug,id='handoff-independent-digest-proof';
const title='مختبر: الحزمة سليمة داخليًا، بس هل التقرير هو النسخة المتفق عليها؟';
const run=(source:string)=>spawnSync('python3',['-I','-c',source],{env:{NODE_ENV:'test',PATH:process.env.PATH!},encoding:'utf8',timeout:10000});
function verify(source:string){
  const result=run(source);
  expect(result.status,result.stderr).toBe(0);
  expect(result.stderr).toBe('');
  expect(result.stdout.trim().split('\n')).toEqual([
    'reviewed CRC=ok match match',
    'wrong body CRC=ok different different',
    'both replaced CRC=ok match different',
    'wrong manifest CRC=ok different match',
    'report missing CRC=ok missing-or-ambiguous unknown',
    'manifest missing CRC=ok manifest-missing-or-ambiguous match',
    'manifest missing wrong report CRC=ok manifest-missing-or-ambiguous different',
    'manifest short CRC=ok invalid-manifest match',
    'manifest non-ASCII CRC=ok invalid-manifest different',
    'manifest uppercase CRC=ok invalid-manifest match',
    'report duplicate identical CRC=ok missing-or-ambiguous unknown',
    'report duplicate conflicting CRC=ok missing-or-ambiguous unknown',
    'manifest duplicate identical CRC=ok manifest-missing-or-ambiguous match',
    'manifest duplicate conflicting CRC=ok manifest-missing-or-ambiguous match',
    'manifest duplicate wrong report CRC=ok manifest-missing-or-ambiguous different',
    'reviewed no reference CRC=ok match reference-unavailable',
    'replacement no reference CRC=ok match reference-unavailable',
    'wrong manifest no reference CRC=ok different reference-unavailable',
    'manifest missing no reference CRC=ok manifest-missing-or-ambiguous reference-unavailable',
    'short reference CRC=ok match reference-invalid',
    'uppercase reference CRC=ok match reference-invalid',
    'report absent no reference CRC=ok missing-or-ambiguous unknown',
    'Report bytes only; application tests NOT RUN',
  ]);
  for(const [from,to,label] of [
    ['return (internal, reference)','return (internal, internal)','both replaced'],
    ['claimed == actual.encode("ascii")','expected == actual','both replaced'],
    ['return ("missing-or-ambiguous", "unknown")','return ("match", "match")','report missing'],
    ['return ("manifest-missing-or-ambiguous", reference)','return ("manifest-missing-or-ambiguous", "unknown")','manifest missing'],
    ['if len(claimed) != 64 or any(','if any(','manifest short'],
    ['if len(claimed) != 64 or any(\n            byte not in b"0123456789abcdef" for byte in claimed):','if len(claimed) != 64:','manifest non-ASCII'],
    ['return ("invalid-manifest", reference)','return ("invalid-manifest", "unknown")','manifest short'],
    ['bundle.namelist().count(report) != 1','bundle.namelist().count(report) == 0','report duplicate identical'],
    ['bundle.namelist().count(manifest) != 1','bundle.namelist().count(manifest) == 0','manifest duplicate identical'],
    ['reference = "reference-unavailable"','reference = "match"','reviewed no reference'],
    ['reference = "reference-invalid"','reference = "different"','short reference'],
    ['result = check(bundle, reference_digest)','result = check(bundle, expected)','reviewed no reference'],
  ]){
    const mutation=source.replace(from,to);
    expect(mutation).not.toBe(source);
    const failed=run(mutation);
    expect(failed.status).not.toBe(0);
    expect(failed.stderr).toContain("AssertionError: ('"+label+"'");
  }
}
for(const javaScriptEnabled of [true,false]){
  test('ZIP training distinguishes internal digest and independent reference (scripts '+javaScriptEnabled+')',async({browser,baseURL})=>{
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
      await expect(lab.locator('details')).toContainText('match / different');
      await expect(lab.locator('details')).toContainText('لا يوجد دليل مستقل على النسخة');
      await expect(lab.locator('details')).toContainText('لا تثبت هوية المرسل');
      await expect(lab.locator('details')).toContainText('manifest-missing-or-ambiguous / match');
      await expect(lab.locator('details')).toContainText('invalid-manifest');
      await expect(lab.locator('details')).toContainText('لا تقبل الحزمة لمجرد تطابق التقرير');
      await expect(lab.locator('details')).toContainText('لا نختَر التقرير الأخير حتى لو طابق المرجع');
      await expect(lab.locator('details')).toContainText('reference-unavailable');
      await expect(lab.locator('details')).toContainText('reference-invalid');
      await page.evaluate(()=>document.documentElement.style.fontSize='32px');
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
      await page.evaluate(()=>document.documentElement.style.removeProperty('font-size'));
      if(javaScriptEnabled){
        await context.grantPermissions(['clipboard-read','clipboard-write']);
        await lab.getByRole('button',{name:'نسخ مختبر بصمة تقرير التسليم'}).press('Enter');
        await expect.poll(()=>page.evaluate(()=>navigator.clipboard.readText())).toBe(source);
      }
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس الدرس'}).press('Enter');
      await expect(page.locator('#reader-example-index-link-'+id)).toBeFocused();
      await lab.getByRole('link',{name:'ارجع لفحص اسم التقرير الحرفي'}).press('Enter');
      await expect(page.locator('#handoff-archive-name-case-proof')).toBeFocused();
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }finally{await context.close();}
  });
}
test('genuine saved handoff lesson preserves exact manifest failure evidence',async({page,context})=>{
  await page.setViewportSize({width:320,height:800});
  await page.goto(route+'#'+id);
  const source=(await page.getByRole('region',{name:title,exact:true}).locator('pre code').textContent())!;
  await expect.poll(()=>page.evaluate(()=>Boolean(navigator.serviceWorker?.controller)),{timeout:20000}).toBe(true);
  await page.getByRole('button',{name:'حفظ للمطالعة بدون إنترنت',exact:true}).click();
  const saved=page.getByRole('button',{name:'إزالة النسخة المحفوظة بدون إنترنت',exact:true});
  const error=page.locator('[aria-label="أدوات قراءة الموضوع"]').getByRole('alert');
  await expect(saved.or(error)).toBeVisible({timeout:90000});
  if(await error.isVisible())throw Error(await error.innerText());
  const fresh=await context.newPage();await fresh.setViewportSize({width:320,height:800});
  const cdp=await context.newCDPSession(fresh);await cdp.send('Network.enable');await cdp.send('Network.setCacheDisabled',{cacheDisabled:true});
  await page.close();await context.setOffline(true);
  expect((await fresh.goto(route+'#'+id))?.fromServiceWorker()).toBe(true);
  const lab=fresh.getByRole('region',{name:title,exact:true});
  const cached=(await lab.locator('pre code').textContent())!;
  expect(cached).toBe(source);verify(cached);
  await lab.locator('summary').press('Enter');
  await expect(lab).toContainText('لا نختَر التقرير الأخير حتى لو طابق المرجع');
  await expect(lab).toContainText('reference-unavailable');
  await expect(lab).toContainText('reference-invalid');
  await expect(fresh.locator('.learning-activities')).toHaveAttribute('data-offline-content-version',String(getTopicLearningContent(slug)!.contentVersion));
});
test('both extracted archives preserve exact independent-reference exercise',async({page,browser},testInfo)=>{
  await page.goto(route+'#'+id);
  const source=(await page.getByRole('region',{name:title,exact:true}).locator('pre code').textContent())!;
  await page.goto('/dashboard');
  await expect(page.getByTestId('archive-readiness')).toContainText('الحزمتان جاهزتان للتجهيز',{timeout:30000});
  const context=await browser.newContext({offline:true,javaScriptEnabled:false,viewport:{width:320,height:800}});
  try{
    const reader=await context.newPage();
    for(const [label,kind] of [['تنزيل مواد المسار فقط','materials'],['تنزيل الحزمة مع سجلاتي','personal']] as const){
      const [file]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:label,exact:true}).press('Enter')]);
      const root=testInfo.outputPath(kind);
      const unzip=spawnSync('python3',['-m','zipfile','-e',await file.path(),root],{encoding:'utf8'});
      expect(unzip.status,unzip.stderr).toBe(0);
      await reader.goto(pathToFileURL(root+'/course/topics/'+slug+'/lesson.html').href);
      const entry=reader.locator('#archive-example-link-'+id);
      await entry.press('Enter');
      const lab=reader.getByRole('region',{name:title,exact:true});
      await expect(lab.getByRole('heading')).toBeFocused();
      const actual=(await lab.locator('pre code').textContent())!;
      expect(actual).toBe(source);
      verify(actual);
      await lab.locator(':scope > details > summary').press('Enter');
      await expect(lab).toContainText('لا يوجد دليل مستقل على النسخة');
      await expect(lab).toContainText('manifest-missing-or-ambiguous / match');
      await expect(lab).toContainText('invalid-manifest');
      await expect(lab).toContainText('لا نختَر التقرير الأخير حتى لو طابق المرجع');
      await expect(lab).toContainText('reference-unavailable');
      await expect(lab).toContainText('reference-invalid');
      expect(readFileSync(root+'/course/topics/'+slug+'/learning-summary.md','utf8')).toContain('التقرير المكرر يعطي هوية غير معلومة');
      expect(readFileSync(root+'/course/topics/'+slug+'/rubric-evidence-'+slug+'.md','utf8')).toContain('لم يُفحص بعد');
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس هذا الملف',exact:true}).press('Enter');
      await expect(entry).toBeFocused();
      expect(await reader.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }
  }finally{await context.close();}
});
