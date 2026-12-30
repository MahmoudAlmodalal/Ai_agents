import {expect,test} from '@playwright/test';

const first='/prompts/prompt-22-stitch-mcp-connection-verification';
const query='برومبت ٢٢';

for(const returnLink of ['ارجع لقائمة البرومبتات','العودة إلى مكتبة البرومبتات']){
  test('a different prompt opens a fresh catalog rather than an obsolete filtered result: '+returnLink,async({page})=>{
    await page.setViewportSize({width:320,height:800});
    await page.goto('/prompts');
    const search=page.getByRole('searchbox',{name:'ابحث في البرومبتات'});
    const operation=page.getByRole('combobox',{name:'صفِّ حسب نوع العملية'});
    const grid=page.getByRole('button',{name:'شبكة',exact:true});
    await expect(search).toBeVisible();
    await search.fill(query);
    await operation.selectOption('تحليل فقط');
    await grid.press('Enter');
    const result=page.locator('#prompt-catalog a[href="'+first+'"]');
    await expect(result).toHaveCount(1);
    await result.press('Enter');
    await expect(page).toHaveURL(first);
    const next=page.getByRole('link',{name:/الخطوة التالية في المسار/});
    const destination=(await next.getAttribute('href'))!;
    expect(destination).not.toBe(first);
    await next.press('Enter');
    await expect(page).toHaveURL(destination);
    await page.getByRole('link',{name:returnLink,exact:true}).press('Enter');
    await expect(page).toHaveURL(returnLink.startsWith('ارجع')?'/prompts#prompt-catalog':'/prompts');
    await expect(search).toBeVisible();
    await expect(search).toHaveValue('');
    await expect(operation).toHaveValue('all');
    await expect(grid).toHaveAttribute('aria-pressed','false');
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    expect(await page.evaluate(()=>JSON.stringify([history.state,{...localStorage},{...sessionStorage}]))).not.toContain(query);
  });
}

test('the prompt header returns to its own result, but the global mobile navigation opens a fresh catalog',async({page})=>{
  await page.setViewportSize({width:320,height:800});
  await page.goto('/prompts');
  const search=page.getByRole('searchbox',{name:'ابحث في البرومبتات'});
  const result=page.locator('#prompt-catalog a[href="'+first+'"]');
  await search.fill(query);
  await search.press('Enter');
  await expect(result).toBeFocused();
  await result.press('Enter');
  await expect(page).toHaveURL(first);
  await page.getByRole('link',{name:'العودة إلى مكتبة البرومبتات',exact:true}).press('Enter');
  await expect(search).toHaveValue(query);
  await expect(result).toBeFocused();
  await result.press('Enter');
  await expect(page).toHaveURL(first);
  await page.getByRole('button',{name:'فتح قائمة التنقل الرئيسية'}).press('Enter');
  const drawer=page.getByRole('dialog',{name:'قائمة التنقل الجانبية'});
  await expect(drawer).toBeVisible();
  await drawer.getByRole('link',{name:/مكتبة البرومبتات/}).press('Enter');
  await expect(page).toHaveURL('/prompts');
  await expect(search).toHaveValue('');
  await expect(search).toBeVisible();
  await expect(page.getByRole('combobox',{name:'صفِّ حسب نوع العملية'})).toHaveValue('all');
  await page.evaluate(()=>document.documentElement.style.fontSize='32px');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
});

for(const entryKeysAvailable of [true,false]){
test('native Back from a neighboring prompt through the original detail preserves only the original result, entry keys '+entryKeysAvailable,async({page})=>{
  if(!entryKeysAvailable)await page.addInitScript(()=>{
    Object.defineProperty(window,'navigation',{value:undefined,configurable:true});
  });
  await page.setViewportSize({width:320,height:800});
  await page.goto('/prompts#prompt-catalog');
  const search=page.getByRole('searchbox',{name:'ابحث في البرومبتات'});
  const result=page.locator('#prompt-catalog a[href="'+first+'"]');
  await search.fill(query);
  await search.press('Enter');
  await expect(result).toBeFocused();
  await result.press('Enter');
  await expect(page).toHaveURL(first);
  const next=page.getByRole('link',{name:/الخطوة التالية في المسار/});
  const destination=(await next.getAttribute('href'))!;
  await next.press('Enter');
  await expect(page).toHaveURL(destination);
  await page.goBack();
  await expect(page).toHaveURL(first);
  await page.goBack();
  await expect(page).toHaveURL('/prompts#prompt-catalog');
  await expect(search).toHaveValue(query);
  await expect(result).toBeFocused();
  await expect(result).toBeInViewport();
  expect(await page.evaluate(()=>JSON.stringify([history.state,{...localStorage},{...sessionStorage}]))).not.toContain(query);
});
}
