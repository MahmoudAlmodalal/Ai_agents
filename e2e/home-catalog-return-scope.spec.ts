import {expect,test} from '@playwright/test';

for(const entryKeysAvailable of [true,false]){
  test('fresh home catalog starts clean after genuine Back; entry keys '+entryKeysAvailable,async({page})=>{
    if(!entryKeysAvailable)await page.addInitScript(()=>Object.defineProperty(window,'navigation',{configurable:true,value:undefined}));
    await page.setViewportSize({width:320,height:820});
    await page.goto('/');
    const searchButton=page.getByRole('button',{name:'البحث',exact:true});
    await expect(searchButton).toBeEnabled();
    const filter=page.getByRole('group',{name:'تصفية حسب قسم الموضوع'}).getByRole('button',{name:/^الواجهات والفرونت إند/});
    await filter.press('Enter');
    await expect(filter).toHaveAttribute('aria-pressed','true');
    await searchButton.press('Enter');
    const field=page.getByRole('searchbox',{name:'ابحث في المواضيع',exact:true});
    const query='درس ٣١';
    await field.fill(query);
    const cards=page.locator('#topics article.topic-card');
    const link=page.locator('[data-catalog-result="react-components-state:title"]');
    await expect(cards).toHaveCount(1);
    await page.evaluate(()=>Object.defineProperty(window,'__homeNavigationFixture',{value:true}));
    await link.press('Enter');
    await expect(page).toHaveURL('/learn/react-components-state');
    await page.goBack();
    await expect(page).toHaveURL('/');
    await expect(link).toBeFocused();
    await expect(cards).toHaveCount(1);
    await expect(filter).toHaveAttribute('aria-pressed','true');
    await searchButton.press('Enter');
    await expect(field).toHaveValue(query);
    await link.press('Enter');
    await expect(page).toHaveURL('/learn/react-components-state');
    await page.getByRole('link',{name:'Ai_agents — الصفحة الرئيسية',exact:true}).press('Enter');
    await expect(page).toHaveURL('/');
    expect(await page.evaluate(()=>Boolean((window as Window & {__homeNavigationFixture?:boolean}).__homeNavigationFixture))).toBe(true);
    await expect(searchButton).toBeEnabled();
    await searchButton.press('Enter');
    await expect(field).toHaveValue('');
    await expect(filter).toHaveAttribute('aria-pressed','false');
    await expect(cards).toHaveCount(9);
    const stores=await page.evaluate(()=>JSON.stringify([history.state,{...localStorage},{...sessionStorage}]));
    expect(stores).not.toContain(query);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
  });
}

test('shared search starts from its URL but Back restores the later local query and exact link',async({page})=>{
  await page.setViewportSize({width:1280,height:900});
  const from='/#topic-search=user-flow';
  await page.goto(from);
  const field=page.getByRole('searchbox',{name:'ابحث في المواضيع',exact:true});
  await expect(field).toBeEnabled();
  await expect(field).toHaveValue('user-flow');
  await field.fill('درس ٣١');
  const link=page.locator('[data-catalog-result="react-components-state:title"]');
  await expect(page.locator('#topics article.topic-card')).toHaveCount(1);
  await link.press('Enter');
  await expect(page).toHaveURL('/learn/react-components-state');
  await page.goBack();
  await expect(page).toHaveURL(from);
  await expect(field).toHaveValue('درس ٣١');
  await expect(link).toBeFocused();
  await page.reload();
  await expect(field).toBeEnabled();
  await expect(field).toHaveValue('user-flow');
  await expect(link).toHaveCount(0);
});
