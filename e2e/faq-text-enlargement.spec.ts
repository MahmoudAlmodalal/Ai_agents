import { expect, test, type Page } from '@playwright/test';
import { FAQ_GROUPS, FAQ_QUESTION_COUNT } from '../src/app/faq/faqContent';

// Controlled root text size, not actual browser zoom or a full accessibility audit.
async function fit(page: Page, width: number, font: number) {
  const result = await page.evaluate(font => {
    document.documentElement.style.fontSize = font + 'px';
    const root = document.querySelector('main > [class*="faq_page__"]') as HTMLElement;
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
  expect(result.controls).toBeGreaterThan(10);
  expect(result.out).toEqual([]);
  expect(result.small).toEqual([]);
}

for (const javaScriptEnabled of [true,false]) {
  test(`FAQ questions, answers and search reflow with enlarged text (scripts ${javaScriptEnabled})`, async ({browser,baseURL}) => {
    const context = await browser.newContext({baseURL,javaScriptEnabled,viewport:{width:320,height:800}});
    if (javaScriptEnabled) await context.addInitScript(() => Object.defineProperty(navigator,'clipboard',{
      value:{writeText:()=>Promise.reject(new Error('Synthetic clipboard denial'))}
    }));
    try {
      const page = await context.newPage();
      await page.goto('/faq?temporary=synthetic');
      await page.evaluate(()=>document.fonts.ready);
      const search = page.getByRole('searchbox',{name:'ابحث في الأسئلة الشائعة'});
      if (javaScriptEnabled) await expect(search).toBeVisible();
      else await expect(search).toHaveCount(0);
      const checkAllSizes = async () => {
        for (const width of [1280,320]) {
          await page.setViewportSize({width,height:800});
          for (const font of [16,32]) await fit(page,width,font);
        }
      };
      await checkAllSizes();
      await expect(page.locator('summary[id^="faq-question-"]')).toHaveCount(FAQ_QUESTION_COUNT);
      const stages = page.getByRole('navigation',{name:'اختَر المرحلة اللي أنت فيها'});
      await expect(stages.getByRole('link')).toHaveCount(FAQ_GROUPS.length);
      for (const group of FAQ_GROUPS) {
        for (const item of group.questions) {
          const question = page.locator('#faq-question-'+item.id);
          await expect(question).toBeVisible();
          await expect(question.locator('..').locator('a[data-faq-reference]')).toHaveAttribute('href',item.href);
        }
        const entry = stages.locator('a[href="#'+group.id+'"]');
        await entry.press('Enter');
        await expect(page.locator('#'+group.id)).toBeFocused();
        await expect(page.locator('#'+group.id)).toBeInViewport();
        const firstAnswer = page.locator('#faq-question-'+group.questions[0].id).locator('..');
        await firstAnswer.getByRole('link',{name:'ارجع لنفس المرحلة في الفهرس',exact:true}).press('Enter');
        await expect(entry).toBeFocused();
        await expect(entry).toBeInViewport();
      }
      const branch = page.locator('#faq-question-remote-branch');
      const answer = branch.locator('..');
      if (!javaScriptEnabled) {
        await branch.press('Enter');
        await expect(answer).not.toHaveAttribute('open','');
        await branch.press('Enter');
        await expect(answer).toHaveAttribute('open','');
        await expect(answer).toContainText('لم يُتحقق');
        return;
      }
      const branchQuery = 'ما لقيت الفرع على githup?';
      await search.fill(branchQuery);
      await search.press('Enter');
      await expect(branch).toBeFocused();
      await expect(search).toHaveValue(branchQuery);
      await checkAllSizes();
      const copy = answer.getByRole('button',{name:'نسخ رابط السؤال',exact:true});
      await copy.press('Enter');
      await expect(answer.getByRole('status')).toContainText('تعذّر النسخ التلقائي');
      const manual = answer.getByRole('textbox',{name:'رابط السؤال للنسخ اليدوي'});
      const url = new URL(await manual.inputValue());
      expect(url.pathname+url.search+url.hash).toBe('/faq#faq-question-remote-branch');
      await expect(manual).toHaveAttribute('dir','ltr');
      await checkAllSizes();
      await answer.getByRole('button',{name:'تحديد رابط السؤال',exact:true}).press('Enter');
      await expect(manual).toBeFocused();
      expect(await manual.evaluate((el:HTMLInputElement)=>el.value.slice(el.selectionStart!,el.selectionEnd!))).toBe(url.href);
      await manual.press('Escape');
      await expect(manual).toHaveCount(0);
      await expect(copy).toBeFocused();
      await expect(search).toHaveValue(branchQuery);
      const missing = 'غير موجود zzyxx';
      await search.fill(missing);
      await checkAllSizes();
      await search.press('Enter');
      const suggestion = page.getByRole('button',{name:'حفظ بدون نت',exact:true});
      await expect(suggestion).toBeFocused();
      await suggestion.press('Escape');
      await expect(search).toBeFocused();
      await expect(search).toHaveValue(missing);
      await stages.getByRole('link').first().press('Enter');
      await expect(page.locator('#'+FAQ_GROUPS[0].id)).toBeFocused();
      await expect(search).toHaveValue('');
      const restore = page.getByRole('button',{name:'استرجع البحث السابق',exact:true});
      await expect(restore).toBeVisible();
      await fit(page,320,32);
      await restore.press('Enter');
      await expect(search).toBeFocused();
      await expect(search).toHaveValue(missing);
      await fit(page,320,32);
    } finally { await context.close(); }
  });
}
