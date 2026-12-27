import {test,expect,type Page} from '@playwright/test';
import {getAllTopics} from '../src/lib/topicRegistry';
import {PRODUCTION_LESSONS} from '../src/data/productionTrack';

const sections=[
 ['من وين أبدأ؟','about-starting-point','البداية'],
 ['أي فهرس أفتح؟','about-course-scope','الفهارس'],
 ['شو رح أبني؟','about-example-title','مثال المشروع'],
 ['هل المنتج بحاجة لذكاء اصطناعي؟','about-no-model','الذكاء الاصطناعي'],
] as const;
async function fit(page:Page,width:number,font:number){
  await page.setViewportSize({width,height:800});
  await page.evaluate(font=>{document.documentElement.style.fontSize=font+'px'},font);
  await page.waitForTimeout(180);
  const r=await page.evaluate(()=>{
    const area=document.querySelector('.course-about-surface')!;
    const nodes=[area,...area.querySelectorAll('*')].flatMap(el=>{
      const r=el.getBoundingClientRect(),s=getComputedStyle(el);
      if(!r.width||!r.height||s.visibility!=='visible'||el.closest('[aria-hidden=true],.sr-only,[hidden]')||el.parentElement?.closest('.overflow-x-auto,.overflow-auto,pre,svg'))return [];
      const control=el.matches('a[href],button,summary')&&!el.matches(':disabled,[aria-disabled=true]');
      return {tag:el.tagName,label:(el.getAttribute('aria-label')||el.textContent||el.id).trim().slice(0,80),l:r.left,r:r.right,w:r.width,h:r.height,c:el.clientWidth,sc:el.scrollWidth,display:s.display,scroll:['auto','scroll'].includes(s.overflowX),control};
    });
    const out=nodes.filter(n=>n.l<-.1||n.r>innerWidth+.1||(n.c>0&&n.sc>n.c+1&&!n.scroll&&!['inline','contents'].includes(n.display)));
    const small=nodes.filter(n=>n.control&&(n.tag!=='A'||['flex','inline-flex','block','grid','inline-grid'].includes(n.display))&&(n.w<43.99||n.h<43.99));
    return {font:getComputedStyle(document.documentElement).fontSize,padding:getComputedStyle(area).paddingInlineStart,controls:nodes.filter(n=>n.control).length,out,small,scroll:area.scrollWidth,client:area.clientWidth};
  });
  console.log({width,font,padding:r.padding,controls:r.controls});
  expect(r.font).toBe(font+'px');expect(r.controls).toBeGreaterThanOrEqual(26);
  expect(r.scroll).toBeLessThanOrEqual(r.client+1);expect(r.out).toEqual([]);expect(r.small).toEqual([]);
}
for(const javaScriptEnabled of [true,false]){
  test(`course overview keeps all starting and evidence destinations at enlarged text (scripts ${javaScriptEnabled})`,async({browser,baseURL})=>{
    const context=await browser.newContext({baseURL,javaScriptEnabled,serviceWorkers:'block',viewport:{width:320,height:800}});
    try{
      const page=await context.newPage();await page.goto('/about');await page.evaluate(()=>document.fonts.ready);
      const allLinks=await page.locator('.course-about-surface a[href]').evaluateAll(nodes=>nodes.map(n=>[n.textContent?.trim(),n.getAttribute('href'),n.getAttribute('aria-label')]));
      for(const width of [320,1280])for(const font of [16,32])await fit(page,width,font);
      await fit(page,320,32);
      const nav=page.getByRole('navigation',{name:'بهالصفحة',exact:true});
      await expect(nav.getByRole('link')).toHaveCount(4);
      for(const [label,id,returnLabel] of sections){
        await nav.getByRole('link',{name:label,exact:true}).press('Enter');
        await expect(page).toHaveURL('/about#'+id);
        await expect(page.locator('#'+id)).toBeFocused();
        await page.getByRole('link',{name:'ارجع لفهرس الصفحة من قسم '+returnLabel,exact:true}).press('Enter');
        await expect(page.locator('#about-overview-index')).toBeFocused();
      }
      const count=new Intl.NumberFormat('ar',{numberingSystem:'arab'});
      const scope=page.getByRole('navigation',{name:'أي فهرس تفتح؟'});
      await expect(scope).toContainText(count.format(getAllTopics().length)+' موضوعًا');
      await expect(scope).toContainText(count.format(PRODUCTION_LESSONS.length)+' محاضرات');
      expect(await page.locator('.course-about-surface a[href]').evaluateAll(nodes=>nodes.map(n=>[n.textContent?.trim(),n.getAttribute('href'),n.getAttribute('aria-label')]))).toEqual(allLinks);
      const decision=page.getByRole('region',{name:'هل لازم أضيف ذكاء اصطناعي للمنتج؟'});
      await expect(decision).toContainText('من غير ما تضيف نموذجًا للمنتج');
      const link=decision.getByRole('link',{name:'شوف كيف توثّق قرار الحل بدون نموذج'});
      await link.press('Enter');await expect(page).toHaveURL('/learn/production/16#draft-no-model-decision');
      await expect(page.locator('#draft-no-model-decision')).toBeFocused();
    }finally{await context.close();}
  });
}
