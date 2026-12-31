import {expect,test} from '@playwright/test';
import {spawnSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {getTopicLearningContent} from '../src/lib/learningContent';

const slug='python-backend-foundation',route='/learn/'+slug;
const anchor='python-csv-null-contract-proof',title='مختبر CSV: القيمة المجهولة والنص الفارغ صاروا نفس الخانة';
const name='csv_null_contract_lab.py';
const run=(source:string)=>spawnSync('python3',['-I','-c',source],{
  env:{NODE_ENV:'test',PATH:process.env.PATH!},encoding:'utf8',timeout:5000,
});
function verify(source:string){
  const result=run(source);
  expect(result.status,result.stderr).toBe(0);
  expect(result.stderr).toBe('');
  expect(result.stdout.trim().split('\n')).toEqual([
    "plain: [['E-01', ''], ['E-02', ''], ['E-03', 'NULL']]",
    "restored: [('E-01', None), ('E-02', ''), ('E-03', 'NULL'), ('E-04', 'ملاحظة')]",
    'unknown-flag FLAG','contradictory CONTRADICTORY','missing-column WIDTH','duplicate-id ID',
    "complete: missing=[]; extra=[]; order=MATCH; wrong-values=[]",
    "missing: missing=['E-02']; extra=[]; order=NOT_COMPARABLE; wrong-values=[]",
    "same count replacement: missing=['E-02']; extra=['E-99']; order=NOT_COMPARABLE; wrong-values=[]",
    "extra: missing=[]; extra=['E-99']; order=NOT_COMPARABLE; wrong-values=[]",
    "reordered: missing=[]; extra=[]; order=MISMATCH; wrong-values=[]",
    "swapped values: missing=[]; extra=[]; order=MATCH; wrong-values=['E-01', 'E-02']",
    "header only: missing=['E-01', 'E-02', 'E-03', 'E-04']; extra=[]; order=NOT_COMPARABLE; wrong-values=[]",
    'unknown reference REFERENCE_UNKNOWN','duplicate reference REFERENCE_ID','conflicting reference REFERENCE_ID','blank reference id REFERENCE_ID',
    'known empty reference: MATCH for empty file',
    'known empty reference: extra four IDs for nonempty file',
    'Spreadsheet, actual import and database NOT RUN',
  ]);
  for(const [before,after,diagnostic] of [
    ['"0" if note is None else "1"','"0" if not note else "1"','AssertionError'],
    ['None if present == "0" else note','note or None','AssertionError'],
    ['if present not in ("0", "1"):','if False:','unknown-flag unexpectedly accepted'],
    ['if present == "0" and note != "":','if False:','contradictory unexpectedly accepted'],
    ['actual = compare_scope(decoded, rows)','actual = compare_scope(decoded, decoded)',"AssertionError: ('missing'"],
    ['wrong = sorted(k for k in actual.keys() & expected.keys() if actual[k] != expected[k])','wrong = []',"AssertionError: ('swapped values'"],
    ['order = "MATCH" if [k for k, _ in decoded] == [k for k, _ in reference] else "MISMATCH"','order = "MATCH"',"AssertionError: ('reordered'"],
    ['if reference is None:\n        raise ValueError("REFERENCE_UNKNOWN")','if reference is None:\n        reference = []','unknown reference unexpectedly comparable'],
    ['len(set(reference_keys)) != len(reference_keys)','False','duplicate reference unexpectedly comparable'],
    ['not all(reference_keys) or len(set(reference_keys)) != len(reference_keys)','len(set(reference_keys)) != len(reference_keys)','blank reference id unexpectedly comparable'],
  ]){
    const mutation=source.replace(before,after);
    expect(mutation).not.toBe(source);
    const failed=run(mutation);
    expect(failed.status).not.toBe(0);
    expect(failed.stderr).toContain(diagnostic);
    if(diagnostic==='AssertionError')expect(failed.stdout.trim()).toBe("plain: [['E-01', ''], ['E-02', ''], ['E-03', 'NULL']]");
  }
}
for(const javaScriptEnabled of [true,false]){
  test('CSV nullable text example preserves unknown, empty and literal NULL from rendered source scripts '+javaScriptEnabled,async({browser,baseURL})=>{
    const context=await browser.newContext({baseURL,javaScriptEnabled,viewport:{width:320,height:800}});
    try{
      const page=await context.newPage();await page.goto(route+'#'+anchor);
      const lab=page.getByRole('region',{name:title,exact:true});
      await expect(lab.getByRole('heading')).toBeFocused();
      const source=(await lab.locator('pre.code-content code').textContent())!;
      verify(source);
      const summary=lab.locator('summary');
      expect((await summary.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await summary.press('Enter');
      await expect(lab.locator('details')).toContainText('لا يمكن حل الالتباس من الخانة نفسها');
      await expect(lab.locator('details')).toContainText('لا يستخدم كلمة NULL كعلامة سرية');
      await expect(lab.locator('details')).toContainText('العدد نفسه لا يثبت نفس المعرّفات');
      await expect(lab.locator('details')).toContainText('المرجع الغائب (None) ليس قائمة فارغة مؤكدة');
      await expect(lab.locator('details')).toContainText('حتى لو تساوت القيم');
      await expect(lab).toContainText('لا ملف مشروع أو برنامج جداول أو استيراد قاعدة بيانات حقيقي');
      if(javaScriptEnabled){
        await context.grantPermissions(['clipboard-read','clipboard-write']);
        await lab.getByRole('button',{name:'نسخ مختبر عقد القيم المجهولة في CSV'}).press('Enter');
        await expect.poll(()=>page.evaluate(()=>navigator.clipboard.readText())).toBe(source);
      }
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس الدرس'}).press('Enter');
      await expect(page.locator('#reader-example-index-link-'+anchor)).toBeFocused();
      await lab.getByRole('link',{name:'ارجع لفحص السجلات والحقول'}).press('Enter');
      await expect(page.locator('#python-csv-roundtrip-proof')).toBeFocused();
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
      await page.evaluate(()=>document.documentElement.style.fontSize="32px");
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }finally{await context.close();}
  });
}
test('saved Python lesson finds the nullable CSV code by partial name offline',async({page,context})=>{
  await page.setViewportSize({width:320,height:800});
  await page.goto(route+'#'+anchor);
  const source=(await page.getByRole('region',{name:title,exact:true}).locator('pre.code-content code').textContent())!;
  await expect.poll(()=>page.evaluate(()=>Boolean(navigator.serviceWorker?.controller)),{timeout:20000}).toBe(true);
  await page.getByRole('button',{name:'حفظ للمطالعة بدون إنترنت',exact:true}).press('Enter');
  await expect(page.getByRole('button',{name:'إزالة النسخة المحفوظة بدون إنترنت',exact:true})).toBeVisible({timeout:60000});
  await page.goto('/saved');await expect(page.locator('#saved-lesson-'+slug)).toBeVisible();
  await context.addInitScript(()=>Object.defineProperty(navigator,'onLine',{configurable:true,value:false}));
  const cdp=await context.newCDPSession(page);await cdp.send('Network.enable');await cdp.send('Network.setCacheDisabled',{cacheDisabled:true});
  await context.setOffline(true);expect((await page.reload())?.fromServiceWorker()).toBe(true);
  const search=page.getByRole('searchbox',{name:'ابحث في الدروس المحفوظة'});
  await search.fill('code: csv_null_contract_lab');
  const link=page.locator('a[data-saved-offline-example-slug="'+slug+'"][href="'+route+'#'+anchor+'"]');
  await expect(link).toHaveCount(1);
  await expect(page.locator('#saved-lesson-'+slug).locator('..')).toContainText(name);
  await search.press('Enter');await expect(link).toBeFocused();
  const [response]=await Promise.all([page.waitForResponse(r=>r.request().isNavigationRequest()&&new URL(r.url()).pathname===route),link.press('Enter')]);
  expect(response.fromServiceWorker()).toBe(true);
  const lab=page.getByRole('region',{name:title,exact:true});
  await expect(lab.getByRole('heading')).toBeFocused();
  expect(await lab.locator('pre.code-content code').textContent()).toBe(source);verify(source);
  await expect(page.locator('.learning-activities')).toHaveAttribute('data-offline-content-version',String(getTopicLearningContent(slug)!.contentVersion));
});
test('both extracted ZIPs preserve nullable CSV source, summary and blank evidence sheet',async({page,browser},testInfo)=>{
  await page.goto(route+'#'+anchor);
  const source=(await page.getByRole('region',{name:title,exact:true}).locator('pre.code-content code').textContent())!;
  await page.goto('/dashboard');
  await expect(page.getByTestId('archive-readiness')).toContainText('الحزمتان جاهزتان للتجهيز',{timeout:30000});
  const context=await browser.newContext({offline:true,javaScriptEnabled:false,viewport:{width:320,height:800}});
  try{
    const reader=await context.newPage(),network:string[]=[];
    reader.on('request',r=>{if(/^https?:/.test(r.url()))network.push(r.url());});
    for(const [label,kind] of [['تنزيل مواد المسار فقط','materials'],['تنزيل الحزمة مع سجلاتي','personal']] as const){
      const [file]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:label,exact:true}).press('Enter')]);
      const root=testInfo.outputPath(kind);
      const unzip=spawnSync('python3',['-m','zipfile','-e',await file.path(),root],{encoding:'utf8'});
      expect(unzip.status,unzip.stderr).toBe(0);
      const folder=root+'/course/topics/'+slug+'/';
      await reader.goto(pathToFileURL(folder+'lesson.html').href);
      const entry=reader.locator('#archive-example-link-'+anchor);
      await expect(entry.locator('..').locator('[data-example-code-filename]')).toHaveText(name);
      await entry.press('Enter');
      const lab=reader.getByRole('region',{name:title,exact:true});
      await expect(lab.getByRole('heading')).toBeFocused();
      const actual=(await lab.locator('pre.code-content code').textContent())!;
      expect(actual).toBe(source);verify(actual);
      await lab.locator(':scope > details > summary').press('Enter');
      await expect(lab).toContainText('لا يمكن حل الالتباس من الخانة نفسها');
      expect(readFileSync(folder+'learning-summary.md','utf8')).toContain('القيمة المجهولة والنص الفارغ في CSV');
      expect(readFileSync(folder+'learning-summary.md','utf8')).toContain('نفس المعرفات والترتيب لا يثبتان ربط القيم');
      expect(readFileSync(folder+'learning-summary.md','utf8')).toContain('المرجع الغائب ليس قائمة فارغة');
      expect(readFileSync(folder+'rubric-evidence-'+slug+'.md','utf8')).toContain('لم يُفحص بعد');
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس هذا الملف'}).press('Enter');
      await expect(entry).toBeFocused();
      expect(await reader.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }
    expect(network).toEqual([]);
  }finally{await context.close();}
});
