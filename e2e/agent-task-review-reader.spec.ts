import { expect, test } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { AGENT_TASK_PROJECT_FILENAME, AGENT_TASK_PROJECT_TEXT, AGENT_TASK_REVIEW_ID, AGENT_TASK_REVIEW_STEPS } from '../src/data/agentTaskReview';

for (const javaScriptEnabled of [true, false]) {
  test(`the three review labs link to actual project evidence without downloading the exercise key (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      let downloads = 0;
      page.on('download', () => downloads++);
      for (const [index, step] of AGENT_TASK_REVIEW_STEPS.entries()) {
        const route = '/learn/' + step.slug + '#' + step.anchor;
        await page.goto(route);
        const lab = page.locator(`[aria-labelledby="${step.anchor}"]`);
        const group = lab.getByRole('group', { name: 'مراجعة مهمة وكيل من مشروعك' });
        await expect(group).toBeVisible();
        const log = lab.getByRole('link', { name: 'نزّل سجل المختبر الفارغ', exact: true });
        await expect(log).toHaveAttribute('download', 'local-lab-evidence.md');
        const project = group.getByRole('link', { name: 'نزّل قالب مراجعة مهمة مشروعك الفعلي', exact: true });
        await expect(project).toHaveAccessibleDescription(/خاص بكود التدريب.*قالبًا فارغًا مستقلًا.*لا يتضمن إجابات الحالة أو نتائج مفترضة/);
        await expect(project).toHaveAttribute('download', AGENT_TASK_PROJECT_FILENAME);
        const integrated = group.getByRole('link', { name: 'راجع الحالة المتكاملة للوكيل عند الاتصال', exact: true });
        for (const link of [project, integrated]) {
          const box = (await link.boundingBox())!;
          expect(box.width).toBeGreaterThanOrEqual(44);
          expect(box.height).toBeGreaterThanOrEqual(44);
        }
        expect(downloads).toBe(index);
        await context.setOffline(true);
        try {
          const [download] = await Promise.all([page.waitForEvent('download'), project.press('Enter')]);
          expect(download.suggestedFilename()).toBe(AGENT_TASK_PROJECT_FILENAME);
          expect(readFileSync((await download.path())!, 'utf8')).toBe(AGENT_TASK_PROJECT_TEXT);
          await expect(project).toBeFocused();
        } finally { await context.setOffline(false); }
        expect(downloads).toBe(index + 1);
        await integrated.press('Enter');
        await expect(page).toHaveURL('/learn#' + AGENT_TASK_REVIEW_ID);
        await expect(page.locator('#' + AGENT_TASK_REVIEW_ID)).toBeFocused();
        await expect(page.getByRole('region', { name: 'راجع مهمة وكيل واحدة من الطلب إلى القرار' }).locator('details > div')).toBeHidden();
        expect(downloads).toBe(index + 1);
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
      }
      await page.goto('/learn/project-idea-mvp#mvp-journey-local-lab');
      await expect(page.getByRole('link', { name: 'نزّل قالب مراجعة مهمة مشروعك الفعلي' })).toHaveCount(0);
    } finally { await context.close(); }
  });
}

for (const javaScriptEnabled of [true,false]) {
  test('native witness navigation returns from each lab to the exact evidence card scripts '+javaScriptEnabled, async ({browser,baseURL})=>{
    const context=await browser.newContext({baseURL,javaScriptEnabled,viewport:{width:320,height:800}});
    try{
      const page=await context.newPage();let downloads=0;
      page.on('download',()=>downloads++);
      await page.goto('/learn#'+AGENT_TASK_REVIEW_ID);
      const review=page.getByRole('region',{name:'راجع مهمة وكيل واحدة من الطلب إلى القرار',exact:true});
      const index=review.getByRole('navigation',{name:'اختصارات شواهد مراجعة المهمة والقرار',exact:true});
      await expect(index.getByRole('link')).toHaveCount(4);
      const key=review.locator('details > div');
      await expect(key).toBeHidden();
      const before=await page.evaluate(()=>({...localStorage,...sessionStorage})).catch(()=>null);
      for(const [i,step] of AGENT_TASK_REVIEW_STEPS.entries()){
        const target='agent-task-step-'+(i+1);
        await index.getByRole('link',{name:'الشاهد '+(i+1),exact:true}).press('Enter');
        await expect(page).toHaveURL('/learn#'+target);
        const heading=page.locator('#'+target);
        await expect(heading).toBeFocused();
        const card=review.getByRole('article').nth(i);
        await card.getByRole('link',{name:/راجع المختبر المرتبط/}).press('Enter');
        await expect(page).toHaveURL('/learn/'+step.slug+'#'+step.anchor);
        const lab=page.locator('[aria-labelledby="'+step.anchor+'"]');
        const exact=lab.getByRole('link',{name:'ارجع للشاهد '+(i+1)+' في مراجعة المهمة عند الاتصال',exact:true});
        await expect(exact).toHaveAttribute('href','/learn#'+target);
        expect((await exact.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        if(javaScriptEnabled && i===0){
          await context.setOffline(true);
          await page.evaluate(()=>{Object.defineProperty(navigator,'onLine',{configurable:true,value:false});window.dispatchEvent(new Event('offline'));});
          await exact.focus();
          await expect(exact).toHaveAttribute('aria-disabled','true');
          await expect(exact).not.toHaveAttribute('href',/.+/);
          await exact.press('Enter');
          await expect(page).toHaveURL('/learn/'+step.slug+'#'+step.anchor);
          await context.setOffline(false);
          await page.evaluate(()=>{Object.defineProperty(navigator,'onLine',{configurable:true,value:true});window.dispatchEvent(new Event('online'));});
          await expect(exact).toHaveAttribute('href','/learn#'+target);
          await expect(exact).toBeFocused();
        }
        await exact.press('Enter');
        await expect(page).toHaveURL('/learn#'+target);
        await expect(heading).toBeFocused();
        await expect(key).toBeHidden();
        const next=card.getByRole('link',{name:i===2?'انتقل للقرار النهائي':'الشاهد التالي: '+(i+2),exact:true});
        await next.press('Enter');
        const nextId=i===2?'agent-task-decision':'agent-task-step-'+(i+2);
        await expect(page.locator('#'+nextId)).toBeFocused();
        await expect(key).toBeHidden();
        if(i===2){
          await review.getByRole('link',{name:'ارجع للشاهد الثالث',exact:true}).press('Enter');
          await expect(heading).toBeFocused();
        }
        await card.getByRole('link',{name:'ارجع لاختصارات الشواهد',exact:true}).press('Enter');
        await expect(index).toBeFocused();
      }
      await index.getByRole('link',{name:'القرار النهائي',exact:true}).press('Enter');
      await expect(page.locator('#agent-task-decision')).toBeFocused();
      await expect(key).toBeHidden();
      await page.evaluate(()=>document.documentElement.style.setProperty('font-size','32px','important'));
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
      for(const link of await index.getByRole('link').all())expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      expect(downloads).toBe(0);
      const after=await page.evaluate(()=>({...localStorage,...sessionStorage})).catch(()=>null);
      // Navigation may register automatic visit records, but no answer/decision.
      for(const [k,v] of Object.entries(after??{})) if(!Object.prototype.hasOwnProperty.call(before??{},k))
        expect(k+' '+v).not.toMatch(/agent-task-(decision|step)|علّق الاعتماد والدفع/);
    }finally{await context.close();}
  });
}

test('genuinely saved witness lab pauses its exact online return but retains the blank project template',async({page,context})=>{
  await page.setViewportSize({width:320,height:800});
  const step=AGENT_TASK_REVIEW_STEPS[0];
  const route='/learn/'+step.slug+'#'+step.anchor;
  await page.goto(route);
  await expect.poll(()=>page.evaluate(()=>Boolean(navigator.serviceWorker?.controller)),{timeout:20000}).toBe(true);
  await page.getByRole('button',{name:'حفظ للمطالعة بدون إنترنت',exact:true}).press('Enter');
  const saved=page.getByRole('button',{name:'إزالة النسخة المحفوظة بدون إنترنت',exact:true});
  const error=page.locator('[aria-label="أدوات قراءة الموضوع"]').getByRole('alert');
  await expect(saved.or(error)).toBeVisible({timeout:90000});
  if(await error.isVisible())throw Error(await error.innerText());
  const fresh=await context.newPage();
  await fresh.setViewportSize({width:320,height:800});
  await fresh.addInitScript(()=>Object.defineProperty(navigator,'onLine',{configurable:true,value:false}));
  const cdp=await context.newCDPSession(fresh);
  await cdp.send('Network.enable');await cdp.send('Network.setCacheDisabled',{cacheDisabled:true});
  await page.close();await context.setOffline(true);
  expect((await fresh.goto(route))?.fromServiceWorker()).toBe(true);
  const group=fresh.getByRole('group',{name:'مراجعة مهمة وكيل من مشروعك'});
  const exact=group.getByRole('link',{name:'ارجع للشاهد 1 في مراجعة المهمة عند الاتصال',exact:true});
  const project=group.getByRole('link',{name:'نزّل قالب مراجعة مهمة مشروعك الفعلي',exact:true});
  await expect(exact).toHaveAttribute('aria-disabled','true');
  await expect(exact).not.toHaveAttribute('href',/.+/);
  await expect(exact).toHaveAccessibleDescription(/المتصفح بدون اتصال/);
  await exact.press('Enter');
  await expect(exact).toBeFocused();
  await expect(fresh).toHaveURL(route);
  const [download]=await Promise.all([fresh.waitForEvent('download'),project.press('Enter')]);
  expect(download.suggestedFilename()).toBe(AGENT_TASK_PROJECT_FILENAME);
  expect(readFileSync((await download.path())!,'utf8')).toBe(AGENT_TASK_PROJECT_TEXT);
  await exact.focus();
  await context.setOffline(false);
  await fresh.evaluate(()=>{Object.defineProperty(navigator,'onLine',{configurable:true,value:true});window.dispatchEvent(new Event('online'));});
  await expect(exact).toHaveAttribute('href','/learn#agent-task-step-1');
  await expect(exact).toBeFocused();
  await exact.press('Enter');
  await expect(fresh).toHaveURL('/learn#agent-task-step-1');
  await expect(fresh.locator('#agent-task-step-1')).toBeFocused();
  await expect(fresh.getByRole('region',{name:'راجع مهمة وكيل واحدة من الطلب إلى القرار'}).locator('details > div')).toBeHidden();
});
