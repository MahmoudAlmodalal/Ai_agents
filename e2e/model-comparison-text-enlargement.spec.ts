import { readFile } from 'node:fs/promises';
import { expect, test, type Page } from '@playwright/test';
import { MODELS } from '../src/data/models';

// Controlled root font size, not a browser zoom or complete WCAG audit.
// The table stays intentionally scrollable; verify its sticky label doesn't
// cover all of the remaining table viewport.
async function inspect(page: Page, font: number) {
  return page.evaluate(font => {
    document.documentElement.style.fontSize = font + 'px';
    const root = document.querySelector('main > [class*="models_page__"]') as HTMLElement;
    root.querySelectorAll('details').forEach(el => (el as HTMLDetailsElement).open = true);
    const tableRegion = root.querySelector('[aria-label="جدول الموديلات قابل للتمرير"]') as HTMLElement;
    const header = tableRegion.querySelector('th')!;
    const entries = [...root.querySelectorAll('*')].flatMap(el => {
      const rect = el.getBoundingClientRect(), style = getComputedStyle(el);
      if (!rect.width || !rect.height || style.visibility !== 'visible' || el.closest('[hidden],[aria-hidden=true],.sr-only') || el.parentElement?.closest('pre,.overflow-auto,.overflow-x-auto')) return [];
      const label = (el.getAttribute('aria-label') || el.textContent || el.id).trim().slice(0,80);
      const control = el.matches('a[href],button,summary,input,textarea,select') && !el.matches(':disabled,[aria-disabled=true]');
      return [{label,tag:el.tagName,display:style.display,left:rect.left,right:rect.right,width:rect.width,height:rect.height,client:el.clientWidth,scroll:el.scrollWidth,horizontalScroll:['auto','scroll'].includes(style.overflowX),control}];
    });
    const overflow=entries.filter(el=>el.left<-.1||el.right>innerWidth+.1 ||
      (el.client>0&&el.scroll>el.client+1&&!el.horizontalScroll&&!['inline','contents'].includes(el.display)&&!['INPUT','TEXTAREA'].includes(el.tag)));
    const controls=entries.filter(el=>el.control);
    const small=controls.filter(el=>(el.tag!=='A'||['flex','inline-flex','block','grid','inline-grid'].includes(el.display))&&(el.width<43.99||el.height<43.99));
    return {font:getComputedStyle(document.documentElement).fontSize,doc:document.documentElement.scrollWidth,root:root.scrollWidth,width:root.clientWidth,controls:controls.length,overflow,small,tableClient:tableRegion.clientWidth,tableScroll:tableRegion.scrollWidth,pinned:header.getBoundingClientRect().width};
  },font);
}

for(const javaScriptEnabled of [true,false]){
  test('model comparison worksheet and sticky column fit enlarged text (scripts '+javaScriptEnabled+')',async({browser,baseURL})=>{
    const context=await browser.newContext({baseURL,javaScriptEnabled,viewport:{width:320,height:800}});
    try{
      const page=await context.newPage();
      await page.goto('/models');
      await page.evaluate(()=>document.fonts.ready);
      const table=page.getByRole('region',{name:'جدول الموديلات قابل للتمرير'});
      const cards=page.getByRole('region',{name:'بطاقات الموديلات',exact:true});
      for(const width of [1280,320]){
        await page.setViewportSize({width,height:800});
        for(const font of [16,32]){
          const result=await inspect(page,font);
          console.log({javaScriptEnabled,width,font,controls:result.controls,root:result.root,tableClient:result.tableClient,pinned:result.pinned,tableScroll:result.tableScroll});
          expect(result.font).toBe(font+'px');
          expect(result.doc).toBe(width);
          expect(result.root).toBe(result.width);
          expect(result.controls).toBeGreaterThan(50);
          expect(result.overflow).toEqual([]);
          expect(result.small).toEqual([]);
          if(width===320){
            expect(result.tableScroll).toBeGreaterThan(result.tableClient);
            expect(result.tableClient-result.pinned).toBeGreaterThanOrEqual(100);
          }
        }
      }
      const jump=page.getByRole('link',{name:'انتقل لجدول الموديلات ↓',exact:true});
      await jump.press('Enter');
      await expect(page.locator('#model-comparison-title')).toBeFocused();
      const skip=page.getByRole('link',{name:'تخطّ الجدول واقرأ البطاقات عموديًا',exact:true});
      await page.keyboard.press('Tab');
      await expect(skip).toBeFocused();
      await page.keyboard.press('Tab');
      await expect(table).toBeFocused();
      const start=await table.evaluate(el=>({scroll:el.scrollLeft,right:el.querySelector('th')!.getBoundingClientRect().right}));
      await page.keyboard.press('ArrowLeft');
      await expect.poll(()=>table.evaluate(el=>el.scrollLeft)).not.toBe(start.scroll);
      const after=await table.evaluate(el=>{
        const bounds=el.getBoundingClientRect(),pin=el.querySelector('th')!.getBoundingClientRect();
        const otherHeaders=[...el.querySelectorAll('thead th:not(:first-child)')].map(e=>e.getBoundingClientRect());
        const visible=Math.max(...otherHeaders.map(r=>Math.max(0,Math.min(pin.left,r.right)-Math.max(bounds.left,r.left))));
        return {right:pin.right,visible,available:pin.left-bounds.left};
      });
      expect(Math.abs(after.right-start.right)).toBeLessThan(1);
      expect(after.available).toBeGreaterThanOrEqual(100);
      expect(after.visible).toBeGreaterThan(20);
      const provider=table.getByRole('link',{name:MODELS[0].modelAr+' (مرجع المزوّد، يفتح في تبويب جديد)',exact:true});
      await expect(provider).toHaveAttribute('href',MODELS[0].officialUrl);
      const row=table.getByRole('link',{name:'افتح بطاقة '+MODELS[0].modelAr,exact:true});
      await row.press('Enter');
      const card=cards.getByRole('article',{name:MODELS[0].modelAr,exact:true});
      await expect(card.getByRole('heading')).toBeFocused();
      await expect(cards.getByRole('article')).toHaveCount(MODELS.length);
      await expect(card.locator('dd')).toHaveText(await table.getByRole('row').nth(1).getByRole('cell').allTextContents());
      await card.getByRole('link',{name:'ارجع لصف '+MODELS[0].modelAr+' بالجدول',exact:true}).press('Enter');
      await expect(row).toBeFocused();

      await page.getByRole('link',{name:'ارجع لقالب تجربة موديلين على مهمّتك'}).press('Enter');
      const summary=page.locator('#model-trial-template');
      await expect(summary).toBeFocused();
      const blank=page.getByLabel('نص قالب مقارنة الموديلات');
      const download=page.getByRole('link',{name:/تنزيل قالب المقارنة/});
      await expect(download).toBeVisible();
      const result=await inspect(page,32);
      expect(result.overflow).toEqual([]);
      expect(result.small).toEqual([]);
      await context.setOffline(true);
      const [file]=await Promise.all([page.waitForEvent('download'),download.press('Enter')]);
      expect(file.suggestedFilename()).toBe('model-comparison.md');
      expect(await readFile(await file.path(),'utf8')).toBe(await blank.textContent());
      await expect(download).toBeFocused();
    }finally{await context.close();}
  });
}
