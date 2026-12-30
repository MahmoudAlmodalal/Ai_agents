import {expect,test,type Page} from '@playwright/test';

const route='/learn/react-components-state';
const origin=route+'#react-listener-cleanup-proof';
const phrase='Mutable_Cursor_lab.py';
const directory='/learn/examples#example-directory-search';

function controls(page:Page){
  const outer=page.locator('#reader-example-index').locator('..');
  const summary=outer.getByText('ابحث ضمن أمثلة هذا الدرس',{exact:true});
  const field=outer.getByRole('searchbox',{name:'عنوان المثال أو اسم الكود'});
  const link=outer.getByRole('link',{name:'ابحث في جميع أمثلة المسار عند الاتصال',exact:true});
  return {outer,summary,field,link};
}
async function searchAndLeave(page:Page,entryKeysAvailable:boolean){
  if(!entryKeysAvailable)await page.addInitScript(()=>Object.defineProperty(window,'navigation',{configurable:true,value:undefined}));
  await page.setViewportSize({width:320,height:800});
  await page.goto(origin);
  const {outer,summary,field,link}=controls(page);
  if(await outer.getAttribute('open')===null)await page.locator('#reader-example-index').press('Enter');
  await summary.press('Enter');
  await field.fill(phrase);
  await expect(link).toHaveAttribute('href',directory);
  await link.press('Enter');
  await expect(page).toHaveURL(directory);
}
for(const entryKeysAvailable of [true,false]){
  test('fresh reader visit does not restore an abandoned no-match query with keys '+entryKeysAvailable,async({page})=>{
    await searchAndLeave(page,entryKeysAvailable);
    const global=page.getByRole('search',{name:'بحث أمثلة وأقسام الشرح'});
    await global.getByRole('searchbox').fill('listener_cleanup_lab.mjs');
    const exact=global.locator('a[data-example-result="react-components-state#react-listener-cleanup-proof"]');
    await expect(exact).toBeVisible();
    await exact.press('Enter');
    await expect(page).toHaveURL(origin);
    const field=page.locator('#reader-example-quick-query');
    await expect(field).toBeAttached();
    await expect(field).toHaveValue('');
    await expect(page.locator('[data-directory-scope="course"]')).toHaveCount(0);
    expect(await page.evaluate(()=>JSON.stringify([history.state,{...localStorage},{...sessionStorage}]))).not.toContain(phrase);
  });
  test('native Back restores the exact no-match directory action with keys '+entryKeysAvailable,async({page})=>{
    await searchAndLeave(page,entryKeysAvailable);
    await page.goBack();
    await expect(page).toHaveURL(origin);
    const {field,link}=controls(page);
    await expect(field).toHaveValue(phrase);
    await expect(link).toBeFocused();
    await expect(link).toBeInViewport();
    await page.evaluate(()=>document.documentElement.style.fontSize='32px');
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    expect(await page.evaluate(()=>JSON.stringify([history.state,{...localStorage},{...sessionStorage}]))).not.toContain(phrase);
  });
}
