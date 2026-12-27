import { readFile } from 'node:fs/promises';
import { expect, test, type Page } from '@playwright/test';
import { AUTHORED_PROJECT_DRAFTS } from '../src/data/projectStarterDrafts';
import { REFERENCE_TEMPLATES } from '../src/data/reference-templates';

// Controlled root text size, not actual browser zoom or a full accessibility audit.
async function fit(page: Page, width: number, font: number) {
  const result = await page.evaluate(font => {
    document.documentElement.style.fontSize = font + 'px';
    const root = document.querySelector('main > [class*="templates_page__"]') as HTMLElement;
    root.querySelectorAll('details').forEach(el => (el as HTMLDetailsElement).open = true);
    const nodes = [...root.querySelectorAll('*')].flatMap(el => {
      const r = el.getBoundingClientRect(), s = getComputedStyle(el);
      if (!r.width || !r.height || s.visibility !== 'visible' ||
          el.closest('[hidden],[aria-hidden=true],.sr-only') || el.parentElement?.closest('pre,.overflow-auto,.overflow-x-auto')) return [];
      const control = el.matches('a[href],button,summary,input,select,textarea') && !el.matches(':disabled,[aria-disabled=true]');
      const clipped = control && (() => {
        for (let parent = el.parentElement; parent && root.contains(parent); parent = parent.parentElement) {
          const bounds = parent.getBoundingClientRect();
          if (['hidden','clip','auto','scroll'].includes(getComputedStyle(parent).overflowX) &&
              (r.left < bounds.left - 1 || r.right > bounds.right + 1)) return true;
        }
        return false;
      })();
      return [{label:(el.getAttribute('aria-label') || el.textContent || el.id).trim().slice(0,90),tag:el.tagName,
        display:s.display,l:r.left,r:r.right,w:r.width,h:r.height,c:el.clientWidth,sc:el.scrollWidth,
        horizontalScroll:['auto','scroll'].includes(s.overflowX),control,clipped}];
    });
    const controls = nodes.filter(n => n.control);
    const out = nodes.filter(n => n.clipped || n.l < -.1 || n.r > innerWidth + .1 ||
      (n.c > 0 && n.sc > n.c + 1 && !n.horizontalScroll && !['inline','contents'].includes(n.display) && !['INPUT','TEXTAREA'].includes(n.tag)));
    const small = controls.filter(n => (n.tag !== 'A' || ['flex','inline-flex','block','grid','inline-grid'].includes(n.display)) &&
      (n.w < 43.99 || n.h < 43.99));
    return {font:getComputedStyle(document.documentElement).fontSize,doc:document.documentElement.scrollWidth,
      root:root.scrollWidth,width:root.clientWidth,controls:controls.length,out,small};
  },font);
  console.log({width,font,controls:result.controls,root:result.root});
  expect(result.font).toBe(font+'px');
  expect(result.doc).toBe(width);
  expect(result.root).toBe(result.width);
  expect(result.controls).toBeGreaterThan(100);
  expect(result.out).toEqual([]);
  expect(result.small).toEqual([]);
}

for (const javaScriptEnabled of [true,false]) {
  test(`templates and all expanded drafts reflow with enlarged text (scripts ${javaScriptEnabled})`, async ({browser,baseURL}) => {
    const context = await browser.newContext({baseURL,javaScriptEnabled,viewport:{width:320,height:800}});
    if (javaScriptEnabled) await context.addInitScript(() => Object.defineProperty(navigator,'clipboard',{
      value:{writeText:()=>Promise.reject(new Error('Synthetic clipboard denial'))}
    }));
    try {
      const page = await context.newPage();
      await page.goto('/templates');
      await page.evaluate(()=>document.fonts.ready);
      const finder = page.getByRole('search',{name:'بحث القوالب المرجعية'});
      const field = finder.getByRole('searchbox');
      if (javaScriptEnabled) await expect(field).toBeVisible();
      else await expect(field).toHaveCount(0);
      for (const width of [1280,320]) {
        await page.setViewportSize({width,height:800});
        for (const font of [16,32]) await fit(page,width,font);
      }
      for (const template of REFERENCE_TEMPLATES) {
        const card = page.locator('#reference-'+template.id);
        await expect(card).toContainText('غير متاح للتنزيل');
        await expect(card.locator('a[download]')).toHaveCount(0);
      }
      if (javaScriptEnabled) {
        await field.fill('جرد الشاشات');
        const link = finder.getByRole('link',{name:/Screens Inventory CSV\/Markdown/});
        await expect(link).toBeVisible();
        await fit(page,320,32);
        await field.press('Enter');
        await expect(link).toBeFocused();
        await link.press('Escape');
        await expect(field).toBeFocused();
        await expect(field).toHaveValue('جرد الشاشات');
        await field.fill('docs/TEST_RESULTS.md');
        await expect(finder.getByRole('link',{name:/docs\/TEST_RESULTS.md/})).toBeVisible();
        await fit(page,320,32);
        const card = page.getByRole('article').filter({has:page.getByRole('heading',{name:'Sequence Template',exact:true})});
        const copy = card.getByRole('button',{name:/نسخ الحقول المرجعية/});
        await copy.press('Enter');
        const manual = card.getByRole('textbox',{name:'نص الحقول المرجعية للنسخ اليدوي'});
        await expect(manual).toBeVisible();
        const original = await manual.inputValue();
        expect(original.length).toBeGreaterThan(0);
        await fit(page,320,32);
        await card.getByRole('button',{name:/تحديد نص الحقول المرجعية/}).press('Enter');
        await expect(manual).toBeFocused();
        expect(await manual.evaluate((el:HTMLTextAreaElement)=>el.value.slice(el.selectionStart,el.selectionEnd))).toBe(original);
        await manual.press('Escape');
        await expect(manual).toHaveCount(0);
        await expect(copy).toBeFocused();
      }
      await context.setOffline(true);
      for (const draft of AUTHORED_PROJECT_DRAFTS) {
        const panel = page.locator('#'+draft.id).locator('..');
        const name = draft.path.split('/').at(-1)!;
        const link = panel.getByRole('link',{name:'تنزيل المسودة: '+name,exact:true});
        expect(await panel.locator('pre').textContent()).toBe(draft.markdown);
        const [file] = await Promise.all([page.waitForEvent('download'),link.press('Enter')]);
        expect(file.suggestedFilename()).toBe(name);
        expect(await readFile(await file.path(),'utf8')).toBe(draft.markdown);
      }
      await fit(page,320,32);
    } finally { await context.close(); }
  });
}
