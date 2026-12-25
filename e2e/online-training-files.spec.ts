import { expect,test } from '@playwright/test';

const route='/learn/training-files';
const kinds=['core-files','core-packs','diagram-files','production-files','production-worksheets','training-log','next-action-card'];
const counts=[53,3,5,7,7,1,1];

for(const javaScriptEnabled of [true,false]){
  test(`online training filename index opens exact explanations, not automatic downloads (scripts ${javaScriptEnabled})`,async({browser,baseURL},testInfo)=>{
    const context=await browser.newContext({baseURL,javaScriptEnabled,viewport:{width:320,height:800}});
    try{
      const page=await context.newPage();
      let downloads=0;
      page.on('download',()=>downloads++);
      await page.goto('/learn');
      await page.locator('#learn-quick-training-files').press('Enter');
      await expect(page).toHaveURL(route);
      await expect(page.getByRole('heading',{level:1})).toHaveText('فهرس أسماء ملفات التدريب');
      await expect(page.getByText('فتح الاسم يوصلك',{exact:false})).toBeVisible();
      const nav=page.getByRole('navigation',{name:'أنواع ملفات التدريب',exact:true});
      await expect(nav.getByRole('link')).toHaveCount(7);
      for(const [index,kind] of kinds.entries()){
        await nav.getByRole('link').nth(index).press('Enter');
        await expect(page.locator('#'+kind)).toBeFocused();
        const section=page.locator('section[aria-labelledby="'+kind+'"]');
        const rows=section.locator('[data-training-kind]');
        await expect(rows).toHaveCount(counts[index]);
        const texts=await rows.locator('a bdi').allTextContents();
        expect(texts).toEqual([...texts].sort((a,b)=>a.localeCompare(b,'en')));
        for(const link of await rows.getByRole('link').all()){
          expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
          await expect(link).not.toHaveAttribute('download');
          expect(await link.locator('bdi').evaluate(el=>{
            const range=document.createRange();range.selectNodeContents(el);return range.getClientRects().length;
          })).toBe(1);
        }
        if(kind==='core-packs')await section.screenshot({path:testInfo.outputPath('online-training-packs-320.png')});
        await section.getByRole('link',{name:'ارجع لفهرس الأنواع'}).press('Enter');
        await expect(nav).toBeFocused();
      }
      expect(downloads).toBe(0);
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
      await page.getByRole('link',{name:'افتح شرح الملف: quantity_lab.py',exact:true}).press('Enter');
      await expect(page).toHaveURL('/learn/python-backend-foundation#python-type-hints-lab');
      await expect(page.locator('#python-type-hints-lab')).toBeFocused();
      const link=page.locator('a[download="quantity_lab.py"]');
      await expect(link).toHaveCount(1);
      expect(downloads).toBe(0);
      const [file]=await Promise.all([page.waitForEvent('download'),link.press('Enter')]);
      expect(file.suggestedFilename()).toBe('quantity_lab.py');
      await page.goBack();
      await page.getByRole('link',{name:'ارجع لمسار التعلم'}).press('Enter');
      await expect(page.locator('#learn-quick-training-files')).toBeFocused();
      await page.goto('/templates');
      await page.getByRole('link',{name:'افتح فهرس أسماء ملفات التدريب',exact:true}).press('Enter');
      await expect(page).toHaveURL(route);
      expect(downloads).toBe(1);
    }finally{await context.close();}
  });
}

test('all 77 online filename links resolve to their actual native download on the lesson or shared resource page',async({page,request})=>{
  await page.goto(route);
  const entries=await page.locator('[data-training-kind]').evaluateAll(rows=>rows.map(row=>({filename:row.querySelector('bdi')!.textContent!,href:row.querySelector('a')!.getAttribute('href')!})));
  expect(entries).toHaveLength(77);
  const paths=[...new Set(entries.map(e=>e.href.split('#')[0]))];
  for(let i=0;i<paths.length;i+=5){
    const results=await Promise.all(paths.slice(i,i+5).map(async path=>{
      const response=await request.get(path);
      expect(response.status(),path).toBe(200);
      return {path,html:await response.text()};
    }));
    for(const {path,html} of results){
      const matches=entries.filter(e=>e.href.split('#')[0]===path);
      const checks=await page.evaluate(({html,matches})=>{
        const doc=new DOMParser().parseFromString(html,'text/html');
        return matches.map(({filename,href})=>({filename,anchor:!!doc.getElementById(href.split('#')[1]),download:Array.from(doc.querySelectorAll('a[download]')).some(a=>a.getAttribute('download')===filename&&a.getAttribute('href')?.startsWith('data:'))}));
      },{html,matches});
      for(const check of checks)expect(check,`${path}: ${check.filename}`).toEqual({filename:check.filename,anchor:true,download:true});
    }
  }
});
