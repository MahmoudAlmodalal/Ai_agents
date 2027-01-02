import {expect,test} from '@playwright/test';
import {spawnSync} from 'node:child_process';
import {existsSync,readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';

const slug='backend-architecture-api-contracts',anchor='api-replay-body-meaning-proof';
const title='مختبر: نفس مفتاح إعادة المحاولة، لكن شكل JSON اختلف';
const filename='replay_body_meaning_lab.py';
const output=[
  'decoded escape spellings equal; duplicate hidden by default parser',
  'raw text equal: False','unvalidated bool equals int: True',
  'same text: REPLAY R-101','same meaning: REPLAY R-101','same escapes: REPLAY R-101',
  'changed quantity: CONFLICT -','changed item: CONFLICT -',
  'other key: NEW_CANDIDATE -','other actor: NEW_CANDIDATE -','other action: NEW_CANDIDATE -',
  'boolean: INVALID -','exponent: INVALID -','float: INVALID -','escaped duplicate: INVALID -','changed key case: INVALID -','duplicate: INVALID -','extra field: INVALID -','missing field: INVALID -',
  'stored entries: 1; writes: 0'
].join('\n');
const execute=(source:string)=>spawnSync('python3',['-I','-B','-c',source],{encoding:'utf8',timeout:5000,env:{NODE_ENV:'test',PATH:process.env.PATH!}});
function run(source:string){
  const result=execute(source);
  expect(result.status,result.stderr).toBe(0);
  expect(result.stderr).toBe('');
  expect(result.stdout.trim()).toBe(output);
}
function mutants(source:string){
  for(const [before,after,failure] of [
    ['previous[0] == body','raw == ORIGINAL','same meaning'],
    ['type(qty) is not int','not isinstance(qty, int)','boolean'],
    ['json.loads(raw, object_pairs_hook=unique_fields)','json.loads(raw)','escaped duplicate'],
    ['json.loads(raw, object_pairs_hook=unique_fields)','json.loads(raw, object_pairs_hook=unique_fields, parse_float=lambda value: int(float(value)))','exponent'],
    ['fields[key] = value','fields[key[:1].lower() + key[1:]] = value','changed key case'],
    ['stored.get(scope)','stored.get((SCOPE[0], scope[1], scope[2]))','other actor'],
    ['return "CONFLICT", None','return "REPLAY", previous[1]','changed quantity'],
  ]){
    expect(source).toContain(before);
    const result=execute(source.replace(before,after));
    expect(result.status).not.toBe(0);
    expect(result.stderr).toContain('AssertionError: '+failure);
  }
}

for(const javaScriptEnabled of [true,false]){
  test('validated replay meaning is independent of JSON field order, scripts '+javaScriptEnabled,async({browser,baseURL})=>{
    const context=await browser.newContext({baseURL,javaScriptEnabled,viewport:{width:320,height:800}});
    try{
      const page=await context.newPage();
      await page.goto('/learn/'+slug+'#'+anchor);
      const heading=page.locator('#'+anchor);
      await expect(heading).toBeFocused();
      const lab=page.getByRole('region',{name:title,exact:true});
      const source=(await lab.locator('pre.code-content code').textContent())!;
      run(source);
      if(javaScriptEnabled){
        mutants(source);
        await context.grantPermissions(['clipboard-read','clipboard-write']);
        await lab.getByRole('button',{name:'نسخ مختبر معنى طلب الإعادة'}).press('Enter');
        await expect.poll(()=>page.evaluate(()=>navigator.clipboard.readText())).toBe(source);
      }
      const summary=lab.getByText('اكشف نتائج 16 حالة متوقعة',{exact:true});
      expect((await summary.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await summary.press('Enter');
      await expect(summary).toBeFocused();
      expect(await lab.getByLabel('مخرجات مقارنة معنى طلب الإعادة المتوقعة').textContent()).toBe(output);
      await expect(lab).toContainText('Quantity بحرف كبير ليس الاسم المعتمد');
      await expect(lab).toContainText('لا تستخدم NEW_CANDIDATE كإذن للكتابة');
      await expect(lab.locator('a[download="'+filename+'"]')).toHaveCount(0);
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس الدرس',exact:true}).press('Enter');
      await expect(page.locator('#reader-example-index-link-'+anchor)).toBeFocused();
      await lab.getByRole('link',{name:'افحص حفظ الطلب والمفتاح معًا'}).press('Enter');
      await expect(page).toHaveURL('/learn/services-selectors#services-replay-atomicity-proof');
      await expect(page.locator('#services-replay-atomicity-proof')).toBeFocused();
    }finally{await context.close();}
  });
}
test('both course ZIPs keep the replay body example as actual offline code rather than a standalone file',async({page,browser},testInfo)=>{
  await page.goto('/dashboard');
  await expect(page.getByTestId('archive-readiness')).toContainText('الحزمتان جاهزتان للتجهيز',{timeout:30000});
  const context=await browser.newContext({offline:true,javaScriptEnabled:false,viewport:{width:320,height:800}});
  try{
    const reader=await context.newPage();
    const network:string[]=[];reader.on('request',r=>{if(/^https?:/.test(r.url()))network.push(r.url())});
    for(const [label,kind] of [['تنزيل مواد المسار فقط','materials'],['تنزيل الحزمة مع سجلاتي','personal']] as const){
      const [file]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:label,exact:true}).press('Enter')]);
      const root=testInfo.outputPath(kind);
      const unzip=spawnSync('python3',['-m','zipfile','-e',await file.path(),root],{encoding:'utf8'});
      expect(unzip.status,unzip.stderr).toBe(0);
      const folder=root+'/course/topics/'+slug;
      expect(existsSync(folder+'/labs/'+filename)).toBe(false);
      expect(existsSync(folder+'/examples/'+filename)).toBe(false);
      await reader.goto(pathToFileURL(root+'/resources/examples.html').href+'#python-data-practice-purpose-api');
      const link=reader.locator('a[data-python-data-practice="'+slug+'#'+anchor+'"]');
      await expect(link).toHaveCount(1);
      await link.press('Enter');
      await expect(reader.locator('#'+anchor)).toBeFocused();
      const lab=reader.getByRole('region',{name:title,exact:true});
      run((await lab.locator('pre.code-content code').textContent())!);
      await lab.getByText('اكشف نتائج 16 حالة متوقعة',{exact:true}).press('Enter');
      expect(await lab.getByLabel('مخرجات مقارنة معنى طلب الإعادة المتوقعة').textContent()).toBe(output);
      expect(readFileSync(folder+'/learning-summary.md','utf8')).toContain('صفر عمليات كتابة');
      expect(readFileSync(folder+'/rubric-evidence-'+slug+'.md','utf8')).toContain('لم يُفحص بعد');
      expect(network).toEqual([]);
      expect(await reader.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }
  }finally{await context.close();}
});
