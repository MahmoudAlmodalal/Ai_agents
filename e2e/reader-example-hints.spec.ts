import {expect,test} from '@playwright/test';
import {spawnSync} from 'node:child_process';
import {pathToFileURL} from 'node:url';
const cases=[
  ['database-performance-engineering','db-query-count-lab',['core-files','rubric']],
  ['database-performance-engineering','db-left-join-filter-proof',['copy','rubric']],
  ['auth-permissions','auth-response-fields-proof',['supplemental-examples','rubric']],
  ['mermaid-syntax','mermaid-meaning-review-example',['diagram-files']],
  ['nextjs-app-router','next-navigation-state-example',['core-packs','rubric']],
] as const;
for(const javaScriptEnabled of [true,false]){
  test('example index labels describe actual material without changing link names (scripts '+javaScriptEnabled+')',async({browser,baseURL})=>{
    const context=await browser.newContext({baseURL,javaScriptEnabled,viewport:{width:320,height:800}});
    try{
      const page=await context.newPage();
      let downloads=0;page.on('download',()=>downloads++);
      for(const [slug,id,kinds] of cases){
        const route='/learn/'+slug;
        await page.goto(route+'#reader-example-index-open');
        const link=page.locator('#reader-example-index-link-'+id);
        const hint=page.locator('#reader-example-hint-'+id);
        await expect(link).toHaveAttribute('aria-describedby','reader-example-hint-'+id);
        for(const kind of kinds)await expect(hint.locator('[data-example-hint-kind="'+kind+'"]')).toBeVisible();
        // A worksheet can be associated with an opted-in diagram example too;
        // exactly one source kind, and no source type invented for copy-only.
        await expect(hint.locator('[data-example-hint-kind]:not([data-example-hint-kind="rubric"])')).toHaveCount(1);
        if(kinds.some(kind=>kind==='rubric'))await expect(hint).toContainText('ورقة دليل مشروع فارغة');
        expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        await link.press('Enter');
        await expect(page).toHaveURL(route+'#'+id);
        await expect(page.locator('#'+id)).toBeFocused();
        expect(downloads).toBe(0);
        expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
        await page.emulateMedia({media:'print'});
        await expect(hint).toBeHidden();
        await page.emulateMedia({media:'screen'});
      }
    }finally{await context.close();}
  });
}
test('both extracted archives display the same source and blank evidence distinctions without downloads or network',async({page,browser},testInfo)=>{
  await page.goto('/dashboard');
  await expect(page.getByTestId('archive-readiness')).toContainText('الحزمتان جاهزتان للتجهيز',{timeout:30000});
  const context=await browser.newContext({offline:true,javaScriptEnabled:false,viewport:{width:320,height:800}});
  try{
    const reader=await context.newPage();
    let downloads=0;reader.on('download',()=>downloads++);
    const external:string[]=[];reader.on('request',r=>{if(/^https?:/.test(r.url()))external.push(r.url());});
    for(const [label,kind] of [['تنزيل مواد المسار فقط','materials'],['تنزيل الحزمة مع سجلاتي','personal']] as const){
      const [file]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:label,exact:true}).press('Enter')]);
      const root=testInfo.outputPath(kind);
      const unzip=spawnSync('python3',['-m','zipfile','-e',await file.path(),root],{encoding:'utf8'});
      expect(unzip.status,unzip.stderr).toBe(0);
      for(const [slug,id,kinds] of cases){
        const url=pathToFileURL(root+'/course/topics/'+slug+'/lesson.html').href;
        await reader.goto(url+'#archive-example-index');
        const link=reader.locator('#archive-example-link-'+id),hint=reader.locator('#archive-example-hint-'+id);
        await expect(link).toHaveAttribute('aria-describedby','archive-example-hint-'+id);
        for(const kind of kinds)await expect(hint.locator('[data-example-hint-kind="'+kind+'"]')).toBeVisible();
        await link.press('Enter');
        await expect(reader).toHaveURL(url+'#'+id);
        await expect(reader.locator('#'+id)).toBeFocused();
        expect(downloads).toBe(0);
        expect(await reader.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
      }
    }
    expect(external).toEqual([]);
  }finally{await context.close();}
});
