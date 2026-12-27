import { expect,test,type Page,type Locator } from '@playwright/test';
import { getAllTopics } from '../src/lib/topicRegistry';

const topics=getAllTopics();
const slugs=['project-idea-mvp','prd-specification','dbml-dbdiagram-io','ux-blueprint','python-backend-foundation','project-portfolio-entry'];

async function openPreview(page:Page,slug:string){
  await page.setViewportSize({width:320,height:840});
  await page.goto('/');
  const searchOpener=page.getByRole('button',{name:'البحث',exact:true});
  await expect(searchOpener).toBeEnabled();
  await searchOpener.press('Enter');
  const search=page.getByRole('searchbox',{name:'ابحث في المواضيع'});
  await search.fill(slug);
  await search.press('Enter');
  const opener=page.locator('article.topic-card').filter({has:page.locator('h3 a[href="/learn/'+slug+'"]')}).getByRole('button',{name:'معاينة سريعة'});
  await expect(opener).toBeEnabled();
  await opener.press('Enter');
  const dialog=page.getByRole('dialog');
  await expect(dialog.locator('.topic-authored-html')).toHaveAttribute('data-code-copy-ready','');
  await page.evaluate(()=>document.fonts.ready);
  return {dialog,opener};
}

async function fit(page:Page,dialog:Locator,width:number,height:number,font:number){
  await page.setViewportSize({width,height});
  await page.evaluate(font=>{document.documentElement.style.fontSize=font+'px'},font);
  // Let rem-based style and layout settle after the viewport and font change.
  await page.evaluate(()=>new Promise<void>(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))));
  const result=await dialog.evaluate(d=>{
    const body=d.querySelector('.modal-content-area')!,header=d.querySelector('.preview-toolbar')!,footer=d.querySelector('.preview-neighbors')!;
    const rect=(el:Element)=>{const r=el.getBoundingClientRect();return {l:r.left,r:r.right,t:r.top,b:r.bottom,w:r.width,h:r.height,c:el.clientWidth,sc:el.scrollWidth}};
    const areas=[header,footer,...Array.from(body.children).filter(el=>!el.classList.contains('topic-authored-html')&&!el.querySelector('.topic-authored-html'))];
    const nodes=areas.flatMap(a=>[a,...a.querySelectorAll('*')]).flatMap(el=>{
      const r=el.getBoundingClientRect(),s=getComputedStyle(el);
      if(!r.width||!r.height||s.visibility!=='visible'||el.closest('[aria-hidden=true],.sr-only,[hidden]')||
         el.parentElement?.closest('.overflow-x-auto,.overflow-auto,.table-container,pre,svg,.mermaid-viewport'))return [];
      const control=el.matches('a[href],button,summary,textarea,select,label:has(input[type=checkbox],input[type=radio])')&&!el.matches(':disabled,[aria-disabled=true],label:has(input:disabled)');
      return {...rect(el),label:(el.getAttribute('aria-label')||el.textContent||el.id).trim().slice(0,80),tag:el.tagName,display:s.display,scroll:['auto','scroll'].includes(s.overflowX),control,clamped:el.matches('.preview-destination.line-clamp-2')};
    });
    const out=nodes.filter(n=>n.l<-.1||n.r>innerWidth+.1||(n.c>0&&n.sc>n.c+1&&!n.scroll&&!n.clamped&&!['inline','contents'].includes(n.display)&&!['INPUT','TEXTAREA'].includes(n.tag)));
    const small=nodes.filter(n=>n.control&&(n.tag!=='A'||['flex','inline-flex','block','grid','inline-grid'].includes(n.display))&&(n.w<43.99||n.h<43.99));
    const styles=getComputedStyle(body);
    return {font:getComputedStyle(document.documentElement).fontSize,dialog:rect(d),header:rect(header),footer:rect(footer),body:rect(body),
      readingHeight:body.clientHeight-parseFloat(styles.paddingTop)-parseFloat(styles.paddingBottom),
      out,small,controls:nodes.filter(n=>n.control).length};
  });
  console.log({title:await dialog.getAttribute('aria-label'),width,height,font,readingHeight:result.readingHeight,controls:result.controls});
  expect(result.font).toBe(font+'px');
  expect(result.header.t).toBeGreaterThanOrEqual(-.1);
  expect(result.footer.b).toBeLessThanOrEqual(height+.1);
  expect(result.readingHeight).toBeGreaterThanOrEqual(140);
  expect(result.dialog.sc).toBeLessThanOrEqual(result.dialog.c+1);
  expect(result.body.sc).toBeLessThanOrEqual(result.body.c+1);
  expect(result.out).toEqual([]);
  expect(result.small).toEqual([]);
}

for(let i=0;i<slugs.length;i+=2){
  test(`preview preserves real reading space and metadata at enlarged text (group ${i/2+1})`,async({page})=>{
    await page.emulateMedia({reducedMotion:'reduce'});
    for(const slug of slugs.slice(i,i+2)){
      const topic=topics.find(topic=>topic.slug===slug)!;
      const {dialog,opener}=await openPreview(page,slug);
      const summary=dialog.getByRole('region',{name:'ملخص الموضوع',exact:true});
      await expect(summary.getByRole('heading',{name:topic.title,exact:true})).toBeVisible();
      await expect(summary).toContainText(topic.stageTag);
      await expect(summary).toContainText(topic.categoryName!);
      const index=topics.indexOf(topic);
      for(const [direction,destination,label] of [['prev',topics[index-1],'السابق في المسار'],['next',topics[index+1],'التالي في المسار']] as const){
        const button=dialog.getByRole('button',{name:label,exact:true});
        if(destination){
          const text=button.locator('#preview-'+direction+'-destination');
          await expect(text).toContainText(destination.title);
          await expect(button).toHaveAccessibleDescription('موضوع '+destination.number+': '+destination.title+' التنقّل حسب ترتيب المسار، مش حسب الفلتر الحالي.');
        }else await expect(button).toBeDisabled();
      }
      for(const [width,height] of [[320,640],[320,840],[1280,800]]){
        for(const font of [16,32])await fit(page,dialog,width,height,font);
      }
      await fit(page,dialog,320,640,32);
      const close=dialog.getByRole('button',{name:'إغلاق',exact:true});
      await close.focus();
      await expect(close).toBeInViewport();
      await page.keyboard.press('Tab');
      const body=dialog.getByRole('region',{name:'محتوى معاينة الدرس',exact:true});
      await expect(body).toBeFocused();
      await page.keyboard.press('End');
      const progress=dialog.getByRole('progressbar');
      await expect(progress).toHaveAttribute('aria-valuenow','100');
      await expect(close).toBeInViewport();
      const next=dialog.getByRole('button',{name:'التالي في المسار',exact:true});
      const previous=dialog.getByRole('button',{name:'السابق في المسار',exact:true});
      if(await next.isEnabled()){
        await next.press('Enter');
        await expect(dialog).toHaveAccessibleName(topics[topics.indexOf(topic)+1].title);
        await expect(next).toBeFocused();
      }else{
        await previous.press('Enter');
        await expect(dialog).toHaveAccessibleName(topics[topics.indexOf(topic)-1].title);
        await expect(previous).toBeFocused();
      }
      await expect(progress).toHaveAttribute('aria-valuenow','0');
      await expect.poll(()=>body.evaluate(el=>el.scrollTop)).toBe(0);
      await page.keyboard.press('Escape');
      await expect(dialog).toHaveCount(0);
      await expect(opener).toBeFocused();
    }
  });
}
