import { readFile } from 'node:fs/promises';
import { expect, test, type Page } from '@playwright/test';
import { PROMPT_LIBRARY } from '../src/lib/promptLibrary';
import { PROMPT_CUSTOMIZATIONS_STORAGE_KEY } from '../src/lib/promptCustomization';

// Controlled root-font enlargement, not browser zoom or an exhaustive WCAG audit.
// Check the editor's actual clipping rectangle as well as the viewport.
async function inspect(page: Page, font: number) {
  return page.evaluate(font => {
    document.documentElement.style.fontSize = font + 'px';
    const root = document.querySelector('main > [class*="prompt-detail_page__"]') as HTMLElement;
    const panel = document.getElementById('prompt-text-tools')!;
    root.querySelectorAll('details').forEach(el => (el as HTMLDetailsElement).open = true);
    const pr = panel.getBoundingClientRect();
    const entries = [...root.querySelectorAll('*')].flatMap(el => {
      const r = el.getBoundingClientRect(), s = getComputedStyle(el);
      if (!r.width || !r.height || s.visibility !== 'visible' || el.closest('[hidden],[aria-hidden=true],.sr-only')) return [];
      if (el.parentElement?.closest('pre,.overflow-auto,.overflow-x-auto')) return [];
      const control = el.matches('a[href],button,input,summary,select,textarea');
      const active = control && !el.matches(':disabled,[aria-disabled=true]');
      const label = (el.getAttribute('aria-label') || el.textContent || el.id).trim().slice(0,80);
      return [{label, tag:el.tagName, display:s.display, l:r.left,r:r.right,w:r.width,h:r.height,
        client:el.clientWidth,scroll:el.scrollWidth,horizontalScroll:['auto','scroll'].includes(s.overflowX),control,active,within:panel.contains(el)}];
    });
    const outside = entries.filter(el => el.l < -.1 || el.r > innerWidth+.1 ||
      (el.within && (el.l < pr.left-.1 || el.r > pr.right+.1)) ||
      (el.client>0 && el.scroll>el.client+1 && !el.horizontalScroll && !['inline','contents'].includes(el.display) && !['INPUT','TEXTAREA'].includes(el.tag)));
    const small=entries.filter(el=>el.active && (el.tag!=='A'||['flex','inline-flex','block','grid','inline-grid'].includes(el.display)) && (el.w<43.99||el.h<43.99));
    return {font:getComputedStyle(document.documentElement).fontSize,doc:document.documentElement.scrollWidth,root:root.scrollWidth,width:root.clientWidth,panel:panel.scrollWidth,panelWidth:panel.clientWidth,controls:entries.filter(el=>el.control).length,outside,small};
  },font);
}
async function assertFit(page:Page,width:number,font:number){
  const result=await inspect(page,font);
  expect(result.font).toBe(font+'px');
  expect(result.doc).toBe(width);
  expect(result.root).toBe(result.width);
  expect(result.panel).toBe(result.panelWidth);
  expect(result.controls).toBeGreaterThan(15);
  expect(result.outside).toEqual([]);
  expect(result.small).toEqual([]);
}

const slugs=PROMPT_LIBRARY.map(p=>p.slug);
const groups=Array.from({length:Math.ceil(slugs.length/7)},(_,i)=>slugs.slice(i*7,i*7+7));
for(const javaScriptEnabled of [true,false]){
  for(const [batch,routes] of groups.entries()){
    test('all prompt detail routes fit 320px enlarged text, batch '+(batch+1)+' (scripts '+javaScriptEnabled+')',async({browser,baseURL})=>{
      const context=await browser.newContext({baseURL,javaScriptEnabled,viewport:{width:320,height:800}});
      try{
        const page=await context.newPage();
        for(const slug of routes){
          const response=await page.goto('/prompts/'+slug);
          expect(response?.status()).toBe(200);
          await page.evaluate(()=>document.fonts.ready);
          const panel=page.getByRole('region',{name:'نص البرومبت وأدواته'});
          const variables=panel.getByRole('button',{name:/^تخصيص بالمتغيرات/});
          if(javaScriptEnabled)await expect(variables).toBeEnabled();
          else await expect(variables).toBeDisabled();
          await assertFit(page,320,32);
          if(javaScriptEnabled){
            await variables.press('Enter');
            await expect(variables).toHaveAttribute('aria-pressed','true');
            await assertFit(page,320,32);
            const custom=panel.getByRole('button',{name:'تخصيصي',exact:true});
            await custom.press('Enter');
            await expect(custom).toHaveAttribute('aria-pressed','true');
            await assertFit(page,320,32);
          }
          console.log(slug,javaScriptEnabled,'fit');
        }
      }finally{await context.close();}
    });
  }
}

test('enlarged editor keeps original and private files, variable reset and manual confirmation keyboard reachable',async({page,context})=>{
  const slug='prompt-01-grill-me-product-discovery';
  const original=PROMPT_LIBRARY.find(p=>p.slug===slug)!.body;
  await context.grantPermissions(['clipboard-read','clipboard-write']);
  await page.goto('/prompts/'+slug);
  const panel=page.getByRole('region',{name:'نص البرومبت وأدواته'});
  const variables=panel.getByRole('button',{name:/^تخصيص بالمتغيرات/});
  const custom=panel.getByRole('button',{name:'تخصيصي',exact:true});
  await expect(variables).toBeEnabled();
  for(const width of [1280,320]){
    await page.setViewportSize({width,height:800});
    for(const font of [16,32]){
      await panel.getByRole('button',{name:'الأصل',exact:true}).press('Enter');
      await assertFit(page,width,font);
      await variables.press('Enter');
      await assertFit(page,width,font);
      await custom.press('Enter');
      await assertFit(page,width,font);
    }
  }
  await variables.press('Enter');
  await panel.getByLabel('اسم المشروع',{exact:true}).fill('Synthetic enlarged prompt project');
  const focus=panel.getByLabel('نقطة التركيز في المقابلة',{exact:true});
  await focus.fill('ملاحظة اصطناعية للاختبار فقط');
  await assertFit(page,320,32);
  const preview=panel.getByRole('region',{name:'معاينة النص المولّد بالمتغيرات',exact:true});
  await expect(preview).toHaveAttribute('tabindex','0');
  await panel.getByRole('button',{name:'نسخ البرومبت المخصص',exact:true}).focus();
  await page.keyboard.press('Tab');
  await expect(preview).toBeFocused();
  expect(await preview.evaluate(el=>el.scrollHeight>el.clientHeight)).toBe(true);
  await preview.evaluate(el=>el.scrollTop=0);
  await preview.press('PageDown');
  await expect.poll(()=>preview.evaluate(el=>el.scrollTop)).toBeGreaterThan(0);
  const generated=await preview.textContent();
  expect(generated).toContain('Synthetic enlarged prompt project');
  await panel.getByRole('button',{name:'نسخ البرومبت المخصص',exact:true}).press('Enter');
  await expect.poll(()=>page.evaluate(()=>navigator.clipboard.readText())).toBe(generated);
  const [privateFile]=await Promise.all([page.waitForEvent('download'),panel.getByRole('button',{name:'نزّل النص المعدّل (خاص)'}).press('Enter')]);
  expect(privateFile.suggestedFilename()).toBe(slug+'-private.txt');
  expect(await readFile(await privateFile.path(),'utf8')).toBe(generated);
  const [originalFile]=await Promise.all([page.waitForEvent('download'),panel.getByRole('link',{name:'نزّل الأصل بدل النص المعدّل'}).press('Enter')]);
  expect(originalFile.suggestedFilename()).toBe(slug+'.txt');
  expect(await readFile(await originalFile.path(),'utf8')).toBe(original);
  const key=PROMPT_CUSTOMIZATIONS_STORAGE_KEY;
  expect(await page.evaluate(k=>localStorage.getItem(k),key)).toBeNull();
  const resetVariables=panel.getByRole('button',{name:'إعادة ضبط مدخلات هذا البرومبت'});
  await resetVariables.press('Enter');
  const cancelVariables=panel.getByRole('button',{name:'خلّي الخانات زي ما هي'});
  await expect(cancelVariables).toBeFocused();
  await assertFit(page,320,32);
  await cancelVariables.press('Escape');
  await expect(resetVariables).toBeFocused();
  await expect(focus).toHaveValue('ملاحظة اصطناعية للاختبار فقط');

  await custom.press('Enter');
  const manual=panel.getByRole('textbox',{name:/تخصيص منفصل/});
  await manual.fill('مسودة يدوية اصطناعية مستقلة');
  await variables.press('Enter');
  const transfer=panel.getByRole('button',{name:'نقل إلى التخصيص الحر للتعديل اليدوي'});
  await transfer.press('Enter');
  const cancelTransfer=panel.getByRole('button',{name:'إلغاء النقل'});
  await expect(cancelTransfer).toBeFocused();
  await assertFit(page,320,32);
  await cancelTransfer.press('Escape');
  await expect(transfer).toBeFocused();
  await custom.press('Enter');
  await expect(manual).toHaveValue('مسودة يدوية اصطناعية مستقلة');
  await panel.getByRole('button',{name:'حفظ التخصيص',exact:true}).press('Enter');
  const before=await page.evaluate(k=>localStorage.getItem(k),key);
  expect(before).toContain('مسودة يدوية اصطناعية مستقلة');
  const reset=panel.getByRole('button',{name:'إعادة إلى الأصل وحذف التخصيص'});
  await reset.press('Enter');
  const cancel=panel.getByRole('button',{name:'إلغاء الحذف'});
  await expect(cancel).toBeFocused();
  await assertFit(page,320,32);
  await cancel.press('Escape');
  await expect(reset).toBeFocused();
  expect(await page.evaluate(k=>localStorage.getItem(k),key)).toBe(before);
});
