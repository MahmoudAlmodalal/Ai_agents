import { expect,test,type Page } from '@playwright/test';
import { getAllDiagramLabItems } from '../src/data/diagram-lab';
import { readFile } from 'node:fs/promises';

const diagrams=getAllDiagramLabItems();
const route='/learn/diagram-lab';
const families={Mermaid:'mmd',PlantUML:'puml',DBML:'dbml'} as const;

async function fit(page:Page,state:string,width:number,font:number){
  await page.setViewportSize({width,height:800});
  await page.evaluate(font=>{document.documentElement.style.fontSize=font+'px'},font);
  // Settle actual rem layout before measuring; no animation-frame callback in scriptless context.
  await page.waitForTimeout(200);
  const result=await page.evaluate(()=>{
    const area=document.querySelector('.diagram-lab-surface')!;
    area.querySelectorAll('details:not([hidden])').forEach(el=>(el as HTMLDetailsElement).open=true);
    const nodes=[area,...area.querySelectorAll('*')].flatMap(el=>{
      const r=el.getBoundingClientRect(),s=getComputedStyle(el);
      if(!r.width||!r.height||s.visibility!=='visible'||el.closest('[aria-hidden=true],.sr-only,[hidden]')||
        el.parentElement?.closest('.overflow-x-auto,.overflow-auto,.table-container,pre,svg,.mermaid-viewport,[data-diagram-scroll],[data-overflow-x]'))return [];
      const control=el.matches('a[href],button,input,summary,select,textarea,[role=tab]')&&!el.matches(':disabled,[aria-disabled=true]');
      return {tag:el.tagName,label:(el.getAttribute('aria-label')||el.textContent||el.id).trim().slice(0,80),l:r.left,r:r.right,w:r.width,h:r.height,c:el.clientWidth,sc:el.scrollWidth,display:s.display,scroll:['auto','scroll'].includes(s.overflowX),control};
    });
    const out=nodes.filter(n=>n.l<-.1||n.r>innerWidth+.1||
      (n.c>0&&n.sc>n.c+1&&!n.scroll&&!['inline','contents'].includes(n.display)&&!['INPUT','TEXTAREA'].includes(n.tag)));
    const small=nodes.filter(n=>n.control&&(n.tag!=='A'||['flex','inline-flex','block','grid','inline-grid'].includes(n.display))&&(n.w<43.99||n.h<43.99));
    return {font:getComputedStyle(document.documentElement).fontSize,padding:getComputedStyle(area).paddingInlineStart,
      c:area.clientWidth,sc:area.scrollWidth,controls:nodes.filter(n=>n.control).length,out,small};
  });
  console.log({state,width,font,padding:result.padding,controls:result.controls});
  expect(result.font).toBe(font+'px');
  expect(result.controls).toBeGreaterThan(5);
  expect(result.sc).toBeLessThanOrEqual(result.c+1);
  expect(result.out).toEqual([]);
  expect(result.small).toEqual([]);
}
async function fourSizes(page:Page,state:string){
  for(const width of [320,1280])for(const font of [16,32])await fit(page,state,width,font);
}
test('scriptless diagram lab fits enlarged text and keeps all native source files',async({browser,baseURL})=>{
  const context=await browser.newContext({baseURL,javaScriptEnabled:false,serviceWorkers:'block',viewport:{width:320,height:800}});
  try{
    const page=await context.newPage();
    await page.goto(route);await page.evaluate(()=>document.fonts.ready);
    await expect(page.locator('article[id^=diagram-]')).toHaveCount(8);
    await fourSizes(page,'scriptless');
    await fit(page,'scriptless',320,32);
    for(const diagram of diagrams){
      const card=page.locator('article#diagram-'+diagram.id);
      const native=card.locator('a[download="'+diagram.id+'.'+families[diagram.family]+'"]');
      await expect(native).toHaveCount(1);
      const [file]=await Promise.all([page.waitForEvent('download'),native.press('Enter')]);
      expect(file.suggestedFilename()).toBe(diagram.id+'.'+families[diagram.family]);
      expect(await readFile(await file.path(),'utf8')).toBe(diagram.sourceCode);
    }
  }finally{await context.close()}
});

test('diagram cards and matrix keep active filters and actual source bytes at enlarged text',async({page,context})=>{
  await page.setViewportSize({width:320,height:800});
  await page.goto(route);await page.evaluate(()=>document.fonts.ready);
  const tabs=page.getByRole('tablist',{name:'أقسام مختبر المخططات'});
  const cards=tabs.getByRole('tab').nth(0),matrix=tabs.getByRole('tab').nth(1);
  await expect(cards).toBeEnabled();
  await fourSizes(page,'cards');
  await fit(page,'cards',320,32);
  const first=page.locator('article#diagram-user-flow');
  await first.getByRole('tab',{name:/كود المصدر/}).press('Enter');
  const source=first.getByRole('tabpanel',{name:/كود المصدر/}).locator('pre code');
  await expect(source).toContainText('flowchart TD');
  const expected=diagrams.find(d=>d.id==='user-flow')!.sourceCode;
  expect(await source.textContent()).toBe(expected);
  await fourSizes(page,'source');
  await fit(page,'source',320,32);
  const sourceLink=first.getByRole('link',{name:'تنزيل مصدر User Flow بصيغة Mermaid',exact:true});
  await context.setOffline(true);
  const [file]=await Promise.all([page.waitForEvent('download'),sourceLink.press('Enter')]);
  expect(await readFile(await file.path(),'utf8')).toBe(expected);
  await context.setOffline(false);

  const filters=page.getByRole('group',{name:'تصفية المخططات حسب الصيغة'});
  const dbml=filters.getByRole('button',{name:'DBML (1)',exact:true});
  await dbml.press('Enter');
  await expect(page.locator('article[id^=diagram-]')).toHaveCount(1);
  await fit(page,'filtered cards',320,32);
  await matrix.press('Enter');
  await fourSizes(page,'matrix');
  await fit(page,'matrix',320,32);
  const table=page.getByRole('region',{name:'تمرير جدول مقارنة المخططات'});
  expect(await table.evaluate(e=>e.scrollWidth-e.clientWidth)).toBeGreaterThan(200);
  await table.focus();await page.keyboard.press('ArrowLeft');
  await expect.poll(()=>table.evaluate(e=>Math.abs(e.scrollLeft))).toBeGreaterThan(0);
  await expect(table).toBeFocused();
  const matrixFilter=page.getByRole('group',{name:'تصفية جدول المقارنة حسب الصيغة'});
  await matrixFilter.getByRole('button',{name:/PlantUML/}).press('Enter');
  await expect(table.getByRole('row')).toHaveCount(2);
  await fit(page,'filtered matrix',320,32);
  await cards.press('Enter');
  await expect(dbml).toHaveAttribute('aria-pressed','true');
  await expect(page.locator('article#diagram-erd')).toBeVisible();
  await matrix.press('Enter');
  await expect(matrixFilter.getByRole('button',{name:/PlantUML/})).toHaveAttribute('aria-pressed','true');
});

test('diagram comparison retains both exact sources, keyboard swap and same-selection recovery',async({page})=>{
  await page.setViewportSize({width:320,height:800});
  await page.goto(route+'#compare-state-erd');
  const tabs=page.getByRole('tablist',{name:'أقسام مختبر المخططات'});
  const compare=tabs.getByRole('tab').nth(2);
  await expect(compare).toBeEnabled();
  if(await compare.getAttribute('aria-selected')!=='true') await compare.press('Enter');
  const a=page.locator('#select-diagram-a'),b=page.locator('#select-diagram-b');
  await a.selectOption('state');await b.selectOption('erd');
  await fourSizes(page,'state/erd');
  await fit(page,'state/erd',320,32);
  const state=diagrams.find(d=>d.id==='state')!,erd=diagrams.find(d=>d.id==='erd')!;
  const currentSources=()=>page.locator('pre[aria-label^="مصدر المخطط"] code').allTextContents();
  expect(await currentSources()).toEqual([state.sourceCode,erd.sourceCode]);
  await b.selectOption('state');
  const swap=page.getByRole('button',{name:'بدّل ترتيب المخططين',exact:true});
  await expect(swap).toBeDisabled();
  await fourSizes(page,'same selection');
  await fit(page,'same selection',320,32);
  const recovery=page.getByRole('button',{name:'انتقل لاختيار مخطط ثانٍ مختلف',exact:true});
  await expect(recovery).toHaveAttribute('aria-controls','select-diagram-b');
  await recovery.press('Enter');
  await expect(b).toBeFocused();
  await b.selectOption('erd');await expect(swap).toBeEnabled();
  await swap.press('Enter');
  await expect(a).toHaveValue('erd');await expect(b).toHaveValue('state');
  await expect(swap).toBeFocused();
  expect(await currentSources()).toEqual([erd.sourceCode,state.sourceCode]);
  await fit(page,'swapped',320,32);
  const first=page.getByRole('link',{name:/تنزيل مصدر المخطط الأول: ERD/});
  const [file]=await Promise.all([page.waitForEvent('download'),first.press('Enter')]);
  expect(await readFile(await file.path(),'utf8')).toBe(erd.sourceCode);
});
