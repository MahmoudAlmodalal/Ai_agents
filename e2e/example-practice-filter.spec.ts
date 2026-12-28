import {expect,test} from '@playwright/test';
import {getAllTopics} from '../src/lib/topicRegistry';
import {exampleDirectory,exampleDirectoryKey} from '../src/lib/exampleDirectory';
import {coursePracticeSearchContexts} from '../src/lib/coursePracticeSearchContext';

const route='/learn/examples';
const topics=exampleDirectory(getAllTopics());
const lesson=topics.find(topic=>topic.slug==='typescript-types')!;
const all=lesson.entries.map(exampleDirectoryKey);
const named=lesson.entries.filter(entry=>entry.codeFilenames.length).map(exampleDirectoryKey);
const contexts=coursePracticeSearchContexts(topics);
const verified=new Set(contexts.map(item=>item.key));
const practices=lesson.entries.filter(entry=>verified.has(exampleDirectoryKey(entry))).map(exampleDirectoryKey);
const target='typescript-types#ts-predicate-contract-proof';

test('practice-only filter narrows current results by real runtime metadata, not filename, and retains both filters on Back',async({page})=>{
  await page.setViewportSize({width:320,height:800});
  await page.goto(route);
  const search=page.getByRole('search',{name:'بحث أمثلة وأقسام الشرح'});
  const field=search.getByRole('searchbox'),status=search.getByRole('status');
  const namedFilter=search.getByRole('button',{name:'فقط العناوين اللي فيها اسم ملف كود',exact:true});
  const practiceFilter=search.getByRole('button',{name:'فقط التجارب الإضافية المصنّفة ببيئة تشغيل',exact:true});
  const reveal=search.getByRole('button',{name:'اعرض كل العناوين المطابقة',exact:true});
  const results=search.locator('a[data-example-result]');
  const native=page.locator('a[data-authored-example]');
  const nativeCount=await native.count();
  const keys=()=>results.evaluateAll(links=>links.map(link=>link.getAttribute('data-example-result')));
  await expect(practiceFilter).toHaveAccessibleDescription(/لا يشمل كل المختبرات القابلة للتشغيل أو الملفات الجاهزة للتنزيل/);
  await expect(practiceFilter).toHaveAccessibleDescription(/بالأسفل/);
  expect(practices.length).toBe(5);
  expect(named.length).toBeGreaterThan(practices.length);
  expect(all.length).toBeGreaterThan(named.length);

  await expect(practiceFilter).toHaveAttribute('aria-pressed','false');
  await practiceFilter.press('Enter');
  await expect(practiceFilter).toHaveAttribute('aria-pressed','true');
  await expect(results).toHaveCount(0);
  await field.fill('درس ٣٠');
  await expect.poll(keys).toEqual(practices);
  await expect(status).toContainText(String(all.length-practices.length));
  await expect(status).toContainText('خارج التجارب الإضافية المصنّفة');
  await expect(native).toHaveCount(nativeCount);
  await namedFilter.press('Enter');
  await expect(namedFilter).toHaveAttribute('aria-pressed','true');
  await expect.poll(keys).toEqual(practices);
  await expect(status).toContainText('أخفى الفلتر '+(all.length-named.length));
  await expect(status).toContainText('أخفى فلتر التجارب '+(named.length-practices.length));
  const match=search.locator('a[data-example-result="'+target+'"]');
  await expect(match).toHaveAccessibleDescription(/TypeScript 5\.9 · tsc \+ Node\.js 24/);
  await match.press('Enter');
  await expect(page).toHaveURL('/learn/'+target);
  await expect(page.locator('#ts-predicate-contract-proof')).toBeFocused();
  await page.goBack();
  await expect(field).toHaveValue('درس ٣٠');
  await expect(practiceFilter).toHaveAttribute('aria-pressed','true');
  await expect(namedFilter).toHaveAttribute('aria-pressed','true');
  await expect(match).toBeFocused();
  const saved=search.locator('a[data-example-saved-result="'+target+'"]');
  await saved.press('Enter');
  await expect(page).toHaveURL(/\/saved#/);
  await page.goBack();
  await expect(field).toHaveValue('درس ٣٠');
  await expect(practiceFilter).toHaveAttribute('aria-pressed','true');
  await expect(namedFilter).toHaveAttribute('aria-pressed','true');
  await expect(saved).toBeFocused();

  await field.fill('quantity_lab.py');
  await expect(results).toHaveCount(0);
  await expect(status).toContainText('خارج التجارب الإضافية المصنّفة');
  await expect(status).not.toContainText('ما لقينا عنوان مطابق');
  // A real core lab exists, but is not an optional curated copy-only practice.
  await expect(reveal).toBeVisible();
  await reveal.press('Enter');
  await expect(field).toHaveValue('quantity_lab.py');
  await expect(practiceFilter).toHaveAttribute('aria-pressed','false');
  await expect(namedFilter).toHaveAttribute('aria-pressed','false');
  await expect(status).toBeFocused();
  await expect(results).toHaveCount(1);
  await expect(results.first()).toHaveAccessibleDescription(/quantity_lab\.py/);
  await expect(search.locator('[data-example-search-practice-context]')).toHaveCount(0);
  await practiceFilter.press('Enter');
  await field.fill('not-a-real-practice.py');
  await expect(results).toHaveCount(0);
  await expect(status).toContainText('ما لقينا عنوان مطابق');
  await expect(reveal).toHaveCount(0);
  await expect(native).toHaveCount(nativeCount);
});

test('practice filter stays keyboard reachable at enlarged text and exact current contexts without touching saved links',async({page})=>{
  await page.goto(route);
  const search=page.getByRole('search',{name:'بحث أمثلة وأقسام الشرح'});
  const filter=search.getByRole('button',{name:'فقط التجارب الإضافية المصنّفة ببيئة تشغيل',exact:true});
  const field=search.getByRole('searchbox');
  await filter.press('Enter');
  await field.fill('replay_atomicity_lab.py');
  await expect(search.locator('a[data-example-result]')).toHaveCount(1);
  await expect(search.locator('[data-example-search-practice-context]')).toHaveCount(1);
  await expect(search.locator('a[data-example-saved-result]')).not.toHaveAttribute('aria-describedby');
  for(const width of [320,1280]){
    await page.setViewportSize({width,height:800});
    await page.evaluate(()=>document.documentElement.style.setProperty('font-size','32px','important'));
    const box=(await filter.boundingBox())!;
    expect(box.height).toBeGreaterThanOrEqual(44);
    expect(box.width).toBeGreaterThanOrEqual(44);
    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.x+box.width).toBeLessThanOrEqual(width+.1);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(width);
  }
  await field.press('Enter');
  await expect(search.locator('a[data-example-result]')).toBeFocused();
  await search.locator('a[data-example-result]').press('Escape');
  await expect(field).toBeFocused();
  await field.press('Escape');
  await expect(field).toHaveValue('');
  await expect(filter).toHaveAttribute('aria-pressed','true');
  await expect(search.locator('a[data-example-result]')).toHaveCount(0);
});

test('the full authored directory and classified practice groups stay usable without JavaScript',async({browser,baseURL})=>{
  const context=await browser.newContext({baseURL,javaScriptEnabled:false,viewport:{width:320,height:800}});
  try{
    const page=await context.newPage();
    await page.goto(route);
    await expect(page.getByRole('search',{name:'بحث أمثلة وأقسام الشرح'})).toHaveCount(0);
    await expect(page.locator('a[data-authored-example]')).toHaveCount(topics.flatMap(t=>t.entries).length);
    const practice=page.locator('a[data-typescript-practice="'+target+'"]');
    await expect(practice).toBeVisible();
    await practice.press('Enter');
    await expect(page).toHaveURL('/learn/'+target);
    await expect(page.locator('#ts-predicate-contract-proof')).toBeFocused();
  }finally{await context.close();}
});
