import { expect,test,type Page } from '@playwright/test';
import { getAllDiagramLabItems } from '../src/data/diagram-lab';
import { resolveDiagramTopicLink } from '../src/lib/diagramLabTopicLinks';

const diagrams=getAllDiagramLabItems();
async function fit(page:Page,width:number,font:number){
  await page.setViewportSize({width,height:800});
  await page.evaluate(font=>{document.documentElement.style.fontSize=font+'px'},font);
  await page.waitForTimeout(200);
  const result=await page.evaluate(()=>{
    const area=document.querySelector('.diagram-guide-surface')!;
    area.querySelectorAll('details').forEach(el=>(el as HTMLDetailsElement).open=true);
    const nodes=[area,...area.querySelectorAll('*')].flatMap(el=>{
      const r=el.getBoundingClientRect(),s=getComputedStyle(el);
      if(!r.width||!r.height||s.visibility!=='visible'||el.closest('[aria-hidden=true],.sr-only,[hidden]')||el.parentElement?.closest('.overflow-x-auto,.overflow-auto,pre,svg'))return [];
      const control=el.matches('a[href],button,summary')&&!el.matches(':disabled,[aria-disabled=true]');
      return {tag:el.tagName,label:(el.getAttribute('aria-label')||el.textContent||el.id).trim().slice(0,80),l:r.left,r:r.right,w:r.width,h:r.height,c:el.clientWidth,sc:el.scrollWidth,display:s.display,scroll:['auto','scroll'].includes(s.overflowX),control};
    });
    const out=nodes.filter(n=>n.l<-.1||n.r>innerWidth+.1||
      (n.c>0&&n.sc>n.c+1&&!n.scroll&&!['inline','contents'].includes(n.display)));
    const small=nodes.filter(n=>n.control&&(n.tag!=='A'||['flex','inline-flex','block','grid','inline-grid'].includes(n.display))&&(n.w<43.99||n.h<43.99));
    const missing=[...area.querySelectorAll('a[href^="#"]')].filter(a=>!document.getElementById(decodeURIComponent(a.getAttribute('href')!.slice(1)))).map(a=>a.getAttribute('href'));
    return {font:getComputedStyle(document.documentElement).fontSize,padding:getComputedStyle(area).paddingInlineStart,controls:nodes.filter(n=>n.control).length,out,small,missing,scroll:area.scrollWidth,client:area.clientWidth};
  });
  console.log({width,font,padding:result.padding,controls:result.controls});
  expect(result.font).toBe(font+'px');
  expect(result.controls).toBeGreaterThan(100);
  expect(result.scroll).toBeLessThanOrEqual(result.client+1);
  expect(result.out).toEqual([]);
  expect(result.small).toEqual([]);
  expect(result.missing).toEqual([]);
}

for(const javaScriptEnabled of [true,false]){
  test(`diagram selection guide keeps exact questions, examples, and destinations at enlarged text (scripts ${javaScriptEnabled})`,async({browser,baseURL})=>{
    const context=await browser.newContext({baseURL,javaScriptEnabled,viewport:{width:320,height:800},serviceWorkers:'block'});
    try{
      const page=await context.newPage();
      await page.goto('/diagrams');await page.evaluate(()=>document.fonts.ready);
      for(const width of [320,1280])for(const font of [16,32])await fit(page,width,font);
      await fit(page,320,32);
      const shortcuts=page.getByRole('navigation',{name:'اختصارات دليل اختيار المخططات'});
      await expect(shortcuts.getByRole('link')).toHaveCount(8);
      for(const item of diagrams){
        const link=shortcuts.locator('#diagram-guide-question-'+item.id);
        const heading=page.locator('#diagram-guide-'+item.id);
        await expect(link).toContainText(item.coreQuestion);
        await link.press('Enter');
        await expect(page).toHaveURL('/diagrams#diagram-guide-'+item.id);
        await expect(heading).toBeFocused();
        await expect(heading).toContainText(item.title);
        const card=heading.locator('xpath=ancestor::article[1]');
        for(const dep of item.inputDependencies)await expect(card).toContainText(dep);
        await expect(card.getByRole('link',{name:'المختبر التفاعلي: '+item.title,exact:true})).toHaveAttribute('href','/learn/diagram-lab#diagram-'+item.id);
        const info=resolveDiagramTopicLink(item);
        if(info.isAvailable)await expect(card.getByRole('link',{name:'موضوع الاستخدام: '+item.title,exact:true})).toHaveAttribute('href',info.url);
        const editor=card.getByRole('link',{name:item.editor.name+' — محرر '+item.title,exact:true});
        await expect(editor).toHaveAttribute('href',item.editor.url);
        await expect(editor).toHaveAttribute('aria-describedby','diagram-guide-editor-scope');
        await card.getByRole('link',{name:/ارجع لنفس السؤال في الاختصارات/}).press('Enter');
        await expect(link).toBeFocused();
        await expect(page).toHaveURL('/diagrams#diagram-guide-question-'+item.id);
      }
      const exampleIndex=page.locator('#diagram-guide-example-index');
      const index=exampleIndex.locator('..');
      const entries=index.locator('a[href^="#diagram-guide-"][id^="diagram-index-entry-"]');
      await expect(entries).toHaveCount(11);
      for(const entry of await entries.all()){
        const href=(await entry.getAttribute('href'))!;
        const id=(await entry.getAttribute('id'))!;
        await entry.press('Enter');
        await expect(page).toHaveURL('/diagrams'+href);
        await expect(page.locator(href)).toBeFocused();
        const section=page.locator(href).locator('xpath=ancestor::section[1]');
        const back=section.locator('a[href="#'+id+'"]');
        await expect(back).toHaveAttribute('aria-describedby',id);
        await back.press('Enter');
        await expect(entry).toBeFocused();
      }
      await expect(page.locator('bdi code').filter({hasText:'loan_requests.status'}).first()).toHaveText('loan_requests.status');
      await fit(page,320,32);
    }finally{await context.close();}
  });
}
