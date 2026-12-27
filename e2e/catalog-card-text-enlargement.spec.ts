import { expect, test, type Page } from '@playwright/test';
import { getAllTopics } from '../src/lib/topicRegistry';
import { formatReadingTime } from '../src/utils/searchUtils';
import { formatBidiString } from '../src/components/BidiText';

const topics=getAllTopics();

// Controlled root font enlargement. The subtitle and two-line summary are
// intentionally text-only previews; metadata and action controls are not.
async function fit(page:Page,width:number,font:number){
  const result=await page.evaluate(font=>{
    document.documentElement.style.fontSize=font+'px';
    const root=document.querySelector('#topics') as HTMLElement;
    const nodes=[...root.querySelectorAll('*')].flatMap(el=>{
      const r=el.getBoundingClientRect(),s=getComputedStyle(el);
      if(!r.width||!r.height||s.visibility!=='visible'||el.closest('[aria-hidden=true],.sr-only,[hidden]')||
          el.parentElement?.closest('p.truncate,p.line-clamp-2'))return [];
      const control=el.matches('a[href],button')&&!el.matches(':disabled,[aria-disabled=true]');
      const clipped=control&&(()=>{
        for(let p=el.parentElement;p&&root.contains(p);p=p.parentElement){
          const bounds=p.getBoundingClientRect();
          if(['hidden','clip','auto','scroll'].includes(getComputedStyle(p).overflowX)&&
             (r.left<bounds.left-1||r.right>bounds.right+1))return true;
        }return false;
      })();
      const preview=el.matches('p.truncate,p.line-clamp-2');
      return [{label:(el.getAttribute('aria-label')||el.textContent||el.id).trim().slice(0,80),tag:el.tagName,
        l:r.left,r:r.right,w:r.width,h:r.height,c:el.clientWidth,sc:el.scrollWidth,display:s.display,
        preview,control,clipped}];
    });
    const out=nodes.filter(n=>n.clipped||n.l<-.1||n.r>innerWidth+.1||
      (n.c>0&&n.sc>n.c+1&&!n.preview&&!['inline','contents'].includes(n.display)));
    const small=nodes.filter(n=>n.control&&(n.tag!=='A'||['flex','inline-flex','block','grid','inline-grid'].includes(n.display))&&
      (n.w<43.99||n.h<43.99));
    const cards=[...root.querySelectorAll('article.topic-card')].map(card=>{
      const title=card.querySelector('h3 a')!;
      const identity=card.querySelector('.topic-card-identity')!;
      const action=card.querySelector('.topic-card-actions')!;
      const ir=identity.getBoundingClientRect(),ar=action.getBoundingClientRect();
      const overlap=Math.max(0,Math.min(ir.right,ar.right)-Math.max(ir.left,ar.left))*Math.max(0,Math.min(ir.bottom,ar.bottom)-Math.max(ir.top,ar.top));
      const fields=[...card.querySelectorAll('.topic-card-stage,.topic-card-category,.topic-card-reading-time')].map(el=>{
        const r=el.getBoundingClientRect();
        return {text:el.textContent,client:el.clientWidth,scroll:el.scrollWidth,width:r.width,height:r.height};
      });
      const previewControls=card.querySelectorAll('p.truncate :is(a,button),p.line-clamp-2 :is(a,button)').length;
      return {href:title.getAttribute('href'),identity:ir.width,overlap,fields,previewControls};
    });
    return {font:getComputedStyle(document.documentElement).fontSize,root:root.scrollWidth,client:root.clientWidth,
      out,small,cards,controls:nodes.filter(n=>n.control).length};
  },font);
  console.log({width,font,cards:result.cards.length,controls:result.controls,firstIdentity:result.cards[0]?.identity});
  expect(result.font).toBe(font+'px');
  expect(result.root).toBe(result.client);
  expect(result.out).toEqual([]);
  expect(result.small).toEqual([]);
  expect(result.cards.length).toBeGreaterThan(0);
  for(const card of result.cards){
    const topic=topics.find(item=>'/learn/'+item.slug===card.href)!;
    expect(topic).toBeDefined();
    expect(card.identity).toBeGreaterThanOrEqual(44);
    expect(card.overlap).toBeLessThan(1);
    expect(card.fields).toHaveLength(3);
    expect(card.fields[0].text).toBe(formatBidiString(topic.stageTag));
    expect(card.fields[1].text).toBe(formatBidiString(topic.categoryName));
    expect(card.fields[2].text).toBe(formatReadingTime(topic.readingTimeMinutes));
    expect(card.fields.every(f=>f.width>=20&&f.height>0&&f.scroll<=f.client+1)).toBe(true);
    expect(card.previewControls).toBe(0);
  }
  return result.cards.map(c=>c.href);
}

for(const javaScriptEnabled of [true,false]){
  test(`catalog card metadata and actions reflow at enlarged text (scripts ${javaScriptEnabled})`,async({browser,baseURL})=>{
    const context=await browser.newContext({baseURL,javaScriptEnabled,viewport:{width:320,height:840}});
    try{
      const page=await context.newPage();
      await page.goto('/');
      await page.evaluate(()=>document.fonts.ready);
      const cards=page.locator('#topics article.topic-card');
      const expand=page.getByRole('button',{name:/^عرض باقي المواضيع/});
      if(javaScriptEnabled){
        await expand.press('Enter');
        await expect(cards).toHaveCount(topics.length);
      } else await expect(cards).toHaveCount(9);
      const checkAllSizes=async()=>{
        let hrefs:string[]|undefined;
        for(const width of [1280,320]){
          await page.setViewportSize({width,height:840});
          for(const font of [16,32]){
            const current=await fit(page,width,font);
            if(hrefs)expect(current).toEqual(hrefs);
            hrefs=current as string[];
          }
        }
        return hrefs!;
      };
      expect(await checkAllSizes()).toEqual(topics.slice(0,javaScriptEnabled?topics.length:9).map(t=>'/learn/'+t.slug));
      const first=cards.first();
      await expect(first.getByRole('link',{name:/افتح الموضوع 01 للطباعة/})).toHaveAttribute('href','/learn/project-idea-mvp#reader-print');
      if(!javaScriptEnabled)return;
      const bookmark=first.getByRole('button',{name:'حفظ في المفضلة',exact:true});
      await bookmark.press('Enter');
      await expect(first.getByRole('button',{name:'إزالة من المفضلة',exact:true})).toHaveAttribute('aria-pressed','true');
      await first.getByRole('button',{name:'إزالة من المفضلة',exact:true}).press('Enter');
      await expect(bookmark).toHaveAttribute('aria-pressed','false');
      const preview=first.getByRole('button',{name:'معاينة سريعة',exact:true});
      await preview.press('Enter');
      await expect(page.getByRole('dialog')).toBeVisible();
      await page.keyboard.press('Escape');
      await expect(page.getByRole('dialog')).toHaveCount(0);
      await expect(preview).toBeFocused();
      const header=page.locator('.site-header-sub');
      await header.getByRole('button',{name:'البحث',exact:true}).press('Enter');
      const search=header.getByRole('searchbox',{name:'ابحث في المواضيع'});
      for(const [query,slug,action] of [
        ['user-flow','user-flow-modeling','title'],
        ['docs/SRS.md','srs','outputs'],
        ['quantity_lab.py','python-backend-foundation','lab'],
        ['response_fields_lab.py','auth-permissions','example-source:response_fields_lab.py'],
      ] as const){
        await search.fill(query);
        const card=cards.filter({has:page.locator(`h3 a[href="/learn/${slug}"]`)});
        const link=card.locator(`[data-catalog-result="${slug}:${action}"]`);
        await expect(link).toBeVisible();
        await expect(link).not.toHaveAttribute('download');
        if(query==='quantity_lab.py')await expect(link).toHaveAccessibleName(/quantity_lab\.py/);
        if(query==='response_fields_lab.py')await expect(link).toHaveAttribute('href','/learn/auth-permissions#auth-response-fields-proof');
        await checkAllSizes();
        await expect(search).toHaveValue(query);
      }
    }finally{await context.close();}
  });
}
