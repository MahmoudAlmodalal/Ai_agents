import { expect, test, type Page } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import { CODE_SNIPPET } from '../src/components/InteractiveWorkflowExample';

// Controlled root text size, not actual browser zoom or a full accessibility audit.
async function fit(page: Page, width: number, font: number) {
  const result = await page.evaluate(font => {
    document.documentElement.style.fontSize = font + 'px';
    const root = document.querySelector('main > .home-onboarding') as HTMLElement;
    root.querySelectorAll('details').forEach(el => (el as HTMLDetailsElement).open = true);
    const nodes = [...root.querySelectorAll('*')].flatMap(el => {
      const r = el.getBoundingClientRect(), s = getComputedStyle(el);
      if (!r.width || !r.height || s.visibility !== 'visible' ||
          el.closest('[hidden],[aria-hidden=true],.sr-only') || el.parentElement?.closest('pre,.overflow-auto,.overflow-x-auto')) return [];
      const control = el.matches('a[href],button,summary,input,select,textarea') && !el.matches(':disabled,[aria-disabled=true]');
      // Inline term references are part of prose, not standalone touch actions.
      const inlineTerm = el.matches('a[href^="/glossary#"]') && el.closest('p,h1,h2,h3') !== null;
      const decorative = el.classList.contains('home-lesson-card');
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
        horizontalScroll:['auto','scroll'].includes(s.overflowX),control,clipped,inlineTerm,decorative}];
    });
    const controls = nodes.filter(n => n.control);
    const out = nodes.filter(n => n.clipped || n.l < -.1 || n.r > innerWidth + .1 ||
      (n.c > 0 && n.sc > n.c + 1 && !n.horizontalScroll && !n.decorative && !['inline','contents'].includes(n.display) && !['INPUT','TEXTAREA'].includes(n.tag)));
    const small = controls.filter(n => !n.inlineTerm && (n.tag !== 'A' || ['flex','inline-flex','block','grid','inline-grid'].includes(n.display)) &&
      (n.w < 43.99 || n.h < 43.99));
    return {font:getComputedStyle(document.documentElement).fontSize,doc:document.documentElement.scrollWidth,
      root:root.scrollWidth,width:root.clientWidth,controls:controls.length,out,small};
  },font);
  console.log({width,font,controls:result.controls,root:result.root});
  expect(result.font).toBe(font+'px');
  expect(result.doc).toBe(width);
  expect(result.root).toBe(result.width);
  expect(result.controls).toBeGreaterThan(20);
  expect(result.out).toEqual([]);
  expect(result.small).toEqual([]);
}

for (const javaScriptEnabled of [true,false]) {
  test(`home onboarding and workflow reflow with enlarged text (scripts ${javaScriptEnabled})`, async ({browser,baseURL}) => {
    const context = await browser.newContext({baseURL,javaScriptEnabled,viewport:{width:320,height:800}});
    if (javaScriptEnabled) await context.addInitScript(() => Object.defineProperty(navigator,'clipboard',{
      value:{writeText:()=>Promise.reject(new Error('Synthetic clipboard denial'))}
    }));
    try {
      const page = await context.newPage();
      await page.goto('/');
      await page.evaluate(()=>document.fonts.ready);
      const onboarding = page.locator('.home-onboarding');
      const demo = onboarding.getByRole('region',{name:'مثال تفاعلي مصغر'});
      const tabs = demo.getByRole('tab');
      if (javaScriptEnabled) await expect(tabs.first()).toBeEnabled();
      else await expect(tabs.first()).toBeDisabled();
      const checkAllSizes = async () => {
        for (const width of [1280,320]) {
          await page.setViewportSize({width,height:800});
          for (const font of [16,32]) await fit(page,width,font);
        }
      };
      await checkAllSizes();
      const hero = onboarding.getByRole('region',{name:/من فكرة أولية إلى منتج برمجي/});
      await expect(hero.getByRole('link',{name:'ابدأ بالموضوع الأول'})).toHaveAttribute('href','/learn/project-idea-mvp');
      await expect(hero.getByRole('link',{name:'استكشف خارطة رحلة المشروع'})).toHaveAttribute('href','/start#project-path');
      const levels = onboarding.getByRole('region',{name:'كيف تبدأ حسب مستواك؟'});
      for (const href of ['/learn/project-idea-mvp','/start','/learn/stitch-to-frontend','/diagrams','/prompts','/learn/diagram-lab']) {
        const link = levels.locator(`a[href="${href}"]`);
        await expect(link).toHaveCount(1);
        await expect(link).toBeVisible();
        await link.focus();
        await expect(link).toBeFocused();
      }
      if (javaScriptEnabled) {
        const preview = hero.getByRole('button',{name:'معاينة سريعة',exact:true});
        await preview.press('Enter');
        const dialog = page.getByRole('dialog');
        await expect(dialog).toBeVisible();
        await page.keyboard.press('Escape');
        await expect(dialog).toHaveCount(0);
        await expect(preview).toBeFocused();
        await tabs.first().press('ArrowDown');
        await expect(tabs.nth(1)).toBeFocused();
        await expect(tabs.first()).toHaveAttribute('aria-selected','true');
        await tabs.nth(1).press('Enter');
        const panel = demo.getByRole('tabpanel');
        await expect(panel.getByRole('status')).toContainText('2 من أصل 3');
        await panel.getByRole('button',{name:/إضافة تصفية المهام/}).press('Enter');
        await expect(panel.getByRole('status')).toContainText('3 من أصل 3');
        await checkAllSizes();
        await tabs.nth(2).press('Enter');
        expect(await panel.locator('pre code').textContent()).toBe(CODE_SNIPPET);
        await checkAllSizes();
        await panel.getByRole('button',{name:'نسخ الكود',exact:true}).press('Enter');
        const manual = panel.getByRole('textbox',{name:'نص الكود للنسخ اليدوي'});
        await expect(manual).toHaveValue(CODE_SNIPPET);
        await checkAllSizes();
        await panel.getByRole('button',{name:'تحديد نص الكود'}).press('Enter');
        await expect(manual).toBeFocused();
        expect(await manual.evaluate((el:HTMLTextAreaElement)=>el.value.slice(el.selectionStart,el.selectionEnd))).toBe(CODE_SNIPPET);
        await manual.press('Escape');
        await expect(manual).toHaveCount(0);
        await tabs.nth(1).press('Enter');
        await expect(panel.getByRole('status')).toContainText('3 من أصل 3');
      }
      const reading = demo.getByRole('region',{name:'اقرأ المثال من غير ما تشغّل المحاكاة'});
      const snippet = await reading.locator('pre').textContent();
      expect(snippet).toBe(CODE_SNIPPET);
      await context.setOffline(true);
      const [file] = await Promise.all([page.waitForEvent('download'),reading.getByRole('link',{name:/نزّل ملف المثال/}).press('Enter')]);
      expect(file.suggestedFilename()).toBe('useTasks.ts');
      expect(await readFile(await file.path(),'utf8')).toBe(CODE_SNIPPET);
      await fit(page,320,32);
    } finally { await context.close(); }
  });
}
