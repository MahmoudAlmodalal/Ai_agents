import {expect,test} from '@playwright/test';

const route='/learn/production/18#release-code-rollback';
const title='ننشر النسخة ولا نوقف؟';

test('release references pause offline while in-page decision worksheet remains available',async({page,context})=>{
  await page.setViewportSize({width:320,height:800});
  await page.goto(route);
  const region=page.getByRole('region',{name:title,exact:true});
  await expect(region.getByRole('searchbox',{name:'ابحث في أمثلة قرار الإصدار'})).toBeVisible();
  await page.evaluate(()=>new Promise<void>(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))));
  const summary=region.locator('#release-code-rollback');
  if(await summary.locator('..').getAttribute('open')===null)await summary.press('Enter');
  const reference=region.getByRole('link',{name:'اقرأ تعريف الرجوع عن إصدار الكود',exact:true});
  await expect(reference).toHaveAttribute('href','/glossary#term-code-rollback');
  const refs=region.locator('a[data-release-reference]');
  await expect(refs).toHaveCount(18);
  const destinations=await refs.evaluateAll(links=>links.map(link=>[link.getAttribute('data-release-reference'),link.getAttribute('href')]));
  expect(new Set(destinations.map(([key])=>key)).size).toBe(18);
  await context.setOffline(true);
  await page.evaluate(()=>{Object.defineProperty(navigator,'onLine',{configurable:true,value:false});window.dispatchEvent(new Event('offline'));});
  await expect(reference).toHaveAttribute('aria-disabled','true',{timeout:1500});
  await expect(region.locator('[data-release-reference][aria-disabled="true"]:not([href])')).toHaveCount(18);
  await expect(region.locator('#release-reference-status')).toContainText('بدون اتصال');
  await reference.press('Enter');
  await expect(page).toHaveURL(route);
  await expect(reference).toBeFocused();
  await expect(summary.locator('..')).toHaveAttribute('open','');
  await expect(region.getByRole('link',{name:'جرّب مختبر SQLite لتوافق القراءة والرجوع',exact:true})).toHaveAttribute('href',/^#/);
  await context.setOffline(false);
  await page.evaluate(()=>{Object.defineProperty(navigator,'onLine',{configurable:true,value:true});window.dispatchEvent(new Event('online'));});
  await expect(region.locator('[data-release-reference][href]:not([aria-disabled])')).toHaveCount(18);
  expect(await refs.evaluateAll(links=>links.map(link=>[link.getAttribute('data-release-reference'),link.getAttribute('href')]))).toEqual(destinations);
  await expect(reference).toHaveAttribute('href','/glossary#term-code-rollback');
  await expect(reference).toBeFocused();
  await page.evaluate(()=>document.documentElement.style.fontSize='32px');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
});

test('release Back restores open cases and exact opener even when destination is shared; fresh reload clears',async({page})=>{
  await page.setViewportSize({width:320,height:800});
  await page.goto(route);
  const region=page.getByRole('region',{name:title,exact:true});
  await expect(region.getByRole('searchbox',{name:'ابحث في أمثلة قرار الإصدار'})).toBeVisible();
  await page.evaluate(()=>new Promise<void>(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))));
  const summary=region.locator('#release-code-rollback');
  if(await summary.locator('..').getAttribute('open')===null)await summary.press('Enter');
  const second=region.locator('a[href="/learn/backend-database-deployment#compatible-column-rename"]').nth(1);
  const first=region.locator('a[href="/learn/backend-database-deployment#compatible-column-rename"]').nth(0);
  const parent=second.locator('xpath=ancestor::details[1]');
  if(await parent.getAttribute('open')===null)await parent.locator(':scope > summary').press('Enter');
  await expect(second).toHaveAccessibleName('شوف كيف نختبر توافق النسختين وقت تغيير عمود');
  await second.press('Enter');
  await expect(page).toHaveURL('/learn/backend-database-deployment#compatible-column-rename');
  await page.goBack();
  await expect(page).toHaveURL(route);
  await expect(second).toBeFocused();
  await expect(first).not.toBeFocused();
  await expect(summary.locator('..')).toHaveAttribute('open','');
  await expect(parent).toHaveAttribute('open','');
  const glossary=region.getByRole('link',{name:'اقرأ تعريف الرجوع عن إصدار الكود',exact:true});
  await glossary.press('Enter');
  await expect(page).toHaveURL('/glossary#term-code-rollback');
  await page.goBack();
  await expect(page).toHaveURL(route);
  await expect(glossary).toBeFocused();
  await expect(parent).toHaveAttribute('open','');
  await page.reload();
  await expect(parent).not.toHaveAttribute('open','');
});

test('release all eighteen written references keep native anchors without JavaScript',async({browser,baseURL})=>{
  const context=await browser.newContext({baseURL,javaScriptEnabled:false,viewport:{width:320,height:800}});
  try{
    const page=await context.newPage();
    await page.goto(route);
    const region=page.getByRole('region',{name:title,exact:true});
    const references=region.locator('a[data-release-reference]');
    await expect(references).toHaveCount(18);
    expect(await references.evaluateAll(links=>new Set(links.map(link=>link.getAttribute('data-release-reference'))).size)).toBe(18);
    expect(await references.evaluateAll(links=>links.every(link=>link.getAttribute('href')?.startsWith('/')&&!link.hasAttribute('aria-disabled')))).toBe(true);
    const summary=region.locator('#release-code-rollback');
    if(await summary.locator('..').getAttribute('open')===null)await summary.press('Enter');
    await region.getByRole('link',{name:'اقرأ تعريف الرجوع عن إصدار الكود',exact:true}).press('Enter');
    await expect(page).toHaveURL('/glossary#term-code-rollback');
    await expect(page.locator('#term-code-rollback')).toBeFocused();
  }finally{await context.close();}
});

test('explicit same-track reference back to the same release URL is a fresh visit, not browser Back',async({page})=>{
  const source='/learn/production/18#release-exercise-excluded-journey';
  await page.setViewportSize({width:320,height:800});
  await page.goto(source);
  const region=page.getByRole('region',{name:title,exact:true});
  await expect(region.locator('#release-reference-status')).toContainText('الرجوع بزر المتصفح');
  const excluded=region.locator('#release-exercise-excluded-journey').locator('..').locator('details');
  await excluded.locator(':scope > summary').press('Enter');
  await expect(excluded).toHaveAttribute('open','');
  const other=region.locator('#release-code-rollback').locator('..');
  await other.locator(':scope > summary').press('Enter');
  await expect(other).toHaveAttribute('open','');
  const reference=region.locator('[data-release-reference="excluded-qa"]');
  await reference.press('Enter');
  await expect(page).toHaveURL('/learn/production/15#qa-proof-test-not-run');
  await expect(page.getByRole('button',{name:'وضع القراءة بدون تصحيح',exact:true})).toBeVisible();
  await page.evaluate(()=>new Promise<void>(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))));
  const qa=page.locator('#qa-proof-test-not-run').locator('..');
  if(await qa.getAttribute('open')===null)await qa.locator(':scope > summary').press('Enter');
  await expect(qa).toHaveAttribute('open','');
  await qa.getByRole('link',{name:'طبّق نتيجة الاختبار المستبعَد على قرار الإصدار',exact:true}).press('Enter',{timeout:7000});
  await expect(page).toHaveURL(source);
  await expect(region.locator('#release-reference-status')).toContainText('الرجوع بزر المتصفح');
  await expect(excluded).not.toHaveAttribute('open','');
  await expect(other).not.toHaveAttribute('open','');
  await expect(region.locator('#release-exercise-excluded-journey')).toBeFocused();
});
