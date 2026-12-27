import {test,expect,type Page} from '@playwright/test';
import {getLearningSession} from '../src/lib/learningSessions';

const route='/learn/stitch-to-frontend';
const session=getLearningSession('stitch-to-frontend')!;
async function fit(page:Page,state:string,width:number,font:number){
  await page.setViewportSize({width,height:840});
  await page.evaluate(font=>{document.documentElement.style.fontSize=font+'px'},font);
  await page.waitForTimeout(180);
  const r=await page.evaluate(()=>{
    const area=document.querySelector('.session-stitch-surface')!;
    area.querySelectorAll('details').forEach(el=>(el as HTMLDetailsElement).open=true);
    const nodes=[area,...area.querySelectorAll('*')].flatMap(el=>{
      const r=el.getBoundingClientRect(),s=getComputedStyle(el);
      if(!r.width||!r.height||s.visibility!=='visible'||el.closest('[aria-hidden=true],.sr-only,[hidden]')||el.parentElement?.closest('.overflow-x-auto,.overflow-auto,.table-container,pre,svg,.mermaid-viewport'))return [];
      const control=el.matches('a[href],button,summary,textarea,select,label:has(input[type=checkbox])')&&!el.matches(':disabled,[aria-disabled=true],label:has(input:disabled)');
      return {tag:el.tagName,label:(el.getAttribute('aria-label')||el.textContent||el.id).trim().slice(0,80),l:r.left,r:r.right,w:r.width,h:r.height,c:el.clientWidth,sc:el.scrollWidth,display:s.display,scroll:['auto','scroll'].includes(s.overflowX),control};
    });
    const out=nodes.filter(n=>n.l<-.1||n.r>innerWidth+.1||(n.c>0&&n.sc>n.c+1&&!n.scroll&&!['inline','contents'].includes(n.display)&&!['INPUT','TEXTAREA'].includes(n.tag)));
    const small=nodes.filter(n=>n.control&&(n.tag!=='A'||['flex','inline-flex','block','grid','inline-grid'].includes(n.display))&&(n.w<43.99||n.h<43.99));
    const missing=[...area.querySelectorAll('a[href^="#"]')].filter(a=>!document.getElementById(decodeURIComponent(a.getAttribute('href')!.slice(1)))).map(a=>a.getAttribute('href'));
    return {font:getComputedStyle(document.documentElement).fontSize,padding:getComputedStyle(area).paddingInlineStart,controls:nodes.filter(n=>n.control).length,out,small,missing,scroll:area.scrollWidth,client:area.clientWidth};
  });
  console.log({state,width,font,padding:r.padding,controls:r.controls});
  expect(r.font).toBe(font+'px');expect(r.controls).toBeGreaterThan(150);
  expect(r.scroll).toBeLessThanOrEqual(r.client+1);expect(r.out).toEqual([]);expect(r.small).toEqual([]);expect(r.missing).toEqual([]);
}
for(const javaScriptEnabled of [true,false]){
  test(`Stitch session preserves exact prompts, contents and reading order at larger text (scripts ${javaScriptEnabled})`,async({browser,baseURL})=>{
    const context=await browser.newContext({baseURL,javaScriptEnabled,serviceWorkers:'block',viewport:{width:320,height:840}});
    try{
      const page=await context.newPage();
      if(javaScriptEnabled)await page.addInitScript(()=>Object.defineProperty(navigator,'clipboard',{value:{writeText:()=>Promise.reject(new Error('Synthetic denied'))}}));
      await page.goto(route);await page.evaluate(()=>document.fonts.ready);
      const authored=page.locator('.topic-authored-html');
      if(javaScriptEnabled)await expect(authored).toHaveAttribute('data-code-copy-ready','');
      const original=await authored.locator('pre.code-content code').allTextContents();
      expect(original.length).toBeGreaterThanOrEqual(5);
      await expect(page.getByRole('heading',{name:session.title,level:1})).toBeVisible();
      for(const width of [320,1280])for(const font of [16,32])await fit(page,'session',width,font);
      const toc=page.getByRole('navigation',{name:'محتويات الجلسة'});
      const article=page.locator('article.content-area');
      expect((await toc.boundingBox())!.x).toBeLessThan((await article.boundingBox())!.x);
      await fit(page,'session',320,32);
      expect((await toc.boundingBox())!.y).toBeLessThan((await article.boundingBox())!.y);
      expect(await authored.locator('pre.code-content code').allTextContents()).toEqual(original);
      await expect(toc.getByRole('list').getByRole('link')).toHaveCount(session.tableOfContents.length);
      await page.getByRole('link',{name:'انتقل لفهرس برومبتات الجلسة'}).press('Enter');
      const promptIndex=page.getByRole('navigation',{name:'فهرس البرومبتات'});
      const rows=await promptIndex.locator('a[href^="#prompt-"]').all();expect(rows).toHaveLength(5);
      for(const row of rows){
        const hash=(await row.getAttribute('href'))!;
        await row.press('Enter');
        const block=page.locator(hash);
        await expect(block).toBeFocused();
        await expect(block.locator('pre')).toBeVisible();
        const back=block.locator('xpath=following-sibling::a[1]');
        await back.press('Enter');
        await expect(row).toBeFocused();
      }
      const checkboxes=page.locator('.checklist-item input[type=checkbox]');
      await expect(checkboxes).toHaveCount(10);
      if(javaScriptEnabled){
        await checkboxes.first().check();
        await checkboxes.nth(4).check();
        const block=page.locator('#prompt-repo-audit'),copy=block.locator('.copy-btn');
        const code=await block.locator('pre code').textContent();
        await copy.press('Enter');await expect(block.locator('.manual-code-select')).toBeVisible();
        await fit(page,'manual prompt copy',320,32);
        await block.locator('.manual-code-select').press('Enter');
        expect(await page.evaluate(()=>window.getSelection()?.toString())).toBe(code);
        await block.locator('.manual-code-close').press('Enter');
        await expect(copy).toBeFocused();
        await expect(checkboxes.first()).toBeChecked();
        await expect(checkboxes.nth(4)).toBeChecked();
        await expect(checkboxes.nth(1)).not.toBeChecked();
      }
      expect(await authored.locator('pre.code-content code').allTextContents()).toEqual(original);
    }finally{await context.close();}
  });
}
