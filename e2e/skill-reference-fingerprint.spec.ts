import {expect,test} from '@playwright/test';
import {spawnSync} from 'node:child_process';
import {pathToFileURL} from 'node:url';

const route='/learn/agent-skills',id='skill-reference-fingerprint-proof';
const title='مختبر: نص SKILL.md مطابق، لكن هل الملفات المرجعية هي نفس النسخة؟';
const run=(source:string)=>spawnSync('python3',['-I','-c',source],{env:{NODE_ENV:'test',PATH:process.env.PATH!},encoding:'utf8',timeout:10000});
function verify(source:string){
  const result=run(source);
  expect(result.status,result.stderr).toBe(0);
  expect(result.stderr).toBe('');
  expect(result.stdout.trim().split('\n')).toEqual([
    "same main=match scope=match missing=[] changed=[]",
    "reference changed main=match scope=different missing=[] changed=['references/rules.txt']",
    "reference missing main=match scope=incomplete missing=['references/rules.txt'] changed=[]",
    "swapped paths main=match scope=different missing=[] changed=['references/rules.txt', 'scripts/check.py']",
    "main changed main=different scope=different missing=[] changed=['SKILL.md']",
    "outside scope main=match scope=match missing=[] changed=[]",
    "missing and changed main=match scope=incomplete missing=['references/rules.txt'] changed=['scripts/check.py']",
    "Fixture bytes only; skill loaded and behavior NOT RUN",
  ]);
  for(const [from,to,label] of [
    ['if captured[name] is not None and captured[name] != expected[name]',
     'if name == "SKILL.md" and captured[name] is not None and captured[name] != expected[name]','reference changed'],
    ['package = "incomplete" if missing else ("different" if changed else "match")',
     'package = "different" if changed else "match"','reference missing'],
  ]){
    const mutation=source.replace(from,to);
    expect(mutation).not.toBe(source);
    const failed=run(mutation);
    expect(failed.status).not.toBe(0);
    expect(failed.stderr).toContain("AssertionError: ('"+label+"'");
  }
}
for(const javaScriptEnabled of [true,false]){
  test('skill source scope distinguishes missing and different fixture bytes (scripts '+javaScriptEnabled+')',async({browser,baseURL})=>{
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
      await expect(lab.locator('details')).toContainText('scope=incomplete');
      await expect(lab.locator('details')).toContainText('لا ادعاء تطابق المجلد كله');
      await expect(lab.locator('details')).toContainText('تحميل المهارة وسلوك الوكيل لم يُختبرا');
      if(javaScriptEnabled){
        await context.grantPermissions(['clipboard-read','clipboard-write']);
        await lab.getByRole('button',{name:'نسخ مختبر بصمة مرفقات المهارة'}).press('Enter');
        await expect.poll(()=>page.evaluate(()=>navigator.clipboard.readText())).toBe(source);
      }
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس الدرس'}).press('Enter');
      await expect(page.locator('#reader-example-index-link-'+id)).toBeFocused();
      await lab.getByRole('link',{name:'ارجع لمختبر بصمة النص مقابل الالتزام'}).press('Enter');
      await expect(page.locator('#skill-version-evidence-local-lab')).toBeFocused();
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }finally{await context.close();}
  });
}
test('both extracted ZIPs preserve exact skill manifest exercise without agent execution',async({page,browser},testInfo)=>{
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
      await reader.goto(pathToFileURL(root+'/course/topics/agent-skills/lesson.html').href);
      const entry=reader.locator('#archive-example-link-'+id);
      await entry.press('Enter');
      const lab=reader.getByRole('region',{name:title,exact:true});
      await expect(lab.getByRole('heading')).toBeFocused();
      const actual=(await lab.locator('pre code').textContent())!;
      expect(actual).toBe(source);
      verify(actual);
      await lab.locator(':scope > details > summary').press('Enter');
      await expect(lab).toContainText('تحميل المهارة وسلوك الوكيل لم يُختبرا');
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس هذا الملف',exact:true}).press('Enter');
      await expect(entry).toBeFocused();
      expect(await reader.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }
  }finally{await context.close();}
});
