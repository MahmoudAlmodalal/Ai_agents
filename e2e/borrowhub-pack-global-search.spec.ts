import {expect,test} from '@playwright/test';
import {BORROWHUB_ACCEPTANCE_PACK_RESOURCE as resource} from '../src/data/sharedTrainingResources';

const quoted='«'+resource.filename.toUpperCase()+'»،';
test('home finds the case-study pack without calling it a blank template or changing topic filters',async({page})=>{
  await page.setViewportSize({width:320,height:800});
  let downloads=0;page.on('download',()=>downloads++);
  await page.goto('/');
  const searchToggle=page.getByRole('button',{name:'البحث',exact:true});
  await expect(searchToggle).toHaveAttribute('aria-keyshortcuts','Alt+/');
  await searchToggle.press('Enter');
  const field=page.getByRole('searchbox',{name:'ابحث في المواضيع',exact:true});
  const result=page.locator('#shared-resource-search-result');
  await field.fill(quoted);
  const region=page.getByRole('region',{name:'مسودات دراسة الحالة الأصلية'});
  await expect(region).toContainText('مش نتائج اختبار أو اختياراتك');
  await expect(region).toContainText('بدون تنزيل تلقائي');
  await expect(result).toHaveAttribute('href',resource.href);
  await expect(result).toHaveAccessibleName('افتح '+resource.title+': '+resource.filename);
  await expect(page.locator('.filter-toolbar [aria-live=polite]')).toContainText('ملف مسودات دراسة الحالة الأصلية');
  await expect(page.locator('#topics article.topic-card')).toHaveCount(0);
  await expect(page.locator('#catalog-full-search-title')).toHaveCount(0);
  await field.press('Enter');await expect(result).toBeFocused();
  const favorite=page.locator('.filter-toolbar').getByRole('button',{name:'المفضلة',exact:true,includeHidden:true});
  await favorite.press('Enter');await expect(favorite).toHaveAttribute('aria-pressed','true');
  await expect(result).toBeVisible();
  // Moving focus to the filter closes the mobile search drawer; reopen via the
  // same edit control the learner sees rather than targeting a hidden input.
  await page.getByRole('button',{name:'ارجع لتعديل البحث',exact:true}).press('Enter');
  await expect(field).toHaveValue(quoted);
  await field.press('Enter');await result.press('Enter');
  await expect(page).toHaveURL(resource.href);
  await expect(page.locator('#borrowhub-acceptance-pack')).toBeFocused();
  expect(downloads).toBe(0);
  await page.goBack();await expect(result).toBeFocused();
  await expect(favorite).toHaveAttribute('aria-pressed','true');
  await page.getByRole('button',{name:'ارجع لتعديل البحث',exact:true}).press('Enter');
  await expect(field).toHaveValue(quoted);
  await field.fill(resource.path);await expect(result).toHaveAttribute('href',resource.href);
  await field.fill('/tmp/'+resource.filename);await expect(result).toHaveCount(0);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
});

for(const [route,label,role,name] of [
  ['/learn/missing-acceptance-pack','اسم الدرس أو رقمه','region','دور على الدرس اللي كنت بدك تفتحه'],
  ['/templates','ابحث باسم المرجع أو اختصاره أو اسم الملف','search','بحث القوالب المرجعية'],
] as const){
  test('case-study pack resolves exact published path from '+route,async({page})=>{
    await page.setViewportSize({width:320,height:800});
    let downloads=0;page.on('download',()=>downloads++);
    await page.goto(route);
    const field=page.getByRole('searchbox',{name:label});
    const region=page.getByRole(role,{name,exact:true});
    const result=region.getByRole('link',{name:'افتح '+resource.title+': '+resource.filename,exact:true});
    await field.fill(resource.path);
    await expect(result).toHaveAttribute('href',resource.href);
    await expect(region.getByRole('status')).toContainText('مسودات دراسة الحالة الأصلية');
    await expect(region.getByRole('status')).toContainText('بدون تنزيل تلقائي');
    await field.press('Enter');await expect(result).toBeFocused();
    await result.press('Enter');await expect(page).toHaveURL(resource.href);
    await expect(page.locator('#borrowhub-acceptance-pack')).toBeFocused();
    await page.goBack();await expect(field).toHaveValue(resource.path);
    await expect(result).toBeFocused();
    await field.fill(resource.filename+'.bak');await expect(result).toHaveCount(0);
    expect(downloads).toBe(0);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
  });
}

test('saved search names the public case-study pack but never claims a cached copy or links off-network',async({page,context})=>{
  await page.setViewportSize({width:320,height:800});
  await page.goto('/learn/screen-inventory');
  await expect.poll(()=>page.evaluate(()=>Boolean(navigator.serviceWorker?.controller)),{timeout:20000}).toBe(true);
  await page.getByRole('button',{name:'حفظ للمطالعة بدون إنترنت',exact:true}).press('Enter');
  await expect(page.getByRole('button',{name:'إزالة النسخة المحفوظة بدون إنترنت',exact:true})).toBeVisible({timeout:60000});
  await page.goto('/saved');
  const search=page.getByRole('searchbox',{name:'ابحث في الدروس المحفوظة'});
  const guide=page.getByRole('complementary',{name:'مسودات دراسة الحالة من فهرس المواد، مش نتيجة محفوظة'});
  const cards=page.getByRole('region',{name:'المحفوظات المحلية'}).getByRole('article');
  const link=guide.getByRole('link',{name:'افتح '+resource.title+' على الموقع'});
  await search.fill(resource.filename);
  await expect(cards).toHaveCount(0);
  await expect(guide).toContainText(resource.path);
  await expect(guide).toContainText('مش فحص لوجودها على جهازك');
  await expect(link).toHaveAttribute('href',resource.href);
  await search.press('Enter');await expect(link).toBeFocused();
  await search.fill(resource.path);await search.press('Enter');await expect(link).toBeFocused();
  await context.setOffline(true);
  await expect(link).toHaveCount(0);
  await expect(guide).toContainText('تحتاج اتصالًا');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
  await context.setOffline(false);
  await expect(link).toBeFocused();
  await link.press('Enter');await expect(page).toHaveURL(resource.href);
  await expect(page.locator('#borrowhub-acceptance-pack')).toBeFocused();
  await page.goBack();await expect(search).toHaveValue(resource.path);
  await expect(guide).toBeVisible();
  await search.fill('درس ٢٠');await expect(cards).toHaveCount(1);
});
