import { expect, test, type Page } from '@playwright/test';

// This is a controlled root-text-size check, not actual browser zoom or a
// full audit of the catalog cards and filter toolbar below the search header.
async function inspectHeader(page: Page, width: number, font: number) {
  const result = await page.evaluate(font=>{
    document.documentElement.style.fontSize = font+'px';
    const root = document.querySelector('.site-header-sub') as HTMLElement;
    const nodes = [...root.querySelectorAll('*')].flatMap(el=>{
      const r=el.getBoundingClientRect(),s=getComputedStyle(el);
      if(!r.width || !r.height || s.visibility!=='visible' || el.closest('[aria-hidden=true],.sr-only')) return [];
      const control=el.matches('a[href],button,input')&&!el.matches(':disabled,[aria-disabled=true]');
      const clipped=control && (()=>{
        for(let p=el.parentElement;p && root.contains(p);p=p.parentElement){
          const bounds=p.getBoundingClientRect();
          if(['hidden','clip','auto','scroll'].includes(getComputedStyle(p).overflowX) &&
             (r.left<bounds.left-1||r.right>bounds.right+1))return true;
        }
        return false;
      })();
      return [{tag:el.tagName,label:(el.getAttribute('aria-label')||el.textContent||el.id).trim().slice(0,90),
        l:r.left,r:r.right,w:r.width,h:r.height,c:el.clientWidth,sc:el.scrollWidth,display:s.display,control,clipped}];
    });
    const out=nodes.filter(n=>n.clipped || n.l<-.1 || n.r>innerWidth+.1 ||
      (n.c>0 && n.sc>n.c+1 && !['inline','contents'].includes(n.display) && n.tag!=='INPUT'));
    const small=nodes.filter(n=>n.control&&(n.w<43.99||n.h<43.99));
    const input=[...root.querySelectorAll('input')].find(el=>el.getBoundingClientRect().width);
    const slot=input?.nextElementSibling?.getBoundingClientRect();
    const box=input?.getBoundingClientRect();
    const icon=input?.previousElementSibling?.getBoundingClientRect();
    return {root:root.scrollWidth,client:root.clientWidth,font:getComputedStyle(document.documentElement).fontSize,out,small,
      input:input?{id:input.id,content:input.clientWidth-parseFloat(getComputedStyle(input).paddingLeft)-parseFloat(getComputedStyle(input).paddingRight),
        iconClear:!!box&&!!icon&&icon.left>=box.right-.1,slotClear:!!box&&!!slot&&slot.right<=box.left+.1,slotWidth:slot?.width,slotHeight:slot?.height}:null};
  },font);
  console.log({width,font,field:result.input?.content,root:result.root});
  expect(result.font).toBe(font+'px');
  expect(result.client).toBe(width);
  expect(result.root).toBe(width);
  expect(result.out).toEqual([]);
  expect(result.small).toEqual([]);
  if(result.input) {
    expect(result.input.content).toBeGreaterThanOrEqual(100);
    expect(result.input.iconClear).toBe(true);
    expect(result.input.slotClear).toBe(true);
    expect(result.input.slotWidth).toBeGreaterThanOrEqual(44);
    expect(result.input.slotHeight).toBeGreaterThanOrEqual(44);
  }
  return result.input;
}

for (const javaScriptEnabled of [true,false]) {
  test(`catalog search header preserves a usable typing area with enlarged text (scripts ${javaScriptEnabled})`,async({browser,baseURL})=>{
    const context=await browser.newContext({baseURL,javaScriptEnabled,viewport:{width:320,height:900}});
    try {
      const page=await context.newPage();
      await page.goto('/');
      await page.evaluate(()=>document.fonts.ready);
      const header=page.locator('.site-header-sub');
      const toggle=header.getByRole('button',{name:'البحث',exact:true});
      const field=header.getByRole('searchbox',{name:'ابحث في المواضيع'});
      if(javaScriptEnabled) await expect(toggle).toHaveAttribute('aria-keyshortcuts','Alt+/');
      else await expect(toggle).toBeDisabled();
      for(const width of [320,640,767,768,1024,1280]) {
        await page.setViewportSize({width,height:900});
        if(javaScriptEnabled && width<768 && await toggle.getAttribute('aria-expanded')==='false') {
          await toggle.press('Enter');
          await expect(field).toBeFocused();
        }
        for(const font of [16,32]) {
          if(javaScriptEnabled) {
            await field.fill('');
            const empty=await inspectHeader(page,width,font);
            expect(empty?.id).toBe(width>=768?'catalog-search-desktop':'catalog-search-mobile');
            for(const [query,direction] of [['user-flow · مخطط','ltr'],['مخطط · user-flow','rtl']] as const) {
              await field.fill(query);
              await expect(field).toHaveCSS('direction',direction);
              await expect(field).toHaveValue(query);
              const populated=await inspectHeader(page,width,font);
              expect(populated?.slotWidth).toBe(empty?.slotWidth);
              // The wrapping row can redistribute free width; the input still
              // needs its measured usable area and an unchanged clear slot.
              expect(populated?.content).toBeGreaterThanOrEqual(100);
            }
            const clear=header.getByRole('button',{name:'مسح عبارة البحث',exact:true});
            await clear.press('Enter');
            await expect(field).toBeFocused();
            await expect(field).toHaveValue('');
          } else {
            const state=await inspectHeader(page,width,font);
            if(width>=768){
              await expect(field).toBeDisabled();
              expect(state?.id).toBe('catalog-search-desktop');
            } else {
              await expect(field).toHaveCount(0);
              expect(state).toBeNull();
            }
            await expect(header.getByText(/البحث التفاعلي بحاجة إلى JavaScript/)).toBeVisible();
          }
        }
      }
      if(javaScriptEnabled){
        await page.locator('.catalog-heading-title').focus();
        await page.keyboard.press('Alt+/');
        await expect(field).toBeFocused();
        await field.fill('user-flow');
        await field.evaluate((input:HTMLInputElement)=>input.setSelectionRange(0,4,'forward'));
        await page.setViewportSize({width:320,height:900});
        await expect(field).toBeFocused();
        expect(await field.evaluate((input:HTMLInputElement)=>input.selectionStart)).toBe(0);
        expect(await field.evaluate((input:HTMLInputElement)=>input.selectionEnd)).toBe(4);
        await expect(field).toHaveValue('user-flow');
        await inspectHeader(page,320,32);
        await page.setViewportSize({width:1280,height:900});
        await expect(field).toBeFocused();
        expect(await field.evaluate((input:HTMLInputElement)=>input.selectionEnd)).toBe(4);
        await field.press('Escape');
        await expect(field).toHaveValue('');
        await expect(field).toBeFocused();
        await field.fill('user-flow');
        await expect(page.locator('article.topic-card h3 a[href="/learn/user-flow-modeling"]')).toBeVisible();
      }
    }finally{await context.close();}
  });
}
