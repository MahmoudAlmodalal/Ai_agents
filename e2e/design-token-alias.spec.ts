import {expect,test,type Browser,type Page} from '@playwright/test';
import {spawnSync} from 'node:child_process';
import {pathToFileURL} from 'node:url';

const slug='design-md-spec',route='/learn/'+slug,id='design-token-alias-proof';
const title='مختبر: لون الزر مطابق، بس هل اتبع التوكن الصحيح؟';
const samples=['bound','missing','cycle','wrong-role','wrong-type'] as const;
const initial=[
  ['#047857','rgb(4, 120, 87)'],
  ['','rgb(4, 120, 87)'],
  ['','rgb(4, 120, 87)'],
  ['#047857','rgb(4, 120, 87)'],
  ['12px','rgba(0, 0, 0, 0)'],
];
const changed=[['#065f46','rgb(6, 95, 70)'],...initial.slice(1)];
const snapshot=(page:Page)=>page.evaluate(ids=>ids.map(id=>{
  const element=document.getElementById(id)!;
  const css=getComputedStyle(element);
  return [css.getPropertyValue('--button-bg').trim(),css.backgroundColor];
}),samples);
async function verify(page:Page,expected:string[][]){
  expect(await snapshot(page)).toEqual(expected);
  for(const [i,id] of samples.entries()){
    const [alias,color]=expected[i];
    await expect(page.locator('#'+id+'-result')).toHaveText((alias||'UNRESOLVED')+' | '+color);
  }
}
async function runFixture(browser:Browser,source:string){
  expect(source).not.toMatch(/https?:\/\//);
  const context=await browser.newContext({offline:true,javaScriptEnabled:true,viewport:{width:320,height:800}});
  try{
    const network:string[]=[];
    const scriptErrors:string[]=[];
    async function fixture(text:string){
      const page=await context.newPage();
      page.on('request',request=>{if(/^https?:/.test(request.url()))network.push(request.url());});
      page.on('pageerror',error=>scriptErrors.push(error.message));
      await page.setContent(text);
      return page;
    }
    // Separate documents for each variant, as when opening a new local file.
    // Replacing content in a live document can retain its JS lexical bindings.
    const page=await fixture(source);
    await verify(page,initial);
    await page.locator('#change').press('Enter');
    await verify(page,changed);
    await expect(page.locator('#change')).toBeFocused();
    await page.locator('#reset').press('Enter');
    await verify(page,initial);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    const wrong=source.replace('#bound { --button-bg: var(--brand); }','#bound { --button-bg: var(--danger); }');
    expect(wrong).not.toBe(source);
    const wrongPage=await fixture(wrong);
    await verify(wrongPage,initial);
    await wrongPage.locator('#change').press('Enter');
    expect(await snapshot(wrongPage)).not.toEqual(changed);
    expect((await snapshot(wrongPage))[0]).toEqual(initial[0]);
    const noFallback=source.replace('background-color: var(--button-bg, #047857);','background-color: var(--button-bg);');
    expect(noFallback).not.toBe(source);
    const missingPage=await fixture(noFallback);
    const result=await snapshot(missingPage);
    expect(result).not.toEqual(initial);
    expect(result[1]).toEqual(['','rgba(0, 0, 0, 0)']);
    expect(result[2]).toEqual(['','rgba(0, 0, 0, 0)']);
    await expect(missingPage.locator('#missing-result')).toHaveText('UNRESOLVED | rgba(0, 0, 0, 0)');
    expect(network).toEqual([]);
    expect(scriptErrors).toEqual([]);
  }finally{await context.close();}
  const scriptless=await browser.newContext({offline:true,javaScriptEnabled:false,viewport:{width:320,height:800}});
  try{
    const page=await scriptless.newPage();
    await page.setContent(source);
    await expect(page.locator('#change')).toBeDisabled();
    await expect(page.locator('#reset')).toBeDisabled();
    await expect(page.locator('output')).toHaveText(Array(5).fill('لم يُقَس'));
  }finally{await scriptless.close();}
}
for(const javaScriptEnabled of [true,false]){
  test('design-token source distinguishes fallback and semantic role on local browser scripts '+javaScriptEnabled,async({browser,baseURL})=>{
    const context=await browser.newContext({baseURL,javaScriptEnabled,viewport:{width:320,height:800}});
    try{
      const page=await context.newPage();
      await page.goto(route+'#'+id);
      const lab=page.getByRole('region',{name:title,exact:true});
      await expect(lab.getByRole('heading')).toBeFocused();
      const source=(await lab.locator('pre code').textContent())!;
      const summary=lab.locator('summary');
      expect((await summary.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await summary.press('Enter');
      await expect(lab.locator('details')).toContainText('rgb(6, 95, 70)');
      await expect(lab.locator('details')).toContainText('التوكن غير محلول');
      await expect(lab.locator('details')).toContainText('ليست لونًا');
      await expect(lab.locator('details')).toContainText('لا يثبت اختيار اسم التوكن أو مصدره');
      if(javaScriptEnabled){
        await context.grantPermissions(['clipboard-read','clipboard-write']);
        await lab.getByRole('button',{name:'نسخ مختبر ربط توكن التصميم'}).press('Enter');
        await expect.poll(()=>page.evaluate(()=>navigator.clipboard.readText())).toBe(source);
      }
      await runFixture(browser,source);
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس الدرس'}).press('Enter');
      await expect(page.locator('#reader-example-index-link-'+id)).toBeFocused();
      await lab.getByRole('link',{name:'ارجع لمختبر قياس التباين في الحالات الفعلية'}).press('Enter');
      await expect(page.locator('#design-contrast-local-lab')).toBeFocused();
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }finally{await context.close();}
  });
}
test('both extracted ZIP directories include exact executable token-alias source without claiming a design review',async({page,browser},testInfo)=>{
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
      await reader.goto(pathToFileURL(root+'/resources/examples.html').href);
      const entry=reader.locator('a[data-archive-authored-example="'+slug+'#'+id+'"]');
      await expect(entry).toHaveCount(1);
      await entry.press('Enter');
      const lab=reader.getByRole('region',{name:title,exact:true});
      await expect(lab.getByRole('heading')).toBeFocused();
      const actual=(await lab.locator('pre code').textContent())!;
      expect(actual).toBe(source);
      await runFixture(browser,actual);
      await lab.locator(':scope > details > summary').press('Enter');
      await expect(lab).toContainText('لا تستخدم هذا المثال كدليل على اتصال Stitch');
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس هذا الملف',exact:true}).press('Enter');
      await expect(reader.locator('#archive-example-link-'+id)).toBeFocused();
      expect(await reader.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }
  }finally{await context.close();}
});
