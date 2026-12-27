import {expect,test} from '@playwright/test';
import {spawnSync} from 'node:child_process';
import {pathToFileURL} from 'node:url';
const route='/learn/screen-inventory',id='screen-case-trace-proof';
const title='مختبر التتبع: كل معرّفات المتطلبات موجودة، بس هل كل الحالات مغطاة؟';
const run=(source:string)=>spawnSync('python3',['-I','-c',source],{env:{NODE_ENV:'test',PATH:process.env.PATH!},encoding:'utf8',timeout:10000});
function verify(source:string){
  const result=run(source);
  expect(result.status,result.stderr).toBe(0);
  expect(result.stderr).toBe('');
  expect(result.stdout.trim().split('\n')).toEqual([
    "complete ids-only=True missing=[] extra=[] duplicate=[] changed=[] draft=aligned",
    "happy paths only ids-only=True missing=['C2', 'C4'] extra=[] duplicate=[] changed=[] draft=hold",
    "wrong role ids-only=True missing=[] extra=[] duplicate=[] changed=['C3:role'] draft=hold",
    "premature active ids-only=True missing=[] extra=[] duplicate=[] changed=['C3:outcome'] draft=hold",
    "wrong screen ids-only=True missing=[] extra=[] duplicate=[] changed=['C4:screen'] draft=hold",
    "wrong scenario ids-only=True missing=[] extra=[] duplicate=[] changed=['C2:scenario'] draft=hold",
    "unapproved action ids-only=True missing=[] extra=['C5'] duplicate=[] changed=[] draft=hold",
    "duplicate case ids-only=True missing=[] extra=[] duplicate=['C3'] changed=[] draft=hold",
    "empty ids-only=False missing=['C1', 'C2', 'C3', 'C4'] extra=[] duplicate=[] changed=[] draft=hold",
    "Design review only; implementation-test=not-run",
  ]);
  for(const [from,to,label] of [
    ['missing = sorted(expected.keys() - counts.keys())','missing = []','happy paths only'],
    ['if actual != target','if field != "role" and actual != target','wrong role'],
    ['unexpected = sorted(counts.keys() - expected.keys())','unexpected = []','unapproved action'],
    ['duplicate = sorted(key for key, count in counts.items() if count > 1)','duplicate = []','duplicate case'],
  ]){
    const mutation=source.replace(from,to);
    expect(mutation).not.toBe(source);
    const failed=run(mutation);
    expect(failed.status).not.toBe(0);
    expect(failed.stderr).toContain("AssertionError: ('"+label+"'");
  }
}
for(const javaScriptEnabled of [true,false]){
  test('screen case matrix checks forward and reverse coverage (scripts '+javaScriptEnabled+')',async({browser,baseURL})=>{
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
      await expect(lab.locator('details')).toContainText('C2 وC4 مفقودتان');
      await expect(lab.locator('details')).toContainText('وجود REQ-B معه لا يجعله معتمدًا');
      await expect(lab.locator('details')).toContainText('أو أن الخادم يطبق الصلاحيات');
      if(javaScriptEnabled){
        await context.grantPermissions(['clipboard-read','clipboard-write']);
        await lab.getByRole('button',{name:'نسخ مختبر تغطية حالات الشاشة'}).press('Enter');
        await expect.poll(()=>page.evaluate(()=>navigator.clipboard.readText())).toBe(source);
      }
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس الدرس'}).press('Enter');
      await expect(page.locator('#reader-example-index-link-'+id)).toBeFocused();
      await lab.getByRole('link',{name:'راجع مختبر البيانات المطلوبة حسب فرع الإرجاع'}).press('Enter');
      await expect(page.locator('#screen-inventory-local-lab')).toBeFocused();
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }finally{await context.close();}
  });
}
test('both extracted ZIPs preserve exact design coverage example and native navigation',async({page,browser},testInfo)=>{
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
      await reader.goto(pathToFileURL(root+'/course/topics/screen-inventory/lesson.html').href);
      const entry=reader.locator('#archive-example-link-'+id);
      await entry.press('Enter');
      const lab=reader.getByRole('region',{name:title,exact:true});
      await expect(lab.getByRole('heading')).toBeFocused();
      const actual=(await lab.locator('pre code').textContent())!;
      expect(actual).toBe(source);
      verify(actual);
      await lab.locator(':scope > details > summary').press('Enter');
      await expect(lab).toContainText('C2 وC4 مفقودتان');
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس هذا الملف',exact:true}).press('Enter');
      await expect(entry).toBeFocused();
      expect(await reader.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }
  }finally{await context.close();}
});
