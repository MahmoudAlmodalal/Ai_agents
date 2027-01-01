import {expect,test} from '@playwright/test';

for(const userMoved of ["none","tab","wheel"] as const){
  test('a late finder layout respects the template fragment and learner movement '+userMoved,async({page})=>{
    await page.setViewportSize({width:320,height:480});
    await page.goto('/faq');
    const search=page.getByRole('searchbox',{name:'ابحث في الأسئلة الشائعة'});
    await search.fill('نزل ملف md');
    const question=page.locator('#faq-question-project-draft-file');
    await question.press('Enter');
    // Delay the genuine finder layout, not the content or navigation.
    // Disable native scroll anchoring to reproduce a browser where layout
    // expansion is not compensated by the scroll anchor automatically.
    const sheet=await page.addStyleTag({content:'html { overflow-anchor: none; font-size: 32px !important; } [role="search"]:has(#reference-template-query) { display:none !important; }'});
    const link=question.locator('..').getByRole('link',{name:'افتح مسودة سياق المشروع للتنزيل',exact:true});
    await link.press('Enter');
    await expect(page).toHaveURL('/templates#starter-project-context');
    const summary=page.locator('#starter-project-context');
    await expect(summary).toBeFocused();
    await expect(summary).toBeInViewport();
    await page.locator('#reference-template-query').waitFor({state:'attached'});
    await expect(page.locator('#reference-template-query')).toBeHidden();
    if(userMoved==="tab"){
      await page.keyboard.press('Tab');
      await expect(summary).not.toBeFocused();
      const before=await page.evaluate(()=>document.activeElement?.getAttribute('href'));
      await sheet.evaluate(el=>{el.textContent='html { overflow-anchor: none; font-size: 32px !important; }';});
      await expect(page.locator('#reference-template-query')).toBeVisible();
      await expect(summary).not.toBeFocused();
      expect(await page.evaluate(()=>document.activeElement?.getAttribute('href'))).toBe(before);
    }else if(userMoved==="wheel"){
      const prior=await page.evaluate(()=>window.scrollY);
      await page.mouse.move(160,300);
      await page.mouse.wheel(0,-400);
      await expect.poll(()=>page.evaluate(()=>window.scrollY)).toBeLessThan(prior);
      await page.evaluate(()=>new Promise<void>(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))));
      const chosen=await page.evaluate(()=>window.scrollY);
      await sheet.evaluate(el=>{el.textContent='html { overflow-anchor: none; font-size: 32px !important; }';});
      await expect(page.locator('#reference-template-query')).toBeVisible();
      await page.evaluate(()=>new Promise<void>(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))));
      // The summary may still own keyboard focus; a deliberate scroll is
      // nevertheless the learner's choice, not a reason to jump back.
      await expect(summary).toBeFocused();
      expect(await page.evaluate(()=>window.scrollY)).toBeCloseTo(chosen,0);
    }else{
      // Keep the enlarged text and disabled anchoring whilst revealing
      // the real finder, so the late layout shift is observable.
      await sheet.evaluate(el=>{el.textContent='html { overflow-anchor: none; font-size: 32px !important; }';});
      await expect(page.locator('#reference-template-query')).toBeVisible();
      await expect(summary).toBeFocused();
      await expect(summary).toBeInViewport();
      await expect.poll(()=>summary.evaluate(node=>node.getBoundingClientRect().top >= (document.querySelector('.site-header-main')?.getBoundingClientRect().bottom??0))).toBe(true);
    }
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
  });
}
