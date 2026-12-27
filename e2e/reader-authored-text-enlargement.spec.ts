import { expect,test,type Page } from '@playwright/test';
import { getAllTopics } from '../src/lib/topicRegistry';

const topics=getAllTopics();
const affected=['srs','dbml-dbdiagram-io','ux-blueprint','design-system-rules','tailwind-css-responsive','python-backend-foundation'];

async function fit(page:Page,width:number,font:number){
  const result=await page.evaluate(font=>{
    document.documentElement.style.fontSize=font+'px';
    const area=document.querySelector('#reader-explanation .topic-authored-html')!;
    area.querySelectorAll('details').forEach(el=>(el as HTMLDetailsElement).open=true);
    // SVG descendants use viewBox/user units, not HTML client/scroll widths.
    // Check each SVG's physical outer box; diagram-specific tests cover internals.
    const nodes=[area,...area.querySelectorAll('*')].flatMap(el=>{
      const r=el.getBoundingClientRect(),s=getComputedStyle(el);
      if(!r.width||!r.height||s.visibility!=='visible'||el.closest('[hidden],[aria-hidden=true],.sr-only')||
        el.parentElement?.closest('.overflow-x-auto,.overflow-auto,.table-container,pre,.mermaid-viewport,svg'))return [];
      const control=el.matches('a[href],button,input,summary,select,textarea')&&!el.matches(':disabled,[aria-disabled=true]');
      return [{label:(el.getAttribute('aria-label')||el.textContent||el.id).trim().slice(0,90),tag:el.tagName,
        l:r.left,r:r.right,w:r.width,h:r.height,c:el.clientWidth,sc:el.scrollWidth,display:s.display,
        scroll:['auto','scroll'].includes(s.overflowX),control}];
    });
    const out=nodes.filter(n=>n.l<-.1||n.r>innerWidth+.1||
      (n.c>0&&n.sc>n.c+1&&!n.scroll&&!['inline','contents'].includes(n.display)&&!['INPUT','TEXTAREA'].includes(n.tag)));
    const small=nodes.filter(n=>n.control&&(n.tag!=='A'||['flex','inline-flex','block','grid','inline-grid'].includes(n.display))&&(n.w<43.99||n.h<43.99));
    return {font:getComputedStyle(document.documentElement).fontSize,controls:nodes.filter(n=>n.control).length,out,small};
  },font);
  console.log({slug:new URL(page.url()).pathname,width,font,controls:result.controls});
  expect(result.font).toBe(font+'px');
  expect(result.controls).toBeGreaterThan(0);
  expect(result.out).toEqual([]);
  expect(result.small).toEqual([]);
}

for(let offset=0;offset<topics.length;offset+=20){
  test(`scriptless authored explanations reflow (topics ${offset+1}–${Math.min(offset+20,topics.length)})`,async({browser,baseURL})=>{
    const context=await browser.newContext({baseURL,javaScriptEnabled:false,viewport:{width:320,height:840}});
    try{
      const page=await context.newPage();
      for(const topic of topics.slice(offset,offset+20)){
        expect((await page.goto('/learn/'+topic.slug))?.status()).toBe(200);
        await page.evaluate(()=>document.fonts.ready);
        await fit(page,320,16);
        await fit(page,320,32);
      }
    }finally{await context.close();}
  });
}

for(const javaScriptEnabled of [true,false]){
  test(`six affected authored examples retain code and teaching contrast (scripts ${javaScriptEnabled})`,async({browser,baseURL})=>{
    const context=await browser.newContext({baseURL,javaScriptEnabled,viewport:{width:320,height:840}});
    try{
      const page=await context.newPage();
      for(const slug of affected){
        await page.goto('/learn/'+slug);
        await page.evaluate(()=>document.fonts.ready);
        const area=page.locator('#reader-explanation .topic-authored-html');
        if(javaScriptEnabled)await expect(area).toHaveAttribute('data-code-copy-ready','');
        const plain=area.locator('pre:not(.code-content)');
        const original=await plain.allTextContents();
        for(const width of [1280,320]){
          await page.setViewportSize({width,height:840});
          for(const font of [16,32])await fit(page,width,font);
        }
        expect(await plain.allTextContents()).toEqual(original);
        if(slug==='dbml-dbdiagram-io'||slug==='python-backend-foundation'){
          const pre=plain.filter({hasText:slug==='dbml-dbdiagram-io'?'Table table_name':'backend/'}).first();
          const geometry=await pre.evaluate(el=>({client:el.clientWidth,scroll:el.scrollWidth,overflow:getComputedStyle(el).overflowX}));
          expect(geometry.scroll).toBeGreaterThan(geometry.client);
          expect(geometry.overflow).toBe('auto');
          await pre.focus();
          await expect(pre).toBeFocused();
          await page.keyboard.press('ArrowRight');
          await expect.poll(()=>pre.evaluate(el=>Math.abs(el.scrollLeft))).toBeGreaterThan(0);
        }
        if(slug==='ux-blueprint'){
          expect(JSON.parse((await area.getByLabel('بيانات النموذج قبل القفل',{exact:true}).textContent())!)).toEqual({title:'Draft',recordId:'R-1'});
          expect(JSON.parse((await area.getByLabel('بيانات النموذج أثناء القفل',{exact:true}).textContent())!)).toEqual({});
          expect(JSON.parse((await area.getByLabel('معاينة الحقل المسموح',{exact:true}).textContent())!)).toEqual({title:'Draft'});
        }
        if(slug==='tailwind-css-responsive'){
          const contained=await area.locator('[data-toolbar-demo]').evaluateAll(rows=>rows.map(row=>{
            const outer=row.getBoundingClientRect(),chip=row.querySelector('[data-example-chip]')!.getBoundingClientRect();
            return {kind:row.getAttribute('data-toolbar-demo'),fits:chip.left>=outer.left-.1&&chip.right<=outer.right+.1};
          }));
          expect(contained).toEqual([{kind:'clipped',fits:false},{kind:'wrapped',fits:true}]);
        }
      }
    }finally{await context.close();}
  });
}

test('plain DBML code in a quick preview scrolls with arrows rather than navigating lessons',async({page})=>{
  await page.setViewportSize({width:320,height:840});
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.goto('/');
  const searchOpener=page.getByRole('button',{name:'البحث',exact:true});
  await expect(searchOpener).toBeEnabled();
  await searchOpener.press('Enter');
  const search=page.getByRole('searchbox',{name:'ابحث في المواضيع'});
  await search.fill('dbml-dbdiagram-io');
  await search.press('Enter');
  const opener=page.locator('article.topic-card').filter({has:page.locator('h3 a[href="/learn/dbml-dbdiagram-io"]')}).getByRole('button',{name:'معاينة سريعة'});
  await opener.press('Enter');
  const dialog=page.getByRole('dialog');
  const original=await dialog.getAttribute('aria-label');
  const pre=dialog.locator('pre:not(.code-content)').filter({hasText:'Table table_name'}).first();
  await expect(pre).toBeVisible();
  await page.evaluate(()=>document.documentElement.style.fontSize='32px');
  expect(await pre.evaluate(el=>el.scrollWidth-el.clientWidth)).toBeGreaterThan(50);
  await pre.focus();
  await expect(pre).toBeFocused();
  await page.keyboard.press('ArrowRight');
  await expect(dialog).toHaveAttribute('aria-label',original!);
  await expect.poll(()=>pre.evaluate(el=>el.scrollLeft)).toBeGreaterThan(0);
  const left=await pre.evaluate(el=>el.scrollLeft);
  await page.keyboard.press('ArrowLeft');
  await expect.poll(()=>pre.evaluate(el=>el.scrollLeft)).toBeLessThan(left);
  await expect(pre).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0);
  await expect(opener).toBeFocused();
});
