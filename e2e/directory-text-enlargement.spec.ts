import {expect,test,type Page} from '@playwright/test';

// A controlled root-font doubling at 320 CSS px, not a browser zoom,
// device accessibility setting or complete WCAG text-resize certification.
async function inspect(page:Page,font:number){
  return page.evaluate(font=>{
    document.documentElement.style.fontSize=font+'px';
    const main=document.querySelector('main')!;
    const root=main.firstElementChild as HTMLElement;
    main.querySelectorAll('details').forEach(el=>(el as HTMLDetailsElement).open=true);
    const nodes=[...main.querySelectorAll('a[href],button,summary,input,select,textarea')].flatMap(el=>{
      const rect=el.getBoundingClientRect(),style=getComputedStyle(el);
      if(!rect.width||!rect.height||style.visibility!=='visible'||el.closest('[aria-hidden=true],[hidden]')||el.matches(':disabled,[aria-disabled=true]'))return [];
      const label=(el.getAttribute('aria-label')||el.textContent||el.id).trim();
      const block=el.tagName!=='A'||['flex','inline-flex','block','grid','inline-grid'].includes(style.display);
      return [{label,t:el.tagName,l:rect.left,r:rect.right,w:rect.width,h:rect.height,block}];
    });
    // Inspect actual geometry beyond document.scrollWidth, because the
    // global overflow clip previously hid the oversized flex child.
    const out=nodes.filter(x=>x.l<-0.1||x.r>innerWidth+0.1);
    const small=nodes.filter(x=>x.block&&(x.w<43.99||x.h<43.99));
    return {font:getComputedStyle(document.documentElement).fontSize,width:document.documentElement.scrollWidth,mainWidth:main.scrollWidth,rootWidth:root.getBoundingClientRect().width,count:nodes.length,out,small};
  },font);
}

for(const javaScriptEnabled of [true,false]){
  test('training and rubric directory controls fit enlarged text at 320px scripts '+javaScriptEnabled,async({browser,baseURL})=>{
    const context=await browser.newContext({baseURL,javaScriptEnabled,viewport:{width:320,height:800}});
    try{
      const page=await context.newPage();
      for(const path of ['/learn/training-files','/learn/rubric-worksheets']){
        await page.goto(path);await page.evaluate(()=>document.fonts.ready);
        if(javaScriptEnabled)await expect(page.getByRole('search')).toBeVisible();
        for(const font of [16,32]){
          const actual=await inspect(page,font);
          console.log(path,javaScriptEnabled,font,actual.count,actual.mainWidth,actual.rootWidth);
          expect(actual.font).toBe(font+'px');
          expect(actual.count).toBeGreaterThan(180);
          expect(actual.width).toBe(320);
          expect(actual.rootWidth).toBe(320);
          expect(actual.mainWidth).toBe(320);
          expect(actual.out).toEqual([]);
          expect(actual.small).toEqual([]);
        }
        if(!javaScriptEnabled){
          const nav=path.endsWith('training-files')?page.getByRole('navigation',{name:'أنواع ملفات التدريب'}):page.getByRole('navigation',{name:'نطاقات أرقام المواضيع'});
          const link=nav.getByRole('link').first();
          await link.press('Enter');
          const target=await link.getAttribute('href');
          await expect(page.locator(target!)).toBeFocused();
          const actual=await inspect(page,32);expect(actual.out).toEqual([]);
        }
      }
    }finally{await context.close();}
  });
}
test('enlarged directory search results and disclosed paths remain horizontally reachable by keyboard',async({page})=>{
  await page.setViewportSize({width:320,height:800});
  let downloads=0;page.on('download',()=>downloads++);
  const journeys=[
    {route:'/learn/training-files',query:'course/topics/nextjs-app-router/build-sources/README.md',selector:'a[data-file-result]',href:'/learn/nextjs-app-router#next-navigation-state-example',code:'[data-extracted-path]'},
    {route:'/learn/rubric-worksheets',query:'course/topics/python-backend-foundation/rubric-evidence-python-backend-foundation.md',selector:'a[data-rubric-result]',href:'/learn/python-backend-foundation#reader-rubric',code:'[data-rubric-extracted-path="markdown"]'},
  ] as const;
  for(const item of journeys){
    await page.goto(item.route);await page.evaluate(()=>document.documentElement.style.fontSize='32px');
    const search=page.getByRole('search'),field=search.getByRole('searchbox');
    await expect(field).toBeVisible();await field.fill(item.query);
    const result=search.locator(item.selector);
    await expect(result).toHaveCount(1);await expect(result).toHaveAttribute('href',item.href);
    await expect(search.locator(item.code)).toHaveText(item.query);
    const actual=await inspect(page,32);
    expect(actual.width).toBe(320);expect(actual.mainWidth).toBe(320);
    expect(actual.out).toEqual([]);expect(actual.small).toEqual([]);
    await field.press('Enter');await expect(result).toBeFocused();
    const rect=(await result.boundingBox())!;expect(rect.x).toBeGreaterThanOrEqual(0);expect(rect.x+rect.width).toBeLessThanOrEqual(320.01);
    await result.press('Enter');await expect(page).toHaveURL(item.href);
    await expect(page.locator(item.href.slice(item.href.indexOf('#')))).toBeFocused();
    await page.goBack();await expect(field).toHaveValue(item.query);await expect(result).toBeFocused();
    const back=await inspect(page,32);expect(back.out).toEqual([]);expect(back.mainWidth).toBe(320);
    await result.press('Escape');await expect(field).toBeFocused();
    await field.press('Escape');await expect(field).toHaveValue('');
  }
  expect(downloads).toBe(0);
});
