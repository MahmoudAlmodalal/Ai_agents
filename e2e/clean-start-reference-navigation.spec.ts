import {expect,test} from '@playwright/test';

const route='/learn/production/17';
const title='هل يشتغل المشروع على جهاز زميلك؟';
const partialTitle='جرّب كيف يخفي حفظ السجل رمز خروج فاشل';
const digestTitle='جرّب التحقق من بصمة مرجع مستقل';

test('clean start pauses cross-route references offline without pausing the worksheet',async({page,context})=>{
  await page.setViewportSize({width:320,height:800});
  await page.goto(route);
  const region=page.getByRole('region',{name:title,exact:true});
  await expect(region.locator('#clean-start-reference-status')).toContainText('الرجوع بزر المتصفح');
  const summary=region.locator('#clean-start-stale-build');
  await summary.press('Enter');
  const build=summary.locator('..');
  await expect(build).toHaveAttribute('open','');
  const ref=build.getByRole('link',{name:partialTitle,exact:true});
  await expect(ref).toHaveAttribute('href','/learn/full-stack-journey-testing#test-pipeline-status-proof');
  await context.setOffline(true);
  await page.evaluate(()=>{Object.defineProperty(navigator,'onLine',{configurable:true,value:false});window.dispatchEvent(new Event('offline'));});
  await expect(ref).toHaveAttribute('aria-disabled','true',{timeout:1500});
  expect(await ref.getAttribute('href')).toBeNull();
  await expect(region.locator('a[data-clean-start-reference][aria-disabled="true"]:not([href])')).toHaveCount(11);
  await expect(region.locator('#clean-start-reference-status')).toContainText('بدون اتصال');
  await ref.press('Enter');
  await expect(ref).toBeFocused();
  await expect(page).toHaveURL(route);
  await expect(build).toHaveAttribute('open','');
  await build.getByRole('link',{name:'افتح قالب توثيق البناء الجزئي',exact:true}).press('Enter');
  await expect(page).toHaveURL(route+'#clean-start-worksheet');
  const field=region.getByRole('textbox',{name:'قالب Markdown'});
  await expect(field).toBeVisible();
  await expect(field).not.toHaveValue(/index\.html|app\.js|بناء B فشل/);
  await expect(region.getByRole('link',{name:'تنزيل القالب: local-deployment.md'})).toHaveAttribute('href',/^data:text\/plain/);
  await context.setOffline(false);
  await page.evaluate(()=>{Object.defineProperty(navigator,'onLine',{configurable:true,value:true});window.dispatchEvent(new Event('online'));});
  await expect(region.locator('a[data-clean-start-reference][href]:not([aria-disabled])')).toHaveCount(11);
  await expect(ref).toHaveAttribute('href','/learn/full-stack-journey-testing#test-pipeline-status-proof');
  await page.evaluate(()=>document.documentElement.style.fontSize='32px');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
});

test('clean start Back restores only previously opened disclosures and exact reference',async({page})=>{
  await page.setViewportSize({width:320,height:800});
  await page.goto(route);
  const region=page.getByRole('region',{name:title,exact:true});
  await expect(region.locator('#clean-start-reference-status')).toContainText('الرجوع بزر المتصفح');
  const build=region.locator('#clean-start-stale-build').locator('..');
  const image=region.locator('#clean-start-image-digest').locator('..');
  const other=region.locator('#clean-start-fresh-install').locator('..');
  await build.locator(':scope > summary').press('Enter');
  await image.locator(':scope > summary').press('Enter');
  await expect(build).toHaveAttribute('open','');
  await expect(image).toHaveAttribute('open','');
  const ref=build.getByRole('link',{name:digestTitle,exact:true});
  await ref.press('Enter');
  await expect(page).toHaveURL('/learn/project-handoff-package#handoff-independent-digest-proof');
  await page.goBack();
  await expect(page).toHaveURL(route);
  await expect(ref).toBeFocused({timeout:2000});
  await expect(build).toHaveAttribute('open','');
  await expect(image).toHaveAttribute('open','');
  await expect(other).not.toHaveAttribute('open','');
  // A second link to a different destination must restore its own opener.
  const pipeline=build.getByRole('link',{name:partialTitle,exact:true});
  await pipeline.press('Enter');
  await expect(page).toHaveURL('/learn/full-stack-journey-testing#test-pipeline-status-proof');
  await page.goBack();
  await expect(page).toHaveURL(route);
  await expect(pipeline).toBeFocused();
  await expect(build).toHaveAttribute('open','');
  await page.reload();
  await expect(build).not.toHaveAttribute('open','');
  await expect(image).not.toHaveAttribute('open','');
});

test('clean start references retain native destinations and local worksheet without scripts',async({browser,baseURL})=>{
  const context=await browser.newContext({baseURL,javaScriptEnabled:false,viewport:{width:320,height:800}});
  try{
    const page=await context.newPage();
    await page.goto(route);
    const region=page.getByRole('region',{name:title,exact:true});
    const refs=region.locator('a[data-clean-start-reference]');
    await expect(refs).toHaveCount(11);
    expect(await refs.evaluateAll(items=>new Set(items.map(link=>link.getAttribute('data-clean-start-reference'))).size)).toBe(11);
    expect(await refs.evaluateAll(items=>items.every(link=>(link.getAttribute('href')?.startsWith('/')||link.getAttribute('href')?.startsWith('https://'))&&!link.hasAttribute('aria-disabled')))).toBe(true);
    const build=region.locator('#clean-start-stale-build').locator('..');
    await build.locator(':scope > summary').press('Enter');
    await build.getByRole('link',{name:digestTitle,exact:true}).press('Enter');
    await expect(page).toHaveURL('/learn/project-handoff-package#handoff-independent-digest-proof');
    await expect(page.locator('#handoff-independent-digest-proof')).toBeFocused();
  }finally{await context.close();}
});
