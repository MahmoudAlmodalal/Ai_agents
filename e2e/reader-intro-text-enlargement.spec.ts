import { expect,test,type Page } from '@playwright/test';
import { getAllTopics } from '../src/lib/topicRegistry';

const topics=getAllTopics();

// Scope: shared lesson header, breadcrumb, project map and contents. The
// authored article and sidebar have their own layout/scroll surfaces.
async function fit(page:Page,width:number,font:number){
  const result=await page.evaluate(font=>{
    document.documentElement.style.fontSize=font+'px';
    const areas=[...document.querySelectorAll('.reader-intro-surface')];
    areas.forEach(area=>area.querySelectorAll('details').forEach(el=>(el as HTMLDetailsElement).open=true));
    const nodes=areas.flatMap(area=>[area,...area.querySelectorAll('*')]).flatMap(el=>{
      const r=el.getBoundingClientRect(),s=getComputedStyle(el);
      if(!r.width||!r.height||s.visibility!=='visible'||el.closest('[hidden],[aria-hidden=true],.sr-only')||
        el.parentElement?.closest('.overflow-auto,.overflow-x-auto,pre'))return [];
      const checkbox=el.matches('input:is([type=radio],[type=checkbox])');
      const control=el.matches('a[href],button,summary,select,input,textarea,label:has(input:is([type=radio],[type=checkbox]))')
        && !el.matches(':disabled,[aria-disabled=true]') && !checkbox
        && !el.matches('label:has(input:disabled)');
      const clipped=control&&(()=>{
        for(let p=el.parentElement;p && areas.some(area=>area.contains(p));p=p.parentElement){
          const bounds=p.getBoundingClientRect();
          if(['hidden','clip','auto','scroll'].includes(getComputedStyle(p).overflowX)&&
             (r.left<bounds.left-1||r.right>bounds.right+1))return true;
        }return false;
      })();
      return [{label:(el.getAttribute('aria-label')||el.textContent||el.id).trim().slice(0,90),tag:el.tagName,
        l:r.left,r:r.right,w:r.width,h:r.height,c:el.clientWidth,sc:el.scrollWidth,display:s.display,
        scroll:['auto','scroll'].includes(s.overflowX),control,clipped}];
    });
    const out=nodes.filter(n=>n.clipped||n.l<-.1||n.r>innerWidth+.1||
      (n.c>0&&n.sc>n.c+1&&!n.scroll&&!['inline','contents'].includes(n.display)&&!['INPUT','TEXTAREA'].includes(n.tag)));
    const small=nodes.filter(n=>n.control&&(n.tag!=='A'||['flex','inline-flex','block','grid','inline-grid'].includes(n.display))&&(n.w<43.99||n.h<43.99));
    const anchors=areas.flatMap(area=>[...area.querySelectorAll('a[href^="#"]')].map(a=>a.getAttribute('href')!));
    const absent=anchors.filter(href=>!document.getElementById(decodeURIComponent(href.slice(1))));
    return {font:getComputedStyle(document.documentElement).fontSize,areas:areas.length,
      controls:nodes.filter(n=>n.control).length,out,small,absent};
  },font);
  console.log({slug:new URL(page.url()).pathname,width,font,controls:result.controls});
  expect(result.font).toBe(font+'px');
  expect(result.areas).toBeGreaterThanOrEqual(3);
  expect(result.controls).toBeGreaterThan(15);
  expect(result.out).toEqual([]);
  expect(result.small).toEqual([]);
  expect(result.absent).toEqual([]);
}

for(let offset=0;offset<topics.length;offset+=20){
  test(`scriptless canonical reader intros reflow at 320px (topics ${offset+1}–${Math.min(offset+20,topics.length)})`,async({browser,baseURL})=>{
    const context=await browser.newContext({baseURL,javaScriptEnabled:false,viewport:{width:320,height:840}});
    try{
      const page=await context.newPage();
      for(const topic of topics.slice(offset,offset+20)){
        const response=await page.goto('/learn/'+topic.slug);
        expect(response?.status()).toBe(200);
        await page.evaluate(()=>document.fonts.ready);
        const header=page.locator('.learning-reader-header');
        await expect(header.getByRole('heading',{level:1})).toHaveText(topic.title);
        await expect(header.getByRole('link',{name:'ابدأ قراءة الشرح',exact:true})).toHaveAttribute('href','#reader-explanation');
        await expect(header.getByRole('link',{name:'رابط عام لبداية الدرس',exact:true})).toHaveAttribute('href','/learn/'+topic.slug);
        await fit(page,320,16);
        await fit(page,320,32);
      }
    }finally{await context.close();}
  });
}

for(const javaScriptEnabled of [true,false]){
  test(`representative reader intro tools and output references reflow (scripts ${javaScriptEnabled})`,async({browser,baseURL})=>{
    const context=await browser.newContext({baseURL,javaScriptEnabled,viewport:{width:320,height:840}});
    if(javaScriptEnabled)await context.addInitScript(()=>Object.defineProperty(navigator,'clipboard',{
      value:{writeText:()=>Promise.reject(new Error('Synthetic clipboard denial'))}
    }));
    try{
      const page=await context.newPage();
      for(const slug of ['prd-specification','screen-inventory','frontend-architecture-planning','nextjs-app-router','project-portfolio-entry']){
        await page.goto('/learn/'+slug+'?temporary=synthetic');
        await page.evaluate(()=>document.fonts.ready);
        const tools=page.getByRole('group',{name:'أدوات قراءة الموضوع'});
        if(javaScriptEnabled)await expect(tools.getByRole('button',{name:'حفظ في المفضلة',exact:true})).toBeVisible();
        else await expect(tools.getByRole('button',{name:'حفظ في المفضلة',exact:true})).toHaveCount(0);
        for(const width of [1280,320]){
          await page.setViewportSize({width,height:840});
          for(const font of [16,32])await fit(page,width,font);
        }
        if(javaScriptEnabled&&slug==='prd-specification'){
          const share=tools.getByRole('group',{name:'مشاركة قسم من الدرس'});
          const select=share.getByRole('combobox',{name:'اختَر القسم للمشاركة'});
          await select.selectOption('reader-explanation');
          const copy=share.getByRole('button',{name:'نسخ رابط القسم',exact:true});
          await copy.press('Enter');
          const manual=share.getByRole('textbox',{name:'رابط القسم للنسخ اليدوي'});
          const url=new URL(await manual.inputValue());
          expect(url.pathname+url.search+url.hash).toBe('/learn/prd-specification#reader-explanation');
          await fit(page,320,32);
          await share.getByRole('button',{name:'تحديد رابط القسم',exact:true}).press('Enter');
          await expect(manual).toBeFocused();
          expect(await manual.evaluate((el:HTMLInputElement)=>el.value.slice(el.selectionStart!,el.selectionEnd!))).toBe(url.href);
          await manual.press('Escape');
          await expect(copy).toBeFocused();
          await expect(select).toHaveValue('reader-explanation');
          await expect(page).toHaveURL('/learn/prd-specification?temporary=synthetic');
        }
      }
    }finally{await context.close();}
  });
}
