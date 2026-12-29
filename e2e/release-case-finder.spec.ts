import { expect,test } from '@playwright/test';

const path='/learn/production/18';
const indexPath=path+'#release-case-index';

test('release finder matches actual native case titles and all 24 exact fragment targets without replacing the full index',async({page})=>{
  await page.setViewportSize({width:320,height:800});
  await page.goto(indexPath);
  const search=page.getByRole('search',{name:'بحث أمثلة قرار الإصدار'});
  const field=search.getByRole('searchbox'), list=search.locator('a[data-release-case-result]');
  const index=page.getByRole('navigation',{name:'أمثلة قرار الإصدار'});
  const links=index.getByRole('link');
  const actual=await links.evaluateAll(nodes=>nodes.map(node=>{
    const href=node.getAttribute('href')!;
    return {href,title:document.getElementById(href.slice(1))!.textContent!.replace(/\s+/g,' ').trim(),group:node.closest('section')?.querySelector('h4')?.textContent?.trim()};
  }));
  expect(actual).toHaveLength(24);
  for(const target of actual){
    await field.fill(target.href);
    await expect(list).toHaveCount(1);
    await expect(list.first()).toHaveAttribute('href',target.href);
    await expect(list.first()).toHaveAccessibleName('افتح الحالة: '+target.title);
    expect(target.group).toBeTruthy();
    await expect(list.first()).toHaveAccessibleDescription(target.group!);
    await expect(links).toHaveCount(24);
  }
  const commonGroup=actual.find(item=>actual.filter(other=>other.group===item.group).length>1)!.group!;
  await field.fill(commonGroup);
  const groupMatches=actual.filter(item=>item.group===commonGroup);
  await expect(list).toHaveCount(groupMatches.length);
  const groupDescriptions=await list.evaluateAll(links=>links.map(link=>{
    const id=link.getAttribute('aria-describedby')!;
    const targets=document.querySelectorAll('#'+id);
    return {id,count:targets.length,text:targets[0]?.textContent?.trim(),sameCard:targets[0]?.parentElement===link.parentElement};
  }));
  expect(new Set(groupDescriptions.map(entry=>entry.id)).size).toBe(groupMatches.length);
  for(const description of groupDescriptions){
    expect(description).toMatchObject({count:1,text:commonGroup,sameCard:true});
  }
  await field.fill('التَّصدير');
  await expect(list).not.toHaveCount(0);
  await expect(list.locator('..').first()).toContainText('شو ثبت عن التقرير أو التصدير؟');
  await field.fill('٠٠٠١٧');
  await expect(list).toHaveCount(1);
  await expect(list.first()).toHaveAttribute('href','#release-csv-id-preview');
  await field.fill('CSV');
  await expect(list).toHaveCount(1);
  await expect(search.getByRole('status')).toContainText('1');
  await field.press('Enter');
  await expect(list.first()).toBeFocused();
  await expect(page).toHaveURL(indexPath);
  expect((await list.first().boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await list.first().press('Enter');
  await expect(page).toHaveURL(path+'#release-csv-id-preview');
  const summary=page.locator('#release-csv-id-preview');
  await expect(summary).toBeFocused();
  await expect(summary.locator('..')).toHaveAttribute('open','');
  await page.goBack();
  await expect(page).toHaveURL(indexPath);
  await expect(field).toHaveValue('CSV');
  await expect(list.first()).toBeFocused();
  await list.first().press('Escape');
  await expect(field).toBeFocused();
  await field.press('Escape');
  await expect(field).toHaveValue('');
  for(const query of ['https://outside.invalid/#release-csv-id-preview','/learn/production/18#release-csv-id-preview','#unknown','assignment-id-sample.csv']){
    await field.fill(query);
    await expect(list).toHaveCount(0);
    await expect(search.getByRole('status')).toContainText('ما لقينا حالة مطابقة');
    const recovery=search.getByRole('link',{name:'راجع فهارس أمثلة المحاضرات الأخرى عند الاتصال',exact:true});
    await expect(recovery).toHaveAttribute('href','/learn/production#lectures');
    await field.press('Enter');
    await expect(recovery).toBeFocused();
    await recovery.press('Escape');
    await expect(field).toBeFocused();
    await expect(field).toHaveValue(query);
    await expect(links).toHaveCount(24);
    await expect(page).toHaveURL(indexPath);
  }
  await field.fill('release-schedule-repeated-hour');
  await expect(list).toHaveCount(1);
  await page.emulateMedia({media:'print'});
  await expect(search).toBeHidden();
  await page.emulateMedia({media:'screen'});
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
  expect(await page.evaluate(()=>Object.keys(localStorage).some(key=>key.includes('release-case-query')))).toBe(false);
});

test('the original 24 case links remain usable without JavaScript and no fake search control appears',async({browser,baseURL})=>{
  const context=await browser.newContext({baseURL,javaScriptEnabled:false,viewport:{width:320,height:800}});
  try{
    const page=await context.newPage();
    await page.goto(indexPath);
    await expect(page.getByRole('search',{name:'بحث أمثلة قرار الإصدار'})).toHaveCount(0);
    await expect(page.getByText('فهرس الحالات الكامل متاح بالأسفل بدون JavaScript؛ استخدم بحث المتصفح باسم الحالة أو المجموعة.',{exact:true})).toBeVisible();
    const index=page.getByRole('navigation',{name:'أمثلة قرار الإصدار'});
    await expect(index.getByRole('link')).toHaveCount(24);
    const link=index.getByRole('link',{name:'معرّف CSV تغيّر في برنامج الجداول'});
    await link.press('Enter');
    await expect(page).toHaveURL(path+'#release-csv-id-preview');
    const summary=page.locator('#release-csv-id-preview');
    await expect(summary).toBeFocused();
    if(await summary.locator('..').getAttribute('open')===null)await summary.press('Enter');
    await summary.locator('..').getByRole('link',{name:'ارجع لنفس المثال في فهرس الإصدار',exact:true}).press('Enter');
    await expect(link).toBeFocused();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
  }finally{await context.close();}
});

test('the release case finder does not invent a missing or mismatched native target after delayed scripts',async({page})=>{
  let release!:()=>void;
  const gate=new Promise<void>(resolve=>{release=resolve;});
  await page.route('**/_next/static/**/*.js',async route=>{await gate;await route.continue();});
  try{
    await page.goto(indexPath,{waitUntil:'commit'});
    const native=page.locator('#release-index-link-release-csv-id-preview');
    await expect(native).toBeVisible();
    // Break the native target association in this isolated browser fixture,
    // but leave the authored summary. The index finder must require both.
    await native.evaluate(el=>el.setAttribute('href','#release-missing-fixture'));
    release();
    const search=page.getByRole('search',{name:'بحث أمثلة قرار الإصدار'});
    const field=search.getByRole('searchbox');
    await field.fill('CSV');
    await expect(search.locator('a[data-release-case-result]')).toHaveCount(0);
    await field.fill('#release-rollback-new-write');
    await expect(search.locator('a[data-release-case-result]')).toHaveCount(1);
  }finally{release();}
});
