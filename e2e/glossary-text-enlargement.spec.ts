import { expect, test, type Page } from '@playwright/test';
import { COURSE_GLOSSARY, SUPPLEMENTAL_LESSON_TERMS } from '../src/data/courseGlossary';

// Controlled root text size, not actual browser zoom or a full accessibility audit.
async function fit(page: Page, width: number, font: number) {
  const result = await page.evaluate(font => {
    document.documentElement.style.fontSize = font + 'px';
    const root = document.querySelector('main > [class*="glossary_page__"]') as HTMLElement;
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
  expect(result.controls).toBeGreaterThan(4);
  expect(result.out).toEqual([]);
  expect(result.small).toEqual([]);
}

for (const javaScriptEnabled of [true,false]) {
  test(`glossary index and live search reflow with enlarged text (scripts ${javaScriptEnabled})`, async ({browser,baseURL}) => {
    const context = await browser.newContext({baseURL,javaScriptEnabled,viewport:{width:320,height:800}});
    if (javaScriptEnabled) await context.addInitScript(() => Object.defineProperty(navigator,'clipboard',{
      value:{writeText:()=>Promise.reject(new Error('Synthetic clipboard denial'))}
    }));
    try {
      const page = await context.newPage();
      await page.goto('/glossary?temporary=synthetic');
      await page.evaluate(()=>document.fonts.ready);
      const search = page.getByRole('searchbox',{name:'ابحث في المصطلحات'});
      if (javaScriptEnabled) await expect(search).toBeVisible();
      else await expect(search).toHaveCount(0);
      const checkAllSizes = async () => {
        for (const width of [1280,320]) {
          await page.setViewportSize({width,height:800});
          for (const font of [16,32]) await fit(page,width,font);
        }
      };
      await checkAllSizes();
      await expect(page.locator('main article')).toHaveCount(COURSE_GLOSSARY.length);
      const extras = page.getByRole('region',{name:'تعريفات إضافية'});
      await expect(extras.locator('aside')).toHaveCount(SUPPLEMENTAL_LESSON_TERMS.length+1);
      const index = page.getByRole('navigation',{name:'روابط التعريفات في القاموس'});
      await expect(index.getByRole('link')).toHaveCount(COURSE_GLOSSARY.length+SUPPLEMENTAL_LESSON_TERMS.length+1);
      for (const item of COURSE_GLOSSARY) {
        const link = page.locator('#'+item.anchor).locator('xpath=ancestor::article[1]').getByRole('link',{name:'اقرأ الموضوع '+item.term,exact:true});
        await expect(link).toHaveAttribute('href','/learn/'+item.slug);
      }
      const entry = index.locator('a[href="#term-design-token"]');
      await entry.press('Enter');
      await expect(page.locator('#term-design-token')).toBeFocused();
      await expect(page.locator('#term-design-token')).toBeInViewport();
      await fit(page,320,32);
      await page.getByRole('link',{name:'ارجع لنفس المصطلح في الفهرس',exact:true}).press('Enter');
      await expect(entry).toBeFocused();
      await expect(entry).toBeInViewport();
      if (!javaScriptEnabled) return;
      await search.fill('diagram');
      await checkAllSizes();
      const choice = page.getByRole('navigation',{name:'روابط نتائج بحث القاموس'}).getByRole('link',{name:'Sequence Diagram',exact:true});
      await choice.press('Enter');
      await expect(page.getByRole('heading',{name:'Sequence Diagram',exact:true})).toBeFocused();
      await expect(search).toHaveValue('diagram');
      await page.getByRole('link',{name:'ارجع لنفس النتيجة في الفهرس',exact:true}).press('Enter');
      await expect(choice).toBeFocused();
      await search.fill('غير موجود zzyxx');
      await checkAllSizes();
      await search.press('Enter');
      const suggestion = page.getByRole('button',{name:'PK/FK',exact:true});
      await expect(suggestion).toBeFocused();
      await suggestion.press('Escape');
      await expect(search).toBeFocused();
      await expect(search).toHaveValue('غير موجود zzyxx');
      for (const [query,anchor] of [['E.R.D.','erd'],['٢٠٢','term-http-202']]) {
        await search.fill(query);
        await search.press('Enter');
        const heading = page.locator('#'+anchor);
        await expect(heading).toBeFocused();
        const card = heading.locator('xpath=ancestor::*[self::article or self::aside][1]');
        const copy = card.getByRole('button',{name:/^نسخ رابط تعريف/});
        await copy.press('Enter');
        await expect(card.getByRole('status')).toContainText('تعذّر النسخ التلقائي');
        const manual = card.getByRole('textbox',{name:/رابط تعريف/});
        const url = new URL(await manual.inputValue());
        expect(url.pathname+url.search+url.hash).toBe('/glossary#'+anchor);
        await expect(manual).toHaveAttribute('dir','ltr');
        await checkAllSizes();
        await card.getByRole('button',{name:/^تحديد رابط تعريف/}).press('Enter');
        await expect(manual).toBeFocused();
        expect(await manual.evaluate((el:HTMLInputElement)=>el.value.slice(el.selectionStart!,el.selectionEnd!))).toBe(url.href);
        await manual.press('Escape');
        await expect(manual).toHaveCount(0);
        await expect(copy).toBeFocused();
        await expect(search).toHaveValue(query);
      }
    } finally { await context.close(); }
  });
}
