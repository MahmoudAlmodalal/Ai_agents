import { readFile } from 'node:fs/promises';
import { expect, test, type Page } from '@playwright/test';
import { LOCAL_LAB_LOG, LOCAL_LAB_LOG_FILENAME } from '../src/data/localLabs';
import { LAB_EVIDENCE_STUDENT_FILENAME, LAB_EVIDENCE_STUDENT_TEXT, LAB_EVIDENCE_ACTIVITY_FILENAME, LAB_EVIDENCE_HOST_TEXT } from '../src/data/labEvidenceActivity';

// Controlled root text size, not actual browser zoom or a full accessibility audit.
async function fit(page: Page, width: number, font: number) {
  const result = await page.evaluate(font => {
    document.documentElement.style.fontSize = font + 'px';
    const root = document.querySelector('main > .learn-overview-page') as HTMLElement;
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
  expect(result.controls).toBeGreaterThan(400);
  expect(result.out).toEqual([]);
  expect(result.small).toEqual([]);
}

for (const javaScriptEnabled of [true,false]) {
  test(`all learning overview indexes reflow with enlarged text (scripts ${javaScriptEnabled})`, async ({browser,baseURL}) => {
    const context = await browser.newContext({baseURL,javaScriptEnabled,viewport:{width:320,height:800}});
    try {
      const page = await context.newPage();
      await page.goto('/learn');
      await page.evaluate(()=>document.fonts.ready);
      for (const width of [1280,320]) {
        await page.setViewportSize({width,height:800});
        for (const font of [16,32]) await fit(page,width,font);
      }
      const index = page.getByRole('navigation',{name:'بعرف رقم الموضوع'});
      const links = index.locator('ol').getByRole('link');
      const stages = page.getByRole('navigation',{name:'اختصارات المراحل الست'});
      await expect(stages.getByRole('link')).toHaveCount(6);
      const canonical = await page.locator('a[id^="overview-topic-"]').evaluateAll(nodes=>nodes.map(node=>node.getAttribute('href')));
      expect(canonical.length).toBe(58);
      expect(new Set(canonical).size).toBe(58);
      expect(await links.evaluateAll(nodes=>nodes.map(node=>node.getAttribute('href')))).toEqual(canonical);
      expect(await links.locator('bdi').allTextContents()).toEqual(Array.from({length:58},(_,i)=>String(i+1).padStart(2,'0')));
      const range = index.getByRole('link',{name:'انتقل إلى الأرقام 21–30',exact:true});
      const target = links.nth(20);
      await range.press('Enter');
      await expect(target).toBeFocused();
      await expect(target).toBeInViewport();
      await index.getByRole('region',{name:'المواضيع 21–30',exact:true}).getByRole('link',{name:'ارجع لنفس اختصار النطاق'}).press('Enter');
      await expect(range).toBeFocused();
      await expect(range).toBeInViewport();
      const shortcut = stages.getByRole('link',{name:/هندسة البيانات/});
      await shortcut.press('Enter');
      await expect(page.locator('#overview-stage-03')).toBeFocused();
      await expect(page.locator('#overview-stage-03')).toBeInViewport();
      const labs = page.getByRole('navigation',{name:'اختَر المختبر حسب رقم الموضوع'});
      await expect(labs.getByRole('link')).toHaveCount(56);
      const lab = labs.getByRole('link',{name:/الموضوع 18/});
      await expect(lab).toBeVisible();
      const ref = await lab.getAttribute('href');
      await lab.press('Enter');
      await expect(page.locator(ref!)).toBeFocused();
      await expect(page.locator(ref!)).toBeInViewport();
      await context.setOffline(true);
      for (const [name,text] of [
        [LOCAL_LAB_LOG_FILENAME,LOCAL_LAB_LOG],
        [LAB_EVIDENCE_STUDENT_FILENAME,LAB_EVIDENCE_STUDENT_TEXT],
        [LAB_EVIDENCE_ACTIVITY_FILENAME,LAB_EVIDENCE_HOST_TEXT],
      ]) {
        const link = page.locator(`a[download="${name}"]`);
        await expect(link).toHaveCount(1);
        const [file] = await Promise.all([page.waitForEvent('download'),link.press('Enter')]);
        expect(file.suggestedFilename()).toBe(name);
        expect(await readFile(await file.path(),'utf8')).toBe(text);
      }
      await fit(page,320,32);
    } finally { await context.close(); }
  });
}
