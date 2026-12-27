import { test, expect } from '@playwright/test';
test('representative reader touch targets at 320 including quiz and checklist labels', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  for (const slug of ['nextjs-app-router','frontend-backend-integration','full-stack-journey-testing','vercel-frontend-deployment','project-portfolio-entry']) {
    await page.goto('/learn/'+slug);
    await expect(page.getByRole('button',{name:'إرسال الإجابات',exact:true})).toBeEnabled();
    await page.evaluate(() => document.fonts.ready);
    await page.locator('main details').evaluateAll(details=>details.forEach(el=>(el as HTMLDetailsElement).open=true));
    const result = await page.locator('main button,main a[href],main summary,main select,main [role=button],main label:has(input:is([type=radio],[type=checkbox]))').evaluateAll(els=>{
      const items=els.flatMap(el=>{
        const node=el as HTMLElement, style=getComputedStyle(node), rect=node.getBoundingClientRect();
        if(node.matches(':disabled,[aria-disabled=true]')||node.closest('[aria-hidden=true]')||style.visibility!=='visible'||!rect.width||!rect.height)return [];
        if(node.tagName==='A'&&!['flex','inline-flex','block','grid','inline-grid'].includes(style.display))return [];
        return [{name:(node.getAttribute('aria-label')||node.textContent?.trim())?.slice(0,95),tag:node.tagName,width:rect.width,height:rect.height,classes:node.className.toString().slice(0,150)}];
      });
      return {count:items.length,small:items.filter(item=>item.width<43.99||item.height<43.99)};
    });
    console.log(slug,JSON.stringify(result));
    expect(result.count).toBeGreaterThan(60);
    expect(result.small).toEqual([]);
    const crumb = page.getByRole('navigation', { name: 'مسار الصفحة' });
    const home = crumb.getByRole('link', { name: 'الرئيسية', exact: true });
    await expect(home).toHaveAttribute('href', '/');
    await home.focus();
    await expect(home).toBeFocused();
    expect(await home.evaluate(el => getComputedStyle(el).outlineStyle)).not.toBe('none');
    await expect(crumb.locator('[aria-current=page]')).toContainText((await page.getByRole('main').getByRole('heading', { level: 1 }).textContent())!.trim());
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  }
});

test('quiz attempt history is a full keyboard touch target without changing the recorded attempt', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/learn/frontend-backend-integration#reader-quiz');
  const submit = page.getByRole('button', { name: 'إرسال الإجابات', exact: true });
  await expect(submit).toBeEnabled();
  const option = page.locator('main label:has(input[type=radio])').first();
  expect((await option.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await option.click();
  await expect(option.locator('input')).toBeChecked();
  await submit.press('Enter');
  const history = page.getByText('عرض سجل المحاولات (1)', { exact: true });
  await expect(history).toBeVisible();
  expect((await history.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await history.press('Enter');
  await expect(history).toBeFocused();
  await expect(history.locator('..').getByRole('listitem')).toHaveCount(1);
  await history.press('Enter');
  await history.press('Enter');
  await expect(history.locator('..').getByRole('listitem')).toHaveCount(1);
});
