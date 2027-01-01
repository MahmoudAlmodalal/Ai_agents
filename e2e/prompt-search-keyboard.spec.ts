import { expect, test } from '@playwright/test';

for (const display of ['قائمة مرقّمة', 'شبكة']) {
  test(`Enter moves from prompt search to the first ${display} result without opening it`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    await page.goto('/prompts');
    await page.getByRole('group', { name: 'طريقة العرض' }).getByRole('button', { name: display }).click();
    const search = page.getByRole('searchbox', { name: 'ابحث في البرومبتات' });
    await expect(search).toHaveAccessibleDescription(/Enter.*أول نتيجة/);
    await search.fill('٢٦');
    const result = page.locator('#prompt-catalog a[href^="/prompts/"]');
    await expect(result).toHaveCount(1);
    await expect(result).toHaveAttribute('href', '/prompts/prompt-31-frontend-phased-implementation-plan');
    await search.press('Enter');
    await expect(page).toHaveURL('/prompts');
    await expect(result).toBeFocused();
    await expect(result).toBeInViewport();
    await expect(result).toHaveAttribute('aria-keyshortcuts','Escape');
    await page.keyboard.down('Escape');
    try{
      await expect(search).toBeFocused();
      await expect(search).toHaveValue('٢٦');
      await page.keyboard.down('Escape');
      await expect(search).toHaveValue('٢٦');
    } finally {await page.keyboard.up('Escape');}
    await expect(search).toBeInViewport();
    await expect(page).toHaveURL('/prompts');
    await search.press('Enter');
    await expect(result).toBeFocused();
    await result.press('Enter');
    await expect(page).toHaveURL('/prompts/prompt-31-frontend-phased-implementation-plan');
  });
}

test('Enter offers a suggestion without applying it, and Escape returns to the exact query', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/prompts');
  const search = page.getByRole('searchbox', { name: 'ابحث في البرومبتات' });
  await search.fill('عبارة غير موجودة zzyxx');
  await expect(page.getByRole('heading', { name: 'لا توجد نتائج مطابقة' })).toBeVisible();
  const suggestion = page.getByRole('group', { name: 'أمثلة للبحث في البرومبتات' }).getByRole('button').first();
  await page.keyboard.down('Enter');
  await expect(suggestion).toBeFocused();
  await page.keyboard.down('Enter');
  await page.keyboard.up('Enter');
  await expect(search).toHaveValue('عبارة غير موجودة zzyxx');
  await expect(suggestion).toBeFocused();
  await page.keyboard.down('Escape');
  try {
    await expect(search).toBeFocused();
    await expect(search).toHaveValue('عبارة غير موجودة zzyxx');
    await page.keyboard.down('Escape');
    await expect(search).toHaveValue('عبارة غير موجودة zzyxx');
  } finally { await page.keyboard.up('Escape'); }
  await page.keyboard.press('Enter');
  await expect(suggestion).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(search).toBeFocused();
  await expect(search).toHaveValue('٢٦');
  await expect(page.locator('#prompt-catalog a[href^="/prompts/"]')).toHaveCount(1);
  await expect(page).toHaveURL('/prompts');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('the prompt search field has a touch-sized clear action that keeps filters and display', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/prompts');
  const search = page.getByRole('searchbox', { name: 'ابحث في البرومبتات' });
  const clear = page.getByRole('button', { name: 'امسح عبارة البحث', exact: true });
  const operation = page.getByRole('combobox', { name: 'صفِّ حسب نوع العملية' });
  const topic = page.getByRole('combobox', { name: 'صفِّ حسب توفر الموضوع المرتبط' });
  const grid = page.getByRole('group', { name: 'طريقة العرض' }).getByRole('button', { name: 'شبكة' });
  await expect(clear).toHaveCount(0);
  await operation.selectOption('توليد مخطط');
  await topic.selectOption('available');
  await grid.press('Enter');
  const links = page.locator('#prompt-catalog a[href^="/prompts/"]');
  const ids = () => links.evaluateAll(items => items.map(item => item.getAttribute('href')));
  const filtered = await ids();
  expect(filtered.length).toBeGreaterThan(0);
  await search.fill('SRS');
  expect((await clear.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await expect(clear).toHaveAccessibleDescription(/بيترك الفلاتر وطريقة العرض/);
  await page.keyboard.press('Tab');
  await expect(clear).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(search).toBeFocused();
  await expect(search).toHaveValue('');
  await expect(clear).toHaveCount(0);
  await expect(operation).toHaveValue('توليد مخطط');
  await expect(topic).toHaveValue('available');
  await expect(grid).toHaveAttribute('aria-pressed', 'true');
  expect(await ids()).toEqual(filtered);
  await expect(page).toHaveURL('/prompts');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('Escape from a supporting card, document result and query actions preserves the real filters until a fresh Escape',async({page})=>{
  await page.setViewportSize({width:320,height:800});
  await page.goto('/prompts');
  const search=page.getByRole('searchbox',{name:'ابحث في البرومبتات'});
  const source=page.getByRole('combobox',{name:'صفِّ حسب نوع المصدر'});
  const role=page.getByRole('combobox',{name:'دور الوثيقة في البرومبت'});
  const grid=page.getByRole('button',{name:'شبكة',exact:true});
  const links=page.locator('#prompt-catalog a[href^="/prompts/"]');
  const currentUrl=page.url();
  const initialHistory=await page.evaluate(()=>history.length);
  async function returnFrom(control:import('@playwright/test').Locator,query:string){
    await expect(control).toHaveAttribute('aria-keyshortcuts','Escape');
    await control.focus();
    await page.keyboard.down('Escape');
    try{
      await expect(search).toBeFocused();
      await expect(search).toHaveValue(query);
      await page.keyboard.down('Escape');
      await expect(search).toHaveValue(query);
    } finally{await page.keyboard.up('Escape');}
    await expect(search).toBeInViewport();
    await expect(page).toHaveURL(currentUrl);
    expect(await page.evaluate(()=>history.length)).toBe(initialHistory);
  }
  await grid.press('Enter');
  await source.selectOption('all');
  await search.fill('docs/PRD.md');
  await role.selectOption('output');
  await expect(links).toHaveCount(1);
  await returnFrom(links.first(),'docs/PRD.md');
  await expect(role).toHaveValue('output');
  await returnFrom(page.getByRole('button',{name:'ارجع لعبارة البحث',exact:true}),'docs/PRD.md');
  await returnFrom(page.getByRole('button',{name:'امسح عبارة البحث',exact:true}),'docs/PRD.md');
  await expect(role).toHaveValue('output');
  await expect(grid).toHaveAttribute('aria-pressed','true');
  await search.press('Escape');
  await expect(search).toHaveValue('');
  await expect(role).toHaveCount(0);
  await source.selectOption('cheatsheet-core');
  await expect(links.first()).toBeVisible();
  const supporting=links.first();
  await search.fill('SRS');
  await expect(links.first()).toBeVisible();
  await returnFrom(supporting,'SRS');
  await expect(source).toHaveValue('cheatsheet-core');
  await search.press('Escape');
  await expect(search).toHaveValue('');
  await expect(source).toHaveValue('cheatsheet-core');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
});

test('prompt catalogue composition-signalled shortcuts preserve text, results and suggestion focus',async({page})=>{
  await page.setViewportSize({width:320,height:800});
  await page.goto('/prompts');
  const search=page.getByRole('searchbox',{name:'ابحث في البرومبتات'});
  const grid=page.getByRole('group',{name:'طريقة العرض'}).getByRole('button',{name:'شبكة'});
  await grid.press('Enter');
  await search.fill('٢٦');
  const result=page.locator('#prompt-catalog a[href^="/prompts/"]');
  await expect(result).toHaveCount(1);
  const url=page.url();
  async function compositionKey(node:typeof search,key:string,repeat=false){
    const observation=await node.evaluate((element,{key,repeat})=>{
      const event=new KeyboardEvent('keydown',{key,keyCode:229,isComposing:false,bubbles:true,cancelable:true,repeat});
      return {keyCode:event.keyCode,isComposing:event.isComposing,accepted:element.dispatchEvent(event)};
    },{key,repeat});
    expect(observation).toEqual({keyCode:229,isComposing:false,accepted:true});
  }
  await expect(search).toBeFocused();
  await compositionKey(search,'Enter');await expect(search).toBeFocused();
  await compositionKey(search,'Escape');await expect(search).toHaveValue('٢٦');
  await search.press('Enter');await expect(result).toBeFocused();
  await compositionKey(result,'Enter',true);await expect(result).toBeFocused();
  await compositionKey(result,'Escape');await expect(result).toBeFocused();
  await result.press('Escape');await expect(search).toBeFocused();
  await expect(search).toHaveValue('٢٦');
  await search.fill('عبارة غير موجودة zzyxx');
  const suggestion=page.getByRole('group',{name:'أمثلة للبحث في البرومبتات'}).getByRole('button').first();
  await search.press('Enter');await expect(suggestion).toBeFocused();
  await compositionKey(suggestion,'Enter',true);await expect(suggestion).toBeFocused();
  await compositionKey(suggestion,'Escape');await expect(suggestion).toBeFocused();
  await expect(search).toHaveValue('عبارة غير موجودة zzyxx');
  await expect(page).toHaveURL(url);
  await suggestion.press('Escape');await expect(search).toBeFocused();
  await search.press('Escape');await expect(search).toHaveValue('');
  await expect(grid).toHaveAttribute('aria-pressed','true');
  await page.evaluate(()=>document.documentElement.style.fontSize='32px');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
});
