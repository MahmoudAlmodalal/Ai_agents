import {expect,test} from '@playwright/test';
import {MODEL_COMPARISON_LINKS} from '../src/data/modelComparisonResourceMeta';
import {matchModelComparisonResource} from '../src/utils/searchUtils';

const items=MODEL_COMPARISON_LINKS.map(item=>matchModelComparisonResource(item.filename)!);
const quoted=(name:string)=>'«'+name.toUpperCase()+'»،';

test('home recognizes exact public comparison materials while retaining favorite filter and search focus',async({page})=>{
  await page.setViewportSize({width:320,height:800});
  let downloads=0;page.on('download',()=>downloads++);
  const indexRequests:string[]=[];page.on('request',r=>{if(r.url().endsWith('/course-code-index.json'))indexRequests.push(r.url());});
  await page.goto('/');
  const searchToggle=page.getByRole('button',{name:'البحث',exact:true});
  // Native key presses do not wait for this hydration-disabled control.
  await expect(searchToggle).toBeEnabled();
  await searchToggle.press('Enter');
  await expect(searchToggle).toHaveAttribute('aria-expanded','true');
  const field=page.getByRole('searchbox',{name:'ابحث في المواضيع',exact:true});
  await expect(field).toBeFocused();
  const result=page.locator('#shared-resource-search-result');
  const region=page.getByRole('region',{name:'مادة مقارنة موديلات أصلية'});
  for(const item of items){
    await field.fill(quoted(item.filename));
    await expect(region).toContainText('مش نتيجة نموذج أو ملف مشروع');
    await expect(result).toHaveAttribute('href',item.href);
    await expect(result).toHaveAccessibleName('افتح '+item.title+': '+item.filename);
    await expect(page.locator('.filter-toolbar [aria-live=polite]')).toContainText('مادة مقارنة موديلات أصلية');
    await expect(page.locator('#topics article.topic-card')).toHaveCount(0);
    await expect(page.locator('#catalog-full-search-title')).toHaveCount(0);
  }
  const favorite=page.locator('.filter-toolbar').getByRole('button',{name:'المفضلة',exact:true,includeHidden:true});
  await favorite.press('Enter');await expect(favorite).toHaveAttribute('aria-pressed','true');
  await page.getByRole('button',{name:'ارجع لتعديل البحث',exact:true}).press('Enter');
  const item=items[0];
  await field.fill(item.path);await field.press('Enter');await expect(result).toBeFocused();
  await result.press('Enter');await expect(page).toHaveURL(item.href);
  await expect(page.locator('#draft-case-faq-baseline').locator('..')).toHaveAttribute('open','');
  await page.goBack();await expect(result).toBeFocused();
  await expect(favorite).toHaveAttribute('aria-pressed','true');
  await page.getByRole('button',{name:'ارجع لتعديل البحث',exact:true}).press('Enter');
  await expect(field).toHaveValue(item.path);
  expect(indexRequests).toEqual([]);
  await field.fill('/tmp/'+item.filename);await expect(result).toHaveCount(0);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
  expect(downloads).toBe(0);
});

for(const [route,label,role,name] of [
  ['/learn/missing-model-comparison','اسم الدرس أو رقمه','region','دور على الدرس اللي كنت بدك تفتحه'],
  ['/templates','ابحث باسم المرجع أو اختصاره أو اسم الملف','search','بحث القوالب المرجعية'],
] as const){
  test('public comparison file recovery recognizes exact archive paths on '+route,async({page})=>{
    await page.setViewportSize({width:320,height:800});
    let downloads=0;page.on('download',()=>downloads++);
    await page.goto(route);
    const field=page.getByRole('searchbox',{name:label});
    const region=page.getByRole(role,{name,exact:true});
    for(const item of items){
      await field.fill(item.path);
      const result=region.getByRole('link',{name:'افتح '+item.title+': '+item.filename,exact:true});
      await expect(result).toHaveAttribute('href',item.href);
      await expect(region.getByRole('status')).toContainText('مادة مقارنة موديلات أصلية');
      await expect(region.getByRole('status')).toContainText('بدون تنزيل تلقائي');
      await field.press('Enter');await expect(result).toBeFocused();
      await result.press('Enter');await expect(page).toHaveURL(item.href);
      const summary=page.locator(new URL(page.url()).hash);await expect(summary.locator('..')).toHaveAttribute('open','');
      await page.goBack();await expect(field).toHaveValue(item.path);await expect(result).toBeFocused();
      await field.fill(item.filename+'.bak');await expect(result).toHaveCount(0);
    }
    expect(downloads).toBe(0);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
  });
}

test('saved comparison material guidance remains honest offline, not an invented saved file',async({page,context})=>{
  await page.setViewportSize({width:320,height:800});
  await page.goto('/learn/screen-inventory');
  await expect.poll(()=>page.evaluate(()=>Boolean(navigator.serviceWorker?.controller)),{timeout:20000}).toBe(true);
  await page.getByRole('button',{name:'حفظ للمطالعة بدون إنترنت',exact:true}).press('Enter');
  await expect(page.getByRole('button',{name:'إزالة النسخة المحفوظة بدون إنترنت',exact:true})).toBeVisible({timeout:60000});
  await page.goto('/saved');
  const field=page.getByRole('searchbox',{name:'ابحث في الدروس المحفوظة'});
  const guide=page.getByRole('complementary',{name:'مادة مقارنة موديلات من فهرس المواد، مش نتيجة محفوظة'});
  const cards=page.getByRole('region',{name:'المحفوظات المحلية'}).getByRole('article');
  for(const item of items){
    await field.fill(quoted(item.filename));await expect(cards).toHaveCount(0);
    await expect(guide).toContainText(item.path);
    await expect(guide).toContainText('مش فحص لوجودها على جهازك');
    const link=guide.getByRole('link',{name:'افتح '+item.title+' على الموقع'});
    await expect(link).toHaveAttribute('href',item.href);
    await field.press('Enter');await expect(link).toBeFocused();
    await field.fill(item.path);await field.press('Enter');await expect(link).toBeFocused();
  }
  const item=items[1],link=guide.getByRole('link',{name:'افتح '+item.title+' على الموقع'});
  await context.setOffline(true);await expect(link).toHaveCount(0);
  await expect(guide).toContainText(item.path);await expect(guide).toContainText('تحتاج اتصالًا');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
  await context.setOffline(false);await expect(link).toBeFocused();
  await link.press('Enter');await expect(page).toHaveURL(item.href);
  await expect(page.locator('#model-trial-template').locator('..')).toHaveAttribute('open','');
  await page.goBack();await expect(field).toHaveValue(item.path);await expect(guide).toBeVisible();
  await field.fill('درس ٢٠');await expect(cards).toHaveCount(1);
});
