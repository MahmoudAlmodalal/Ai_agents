import {expect,test} from '@playwright/test';

for(const [query,hash,label] of [
  ['جرد الشاشات','#reference-screen-inventory',/Screens Inventory CSV\/Markdown/],
  ['docs/TEST_RESULTS.md','#starter-test-results',/افتح مسودة المشروع/],
  ['DESIGN.md','#starter-design-evidence',/افتح مسودة أدلة التصميم/],
] as const){
  test('native template Back restores exact searched link: '+hash,async({page})=>{
    await page.setViewportSize({width:320,height:800});
    await page.goto('/templates');
    const finder=page.getByRole('search',{name:'بحث القوالب المرجعية'});
    const input=finder.getByRole('searchbox');
    await input.fill(query);
    const result=finder.getByRole('link',{name:label});
    await expect(result).toHaveAttribute('href',hash);
    const before=await page.evaluate(()=>JSON.stringify({...localStorage,...sessionStorage}));
    let downloads=0;
    page.on('download',()=>downloads++);
    await result.press('Enter');
    await expect(page).toHaveURL('/templates'+hash);
    await expect(page.locator(hash)).toBeFocused();
    await page.goBack();
    await expect(page).toHaveURL('/templates');
    await expect(input).toHaveValue(query);
    await expect(result).toBeFocused({timeout:3000});
    await expect(result).toBeInViewport();
    await page.goForward();
    await expect(page).toHaveURL('/templates'+hash);
    await page.goBack();
    await expect(result).toBeFocused();
    await result.press('Escape');
    await expect(input).toBeFocused();
    await expect(input).toHaveValue(query);
    expect(downloads).toBe(0);
    await page.evaluate(()=>document.documentElement.style.fontSize='32px');
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    expect(await page.evaluate(()=>JSON.stringify({...localStorage,...sessionStorage}))).toBe(before);
    expect(await page.evaluate(()=>JSON.stringify(history.state))).not.toContain(query);
  });
}

test('suggestion undo survives a local round trip; unrelated navigation clears old focus intent',async({page})=>{
  await page.setViewportSize({width:320,height:800});
  await page.goto('/templates');
  const finder=page.getByRole('search',{name:'بحث القوالب المرجعية'}),field=finder.getByRole('searchbox');
  const original='private synthetic no-match-987';
  await field.fill(original);
  await finder.getByRole('button',{name:'جرد الشاشات',exact:true}).press('Enter');
  await expect(field).toHaveValue('جرد الشاشات');
  const selected=finder.getByRole('link',{name:/Screens Inventory CSV\/Markdown/});
  const undo=finder.getByRole('button',{name:'استرجع بحثك قبل الاقتراح'});
  await expect(undo).toBeVisible();
  await selected.press('Enter');
  await expect(page).toHaveURL('/templates#reference-screen-inventory');
  await page.goBack();
  await expect(selected).toBeFocused();
  await expect(undo).toBeVisible();
  await undo.press('Enter');
  await expect(field).toHaveValue(original);
  await expect(field).toBeFocused();
  await field.fill('جرد الشاشات');
  await selected.press('Enter');
  await expect(page).toHaveURL('/templates#reference-screen-inventory');
  await page.locator('#reference-screen-inventory').getByRole('link',{name:'ارجع لفهرس القوالب'}).press('Enter');
  await expect(page).toHaveURL('/templates#reference-template-finder-title');
  await page.goBack();
  await expect(page).toHaveURL('/templates#reference-screen-inventory');
  await page.goBack();
  await expect(page).toHaveURL('/templates');
  await page.evaluate(()=>new Promise<void>(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve())))));
  await expect(selected).not.toBeFocused();
  expect(await page.evaluate(()=>JSON.stringify([history.state,{...localStorage},{...sessionStorage}]))).not.toContain(original);
});
