import {expect,test} from '@playwright/test';

for(const [query,filename,count] of [
  ['Dockerfile','frontend/Dockerfile',2],
  ['docs/TEST_RESULTS.md','docs/TEST_RESULTS.md',2],
] as const){
  test('native Back restores the exact output result: '+query,async({page})=>{
    await page.setViewportSize({width:320,height:800});
    const origin='/start#project-path';
    await page.goto(origin);
    const summary=page.locator('#project-group-index');
    if(await summary.locator('..').getAttribute('open')===null)await summary.press('Enter');
    const index=page.getByRole('navigation',{name:'فهرس مجموعات خارطة المشروع'});
    const field=index.getByRole('searchbox'),results=index.locator('a[data-project-output-match]');
    await field.fill(query);
    await expect(results).toHaveCount(count);
    const chosen=results.nth(1);
    await expect(chosen.locator(':scope > bdi')).toHaveText(filename);
    if(query==='Dockerfile')expect(await results.first().getAttribute('href')).toBe(await chosen.getAttribute('href'));
    const hash=(await chosen.getAttribute('href'))!;
    const target=page.locator(hash);
    const stored=await page.evaluate(()=>JSON.stringify({...localStorage,...sessionStorage}));
    await chosen.press('Enter');
    await expect(page).toHaveURL('/start'+hash);
    await expect(target).toBeFocused();
    await page.goBack();
    await expect(page).toHaveURL(origin);
    await expect(field).toHaveValue(query);
    await expect(chosen).toBeFocused({timeout:3000});
    await expect(results.first()).not.toBeFocused();
    await expect(summary.locator('..')).toHaveAttribute('open','');
    await page.goForward();
    await expect(page).toHaveURL('/start'+hash);
    await page.goBack();
    await expect(chosen).toBeFocused();
    await chosen.press('Escape');
    await expect(field).toBeFocused();
    await page.evaluate(()=>document.documentElement.style.fontSize='32px');
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    expect(await page.evaluate(()=>JSON.stringify({...localStorage,...sessionStorage}))).toBe(stored);
    expect(await page.evaluate(()=>JSON.stringify(history.state))).not.toContain(query);
  });
}

test('intervening navigation or a changed query discards an obsolete project output return',async({page})=>{
  await page.setViewportSize({width:320,height:800});
  const origin='/start#project-path';
  await page.goto(origin);
  const summary=page.locator('#project-group-index');
  if(await summary.locator('..').getAttribute('open')===null)await summary.press('Enter');
  const index=page.getByRole('navigation',{name:'فهرس مجموعات خارطة المشروع'}),field=index.getByRole('searchbox');
  await field.fill('Dockerfile');
  const results=index.locator('a[data-project-output-match]');
  await expect(results).toHaveCount(2);
  const selected=results.nth(1),hash=(await selected.getAttribute('href'))!;
  await selected.press('Enter');
  await expect(page.locator(hash)).toBeFocused();
  const group=page.locator(hash).locator('xpath=ancestor::article[1]');
  const unrelated=group.getByRole('link',{name:/ارجع لفهرس اختيار المجموعات من المجموعة/});
  await unrelated.press('Enter');
  await expect(page).toHaveURL('/start#project-group-index-results');
  await page.goBack();
  await expect(page).toHaveURL('/start'+hash);
  await page.goBack();
  await expect(page).toHaveURL(origin);
  await page.evaluate(()=>new Promise<void>(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve())))));
  await expect(selected).not.toBeFocused();
  await selected.press('Enter');
  await expect(page).toHaveURL('/start'+hash);
  await field.fill('README.md');
  await expect(results).toHaveCount(4);
  await page.goBack();
  await expect(page).toHaveURL(origin);
  await expect(field).toHaveValue('README.md');
  await page.evaluate(()=>new Promise<void>(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve())))));
  expect(await results.evaluateAll(links=>links.some(link=>document.activeElement===link))).toBe(false);
});
