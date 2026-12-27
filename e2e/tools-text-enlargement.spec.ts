import { readFile } from 'node:fs/promises';
import { expect, test, type Page } from '@playwright/test';
import { AGENTS } from '../src/data/agents';
import { COURSE_TOOL_GUIDE, STAGE_DECISION_TABLE } from '../src/data/course-tool-guide';

// Controlled root text size, not browser zoom or a complete WCAG audit.
// Scrollable code and the comparison table remain intentional scroll surfaces.
async function inspect(page:Page,font:number){
  return page.evaluate(font=>{
    document.documentElement.style.fontSize=font+'px';
    const root=document.querySelector('main > [class*="tools_page__"]') as HTMLElement;
    root.querySelectorAll('details').forEach(el=>(el as HTMLDetailsElement).open=true);
    const table=root.querySelector('[aria-label="جدول الأدوات القابل للتمرير"]') as HTMLElement;
    const nodes=[...root.querySelectorAll('*')].flatMap(el=>{
      const r=el.getBoundingClientRect(),s=getComputedStyle(el);
      if(!r.width||!r.height||s.visibility!=='visible'||el.closest('[hidden],[aria-hidden=true],.sr-only')||el.parentElement?.closest('pre,.overflow-auto,.overflow-x-auto'))return [];
      const control=el.matches('a[href],button,summary,input,select,textarea')&&!el.matches(':disabled,[aria-disabled=true]');
      return [{label:(el.getAttribute('aria-label')||el.textContent||el.id).trim().slice(0,90),tag:el.tagName,display:s.display,l:r.left,r:r.right,w:r.width,h:r.height,c:el.clientWidth,sc:el.scrollWidth,horizontalScroll:['auto','scroll'].includes(s.overflowX),control}];
    });
    const out=nodes.filter(n=>n.l<-.1||n.r>innerWidth+.1||(n.c>0&&n.sc>n.c+1&&!n.horizontalScroll&&!['inline','contents'].includes(n.display)&&!['INPUT','TEXTAREA'].includes(n.tag)));
    const controls=nodes.filter(n=>n.control);
    const small=controls.filter(n=>(n.tag!=='A'||['flex','inline-flex','block','grid','inline-grid'].includes(n.display))&&(n.w<43.99||n.h<43.99));
    return {font:getComputedStyle(document.documentElement).fontSize,doc:document.documentElement.scrollWidth,root:root.scrollWidth,width:root.clientWidth,controls:controls.length,out,small,tableWidth:table.clientWidth,tableScroll:table.scrollWidth,pin:table.querySelector('th')!.getBoundingClientRect().width};
  },font);
}

async function fit(page:Page,width:number,font:number){
  const result=await inspect(page,font);
  console.log({width,font,controls:result.controls,root:result.root,tableWidth:result.tableWidth,pin:result.pin});
  expect(result.font).toBe(font+'px');
  expect(result.doc).toBe(width);
  expect(result.root).toBe(result.width);
  expect(result.controls).toBeGreaterThan(30);
  expect(result.out).toEqual([]);
  expect(result.small).toEqual([]);
  if(width===320){
    expect(result.tableScroll).toBeGreaterThan(result.tableWidth);
    expect(result.tableWidth-result.pin).toBeGreaterThanOrEqual(100);
  }
}

for(const javaScriptEnabled of [true,false]){
  test('tools and agent guides plus sticky decision table reflow at enlarged text (scripts '+javaScriptEnabled+')',async({browser,baseURL})=>{
    const context=await browser.newContext({baseURL,javaScriptEnabled,viewport:{width:320,height:800}});
    try{
      const page=await context.newPage();await page.goto('/tools');await page.evaluate(()=>document.fonts.ready);
      const guide=page.getByRole('region',{name:'دليل أدوات المسار'});
      const agents=page.getByRole('region',{name:'دليل وكلاء البرمجة التكميلي'});
      const search=page.getByRole('searchbox',{name:'ابحث في الأدوات ودليل الوكلاء'});
      if(javaScriptEnabled)await expect(search).toBeVisible();
      else await expect(search).toHaveCount(0);
      for(const width of [1280,320]){
        await page.setViewportSize({width,height:800});
        for(const font of [16,32]){
          await fit(page,width,font);
          await expect(guide.locator('article')).toHaveCount(COURSE_TOOL_GUIDE.length);
          await expect(agents.locator('article')).toHaveCount(AGENTS.length);
        }
      }
      const table=guide.getByRole('region',{name:'جدول الأدوات القابل للتمرير'});
      await expect(table.getByRole('row')).toHaveCount(STAGE_DECISION_TABLE.length+1);
      await expect(table.locator('th[scope=row]')).toHaveText(STAGE_DECISION_TABLE.map(r=>r.stage));
      const before=await table.evaluate(el=>({scroll:el.scrollLeft,right:el.querySelector('th')!.getBoundingClientRect().right}));
      await table.focus();
      await page.keyboard.press('ArrowLeft');
      await expect.poll(()=>table.evaluate(el=>el.scrollLeft)).not.toBe(before.scroll);
      const after=await table.evaluate(el=>{
        const bounds=el.getBoundingClientRect(),pin=el.querySelector('th')!.getBoundingClientRect();
        const other=[...el.querySelectorAll('thead th:not(:first-child)')].map(e=>e.getBoundingClientRect());
        return {right:pin.right,visible:Math.max(...other.map(r=>Math.max(0,Math.min(pin.left,r.right)-Math.max(bounds.left,r.left)))),available:pin.left-bounds.left};
      });
      expect(Math.abs(after.right-before.right)).toBeLessThan(2);
      expect(after.available).toBeGreaterThanOrEqual(100);
      expect(after.visible).toBeGreaterThan(20);
      if(javaScriptEnabled){
        const stageButton=table.getByRole('button',{name:'النمذجة والمخططات',exact:true});
        await stageButton.press('Enter');
        await expect(stageButton).toHaveAttribute('aria-pressed','true');
        await expect(guide.locator('article')).toHaveCount(3);
        await fit(page,320,32);
        await guide.getByRole('button',{name:/^كل المراحل/}).press('Enter');
        await expect(guide.locator('article')).toHaveCount(COURSE_TOOL_GUIDE.length);
        const design=guide.getByRole('button',{name:/^التصميم \(/});
        await design.press('Enter');
        const cli=agents.getByRole('group',{name:'تصفية حسب نوع الوكيل'}).getByRole('button',{name:/^وكيل طرفية CLI/});
        await cli.press('Enter');
        await search.fill('github-docs-collaboration');
        const reveal=guide.getByRole('button',{name:'اعرض النتائج في كل المراحل'});
        await expect(reveal).toBeVisible();
        await fit(page,320,32);
        await reveal.press('Enter');
        await expect(guide.getByRole('heading',{name:'نتائج أدوات المسار',exact:true})).toBeFocused();
        await expect(search).toHaveValue('github-docs-collaboration');
        await expect(cli).toHaveAttribute('aria-pressed','true');
        await expect(guide.getByRole('heading',{name:'GitHub',exact:true})).toBeVisible();
        await fit(page,320,32);
        await search.fill('');
      }
      const example=guide.getByRole('region',{name:'إذا القاعدة واضحة، جرّبها قبل اختيار وكيل',exact:true});
      await expect(example.getByRole('term')).toHaveText(['B-11:','B-12:','B-13:']);
      await expect(example.getByRole('definition')).toHaveText(['بانتظار المراجعة','مقبول','الحالة غير معروفة']);
      const sample=page.getByLabel('محتوى ملف التدريب الاصطناعي');
      const link=page.getByRole('link',{name:/نزّل ملف التدريب: sample-scope.md/});
      await context.setOffline(true);
      const [file]=await Promise.all([page.waitForEvent('download'),link.press('Enter')]);
      expect(file.suggestedFilename()).toBe('sample-scope.md');
      expect(await readFile(await file.path(),'utf8')).toBe(await sample.textContent());
      await fit(page,320,32);
    }finally{await context.close();}
  });
}
