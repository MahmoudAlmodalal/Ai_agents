import { readFile } from 'node:fs/promises';
import { expect, test, type Page } from '@playwright/test';
import { BEGINNER_PROMPTS, formatProjectPrompt } from '../src/data/projectPrompts';
import { BEGINNER_WORKSHOP_KEY, EMPTY_PROJECT_CONTEXT } from '../src/lib/beginnerWorkshop';

// Controlled root-font doubling, not actual browser zoom or full WCAG testing.
async function inspect(page: Page, size: number) {
  return page.evaluate(size => {
    document.documentElement.style.fontSize = size + 'px';
    const root = document.querySelector('[class*="production_starterPage__"]') as HTMLElement;
    root.querySelectorAll('details').forEach(el => (el as HTMLDetailsElement).open = true);
    const entries = [...root.querySelectorAll('*')].flatMap(el => {
      const rect = el.getBoundingClientRect(), style = getComputedStyle(el);
      if (!rect.width || !rect.height || style.visibility !== 'visible' || el.closest('[hidden],[aria-hidden=true],.sr-only')) return [];
      if (el.parentElement?.closest('pre,.overflow-x-auto,.overflow-auto')) return [];
      const control = el.matches('a[href],button,summary,input,select,textarea') && !el.matches(':disabled,[aria-disabled=true]');
      const label = (el.getAttribute('aria-label') || el.textContent || el.id).trim().slice(0,80);
      const target = el instanceof HTMLInputElement && ['radio','checkbox'].includes(el.type) ? el.labels?.[0]?.getBoundingClientRect() ?? rect : rect;
      return [{label,tag:el.tagName,display:style.display,left:rect.left,right:rect.right,targetWidth:target.width,targetHeight:target.height,
        scroll:el.scrollWidth,client:el.clientWidth,horizontalScroll:['auto','scroll'].includes(style.overflowX),control}];
    });
    const controls = entries.filter(el => el.control);
    const overflow = entries.filter(el => el.left < -.1 || el.right > innerWidth + .1 ||
      (el.client > 0 && el.scroll > el.client + 1 && !el.horizontalScroll && !['inline','contents'].includes(el.display) && !['INPUT','TEXTAREA'].includes(el.tag)));
    const small = controls.filter(el => (el.tag !== 'A' || ['flex','inline-flex','block','grid','inline-grid'].includes(el.display)) && (el.targetWidth < 43.99 || el.targetHeight < 43.99));
    return {font:getComputedStyle(document.documentElement).fontSize,doc:document.documentElement.scrollWidth,root:root.scrollWidth,width:root.clientWidth,controls:controls.length,overflow,small};
  },size);
}

async function assertFit(page: Page,width:number,font:number) {
  const result=await inspect(page,font);
  console.log({width,font,controls:result.controls,root:result.root,client:result.width});
  expect(result.font).toBe(font+'px');
  expect(result.doc).toBe(width);
  expect(result.root).toBe(result.width);
  expect(result.controls).toBeGreaterThan(65);
  expect(result.overflow).toEqual([]);
  expect(result.small).toEqual([]);
}

for (const javaScriptEnabled of [true,false]) {
  test('starter workshop keeps all seven expanded prompts within enlarged layout (scripts '+javaScriptEnabled+')',async({browser,baseURL})=>{
    const context=await browser.newContext({baseURL,javaScriptEnabled,viewport:{width:320,height:800}});
    try {
      const page=await context.newPage();
      await page.goto('/learn/production/start');
      await page.evaluate(()=>document.fonts.ready);
      const workshop=page.getByRole('region',{name:'برومبتات تطبّقها على مشروعك'});
      const remember=workshop.getByRole('checkbox',{name:'احفظ تقدّمي وفكرتي على هذا المتصفح'});
      if(javaScriptEnabled) await expect(remember).toBeEnabled();
      else await expect(remember).toHaveCount(0);
      for(const width of [1280,320]){
        await page.setViewportSize({width,height:800});
        for(const font of [16,32]) await assertFit(page,width,font);
      }
      const index=workshop.getByRole('navigation',{name:'أسماء خطوات الورشة'});
      await expect(index.getByRole('link')).toHaveCount(7);
      if(!javaScriptEnabled){
        for(const item of BEGINNER_PROMPTS){
          const summary=page.locator('#step-'+item.id);
          await index.locator('a[href="#step-'+item.id+'"]').press('Enter');
          await expect(summary).toBeFocused();
          const step=summary.locator('..');
          await expect(step).toHaveAttribute('open','');
          const field=step.getByRole('textbox',{name:'نص البرومبت'});
          const expected=formatProjectPrompt(item,EMPTY_PROJECT_CONTEXT);
          expect(await field.inputValue()).toBe(expected);
          const link=step.getByRole('link',{name:'تنزيل النص الأصلي بدون تفاصيل مشروعك: '+item.title});
          const [file]=await Promise.all([page.waitForEvent('download'),link.press('Enter')]);
          expect(file.suggestedFilename()).toBe('workshop-prompt-'+item.id+'-original.txt');
          expect(await readFile(await file.path(),'utf8')).toBe(expected);
        }
        await assertFit(page,320,32);
      }else{
        const synthetic={idea:'لوحة اختبار اصطناعية للمواعيد',stack:'Python / SQLite',status:'لم يُنفّذ الفحص بعد'};
        await workshop.getByRole('textbox',{name:'فكرة المشروع',exact:true}).fill(synthetic.idea);
        await workshop.getByRole('textbox',{name:'تقنياتك، إن وجدت',exact:true}).fill(synthetic.stack);
        await workshop.getByRole('textbox',{name:'آخر خطوة أنجزتها',exact:true}).fill(synthetic.status);
        await expect(remember).not.toBeChecked();
        expect(await page.evaluate(key=>localStorage.getItem(key),BEGINNER_WORKSHOP_KEY)).toBeNull();
        await assertFit(page,320,32);
        const first=workshop.locator('details[data-prompt-step="idea"]');
        const expected=formatProjectPrompt(BEGINNER_PROMPTS[0],synthetic);
        const original=formatProjectPrompt(BEGINNER_PROMPTS[0],EMPTY_PROJECT_CONTEXT);
        expect(await first.getByRole('textbox',{name:'نص البرومبت'}).inputValue()).toBe(expected);
        for(const [name,filename,text] of [
          ['تنزيل النص الأصلي بدون تفاصيل مشروعك: '+BEGINNER_PROMPTS[0].title,'workshop-prompt-idea-original.txt',original],
          ['تنزيل النص المخصّص بتفاصيل مشروعك: '+BEGINNER_PROMPTS[0].title,'workshop-prompt-idea.txt',expected]
        ]){
          const [file]=await Promise.all([page.waitForEvent('download'),first.getByRole('link',{name,exact:true}).press('Enter')]);
          expect(file.suggestedFilename()).toBe(filename);
          expect(await readFile(await file.path(),'utf8')).toBe(text);
        }
        expect(original).not.toContain(synthetic.idea);
        expect(expected).toContain(synthetic.idea);
        await expect(workshop.getByRole('progressbar')).toHaveAttribute('value','0');
        await first.getByRole('button',{name:'تحققت من النتيجة، كمّل'}).press('Enter');
        await expect(page.locator('#step-scope')).toBeFocused();
        await expect(workshop.getByRole('progressbar')).toHaveAttribute('value','1');
        await assertFit(page,320,32);
        const panel=workshop.getByText('افتح ملخّص تقدّمك للنسخ أو التنزيل',{exact:true}).locator('..');
        const preview=panel.getByRole('textbox',{name:'نص ملخّص الورشة'});
        await expect(preview).toHaveValue(/\[✓\] ١\./);
        const [snapshot]=await Promise.all([page.waitForEvent('download'),panel.getByRole('button',{name:'تنزيل الملخّص النصي'}).press('Enter')]);
        expect(snapshot.suggestedFilename()).toBe('project-workshop-notes.txt');
        expect(await readFile(await snapshot.path(),'utf8')).toBe(await preview.inputValue());
        expect(await page.evaluate(key=>localStorage.getItem(key),BEGINNER_WORKSHOP_KEY)).toBeNull();
        await remember.check();
        await expect.poll(()=>page.evaluate(key=>localStorage.getItem(key),BEGINNER_WORKSHOP_KEY)).toContain(synthetic.idea);
        await page.reload();
        await expect(workshop.getByRole('textbox',{name:'فكرة المشروع',exact:true})).toHaveValue(synthetic.idea);
        await expect(workshop.getByRole('progressbar')).toHaveAttribute('value','1');
        await assertFit(page,320,32);
        await remember.uncheck();
        await expect.poll(()=>page.evaluate(key=>localStorage.getItem(key),BEGINNER_WORKSHOP_KEY)).toBeNull();
        await expect(workshop.getByRole('textbox',{name:'فكرة المشروع',exact:true})).toHaveValue(synthetic.idea);
      }
    }finally{await context.close();}
  });
}
