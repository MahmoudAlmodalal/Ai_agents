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
const allPractices=topics.flatMap(topic=>topic.entries.map(exampleDirectoryKey)).filter(key=>verified.has(key));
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
  expect(practices.length).toBe(11);
  expect(named.length).toBeGreaterThan(practices.length);
  expect(all.length).toBeGreaterThan(named.length);

  await expect(practiceFilter).toHaveAttribute('aria-pressed','false');
  await practiceFilter.press('Enter');
  await expect(practiceFilter).toHaveAttribute('aria-pressed','true');
  await expect.poll(keys).toEqual(allPractices);
  await expect(status).toContainText('التجارب الإضافية المصنّفة: '+allPractices.length);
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
  await expect(search.locator('a[data-example-result]')).toHaveCount(allPractices.length);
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

test('runtime group browses real curated practices without text, then intersects search and restores both destinations',async({page})=>{
  await page.setViewportSize({width:320,height:800});
  await page.goto(route);
  const search=page.getByRole('search',{name:'بحث أمثلة وأقسام الشرح'});
  const field=search.getByRole('searchbox'),status=search.getByRole('status');
  const group=search.getByRole('combobox',{name:'مجموعة التجارب الإضافية'});
  const namedFilter=search.getByRole('button',{name:'فقط العناوين اللي فيها اسم ملف كود',exact:true});
  const practiceFilter=search.getByRole('button',{name:'فقط التجارب الإضافية المصنّفة ببيئة تشغيل',exact:true});
  const results=search.locator('a[data-example-result]');
  const keys=()=>results.evaluateAll(links=>links.map(link=>link.getAttribute('data-example-result')));
  const allKeys=topics.flatMap(topic=>topic.entries.map(exampleDirectoryKey));
  const kinds=['python-data','sqlite','cache','framework','postgres','node','typescript','git','browser'];
  await expect(group).toHaveAccessibleDescription(/حتى بدون كتابة بحث/);
  await expect(group).toHaveValue('');
  await expect(results).toHaveCount(0);
  const union:string[]=[];
  for(const kind of kinds){
    const expected=await page.locator('a[data-'+kind+'-practice]').evaluateAll((links,kind)=>links.map(link=>link.getAttribute('data-'+kind+'-practice')!),kind);
    expect(expected.length).toBeGreaterThan(0);
    union.push(...expected);
    await group.selectOption(kind);
    await expect(field).toHaveValue('');
    await expect.poll(keys).toEqual(allKeys.filter(key=>expected.includes(key)));
    await expect(status).toContainText('تجارب المجموعة: '+expected.length);
    await expect(group.locator('option:checked')).toContainText('('+expected.length+')');
    for(const key of expected)await expect(search.locator('[data-example-search-practice-context="'+key+'"]')).toHaveCount(1);
    await expect(page.locator('a[data-authored-example]')).toHaveCount(allKeys.length);
  }
  expect(new Set(union).size).toBe(union.length);
  expect([...union].sort()).toEqual(contexts.map(item=>item.key).sort());
  await group.selectOption('typescript');
  await namedFilter.press('Enter');
  await practiceFilter.press('Enter');
  await field.fill('درس ٣٠');
  await expect.poll(keys).toEqual(practices);
  const match=search.locator('a[data-example-result="'+target+'"]');
  await match.press('Enter');
  await expect(page).toHaveURL('/learn/'+target);
  await page.goBack();
  await expect(group).toHaveValue('typescript');
  await expect(field).toHaveValue('درس ٣٠');
  await expect(namedFilter).toHaveAttribute('aria-pressed','true');
  await expect(practiceFilter).toHaveAttribute('aria-pressed','true');
  await expect(match).toBeFocused();
  const saved=search.locator('a[data-example-saved-result="'+target+'"]');
  await saved.press('Enter');
  await expect(page).toHaveURL(/\/saved#/);
  await page.goBack();
  await expect(group).toHaveValue('typescript');
  await expect(saved).toBeFocused();
  await group.selectOption('sqlite');
  await expect(results).toHaveCount(0);
  await expect(status).toContainText('أخفى اختيار المجموعة '+practices.length);
  await expect(status).toContainText('خارج المجموعة المختارة');
  await expect(status).not.toContainText('ما لقينا عنوان مطابق');
  await search.getByRole('button',{name:'اعرض كل العناوين المطابقة',exact:true}).press('Enter');
  await expect(group).toHaveValue('');
  await expect(field).toHaveValue('درس ٣٠');
  await expect(namedFilter).toHaveAttribute('aria-pressed','false');
  await expect(practiceFilter).toHaveAttribute('aria-pressed','false');
  await expect(status).toBeFocused();
  await expect.poll(keys).toEqual(all);
  await group.selectOption('typescript');
  await field.fill('not-a-real-lab.py');
  await expect(status).toContainText('ما لقينا عنوان مطابق');
  await expect(search.getByRole('button',{name:'اعرض كل العناوين المطابقة',exact:true})).toHaveCount(0);
  await field.press('Escape');
  await expect(field).toHaveValue('');
  await expect(group).toHaveValue('typescript');
  await expect.poll(keys).toEqual(practices);
  for(const width of [320,1280]){
    await page.setViewportSize({width,height:800});
    await page.evaluate(()=>document.documentElement.style.setProperty('font-size','32px','important'));
    const box=(await group.boundingBox())!;
    expect(box.height).toBeGreaterThanOrEqual(44);
    expect(box.width).toBeGreaterThanOrEqual(44);
    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.x+box.width).toBeLessThanOrEqual(width+.1);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(width);
  }
});

test('browse all curated practices with an empty query, preserve filters on Back, and clear without changing the native directory',async({page})=>{
  await page.setViewportSize({width:320,height:800});
  await page.goto(route);
  const search=page.getByRole('search',{name:'بحث أمثلة وأقسام الشرح'});
  const field=search.getByRole('searchbox'), status=search.getByRole('status');
  const filter=search.getByRole('button',{name:'فقط التجارب الإضافية المصنّفة ببيئة تشغيل',exact:true});
  const named=search.getByRole('button',{name:'فقط العناوين اللي فيها اسم ملف كود',exact:true});
  const group=search.getByRole('combobox',{name:'مجموعة التجارب الإضافية'});
  const results=search.locator('a[data-example-result]');
  const keys=()=>results.evaluateAll(links=>links.map(link=>link.getAttribute('data-example-result')));
  const native=page.locator('a[data-authored-example]');
  const nativeCount=topics.flatMap(topic=>topic.entries).length;
  await expect(results).toHaveCount(0);
  await named.press('Enter');
  await expect(results).toHaveCount(0);
  await filter.press('Enter');
  await expect(field).toHaveValue('');
  await expect.poll(keys).toEqual(allPractices);
  await expect(status).toContainText('التجارب الإضافية المصنّفة: '+allPractices.length);
  await expect(search.locator('[data-example-search-practice-context]')).toHaveCount(allPractices.length);
  await expect(native).toHaveCount(nativeCount);
  await field.press('Enter');
  await expect(results.first()).toBeFocused();
  await results.first().press('Escape');
  await expect(field).toBeFocused();
  const match=search.locator('a[data-example-result="'+target+'"]');
  await match.press('Enter');
  await expect(page).toHaveURL('/learn/'+target);
  await page.goBack();
  await expect(field).toHaveValue('');
  await expect(filter).toHaveAttribute('aria-pressed','true');
  await expect(named).toHaveAttribute('aria-pressed','true');
  await expect(group).toHaveValue('');
  await expect(match).toBeFocused();
  await group.selectOption('typescript');
  await expect.poll(keys).toEqual(practices);
  await expect(status).toContainText('تجارب المجموعة: '+practices.length);
  await group.selectOption('');
  await expect.poll(keys).toEqual(allPractices);
  await page.evaluate(()=>document.documentElement.style.setProperty('font-size','32px','important'));
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
  await filter.press('Enter');
  await expect(results).toHaveCount(0);
  await expect(status).toBeEmpty();
  await expect(named).toHaveAttribute('aria-pressed','true');
  await expect(native).toHaveCount(nativeCount);
});

test('delayed search hydration keeps a visible focused practice heading in view without stealing focus from another control',async({browser,baseURL})=>{
  for(const leaveHeading of [false,true]){
    const context=await browser.newContext({baseURL,serviceWorkers:'block',viewport:{width:320,height:800}});
    let release=()=>{};
    const gate=new Promise<void>(resolve=>{release=resolve;});
    try{
      const page=await context.newPage();
      let delayed=0;
      await page.route(url=>/\/_next\/static\/chunks\/app\/learn\/examples\/page-[^/]+\.js$/.test(url.pathname),async route=>{
        delayed++;
        await gate;
        await route.continue();
      });
      await page.goto('/learn/examples#example-postgres-practice',{waitUntil:'commit'});
      const heading=page.locator('#example-postgres-practice');
      const search=page.getByRole('search',{name:'بحث أمثلة وأقسام الشرح'});
      await expect.poll(()=>delayed).toBeGreaterThan(0);
      await expect(heading).toBeFocused();
      await expect(heading).toBeInViewport();
      await expect(search).toHaveCount(0);
      const other=page.getByRole('link',{name:'ارجع لمسار التعلم',exact:true});
      if(leaveHeading){
        await other.focus();
        await expect(other).toBeFocused();
      }
      release();
      await expect(search).toBeVisible();
      if(leaveHeading){
        await expect(other).toBeFocused();
        await expect(other).toBeInViewport();
      }else{
        await expect(heading).toBeFocused();
        await expect(heading).toBeInViewport();
      }
    }finally{release();await context.close();}
  }
});

test('reveal a hidden runtime group without clearing the query or the other filters',async({page})=>{
  await page.setViewportSize({width:320,height:800});
  await page.goto(route);
  const search=page.getByRole('search',{name:'بحث أمثلة وأقسام الشرح'});
  const field=search.getByRole('searchbox'), status=search.getByRole('status');
  const group=search.getByRole('combobox',{name:'مجموعة التجارب الإضافية'});
  const named=search.getByRole('button',{name:'فقط العناوين اللي فيها اسم ملف كود',exact:true});
  const filter=search.getByRole('button',{name:'فقط التجارب الإضافية المصنّفة ببيئة تشغيل',exact:true});
  const results=search.locator('a[data-example-result]');
  const revealGroup=search.getByRole('button',{name:'اعرض المطابقات بدون قيد المجموعة',exact:true});
  const revealAll=search.getByRole('button',{name:'اعرض كل العناوين المطابقة',exact:true});
  await named.press('Enter');await filter.press('Enter');
  await group.selectOption('sqlite');
  await field.fill('درس ٣٠');
  await expect(results).toHaveCount(0);
  await expect(status).toContainText('أخفى اختيار المجموعة '+practices.length);
  await expect(revealGroup).toHaveAccessibleDescription(/الفلاتر الأخرى وعبارة البحث/);
  await expect(revealAll).toBeVisible();
  await page.evaluate(()=>document.documentElement.style.setProperty('font-size','32px','important'));
  const box=(await revealGroup.boundingBox())!;
  expect(box.height).toBeGreaterThanOrEqual(44);
  expect(box.x).toBeGreaterThanOrEqual(0);
  expect(box.x+box.width).toBeLessThanOrEqual(320.1);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
  await field.press('Enter');
  await expect(revealGroup).toBeFocused();
  await expect(group).toHaveValue('sqlite');
  await revealGroup.press('Enter');
  await expect(status).toBeFocused();
  await expect(field).toHaveValue('درس ٣٠');
  await expect(group).toHaveValue('');
  await expect(named).toHaveAttribute('aria-pressed','true');
  await expect(filter).toHaveAttribute('aria-pressed','true');
  await expect.poll(()=>results.evaluateAll(links=>links.map(link=>link.getAttribute('data-example-result')))).toEqual(practices);
  await expect(revealGroup).toHaveCount(0);
  await expect(revealAll).toBeVisible();
  const match=search.locator('a[data-example-result="'+target+'"]');
  await match.press('Enter');await expect(page).toHaveURL('/learn/'+target);
  await page.goBack();await expect(match).toBeFocused();
  await expect(named).toHaveAttribute('aria-pressed','true');
  await expect(filter).toHaveAttribute('aria-pressed','true');
  await expect(group).toHaveValue('');
  await expect(field).toHaveValue('درس ٣٠');
  await group.selectOption('sqlite');
  await field.fill('not-a-real-practice.py');
  await expect(revealGroup).toHaveCount(0);
  await expect(revealAll).toHaveCount(0);
  await expect(status).toContainText('ما لقينا عنوان مطابق');
  // With a real but non-curated core lab, expanding the group alone
  // still cannot reveal it while the independent practice filter is on.
  await field.fill('quantity_lab.py');
  await expect(results).toHaveCount(0);
  await expect(revealGroup).toHaveCount(0);
  await expect(revealAll).toBeVisible();
  await field.press('Enter');
  await expect(revealAll).toBeFocused();
  // If the selected group still has a match, Enter prefers the actual
  // result; the optional expansion remains available.
  await group.selectOption('typescript');
  await field.fill('مختبر');
  await expect(results.first()).toBeVisible();
  await expect(revealGroup).toBeVisible();
  await field.press('Enter');
  await expect(results.first()).toBeFocused();
});

for(const mode of ['group','all'] as const){
  test('filter recovery keeps the updated result status in view at enlarged text: '+mode,async({page})=>{
    await page.setViewportSize({width:320,height:480});
    await page.goto(route);
    await page.evaluate(()=>document.documentElement.style.setProperty('font-size','32px','important'));
    const search=page.getByRole('search',{name:'بحث أمثلة وأقسام الشرح'});
    const field=search.getByRole('searchbox'), status=search.getByRole('status');
    const group=search.getByRole('combobox',{name:'مجموعة التجارب الإضافية'});
    const named=search.getByRole('button',{name:'فقط العناوين اللي فيها اسم ملف كود',exact:true});
    const filter=search.getByRole('button',{name:'فقط التجارب الإضافية المصنّفة ببيئة تشغيل',exact:true});
    const reveal=search.getByRole('button',{name:mode==='group'?'اعرض المطابقات بدون قيد المجموعة':'اعرض كل العناوين المطابقة',exact:true});
    const results=search.locator('a[data-example-result]');
    await named.press('Enter');await filter.press('Enter');
    await group.selectOption('sqlite');
    await field.fill('درس ٣٠');
    await expect(results).toHaveCount(0);
    await expect(reveal).toBeVisible();
    // A learner can scroll down to the recovery action before activating it.
    await reveal.focus();
    await reveal.evaluate(button=>{
      button.scrollIntoView({behavior:'instant',block:'start'});
      window.scrollBy({top:-120,behavior:'instant'});
    });
    await expect(reveal).toBeInViewport();
    await page.keyboard.press('Enter');
    await expect(status).toBeFocused();
    await expect.poll(()=>results.evaluateAll(links=>links.map(link=>link.getAttribute('data-example-result')))).toEqual(mode==='group'?practices:all);
    await expect(status).toBeInViewport({ratio:.5,timeout:2000});
    await expect(field).toHaveValue('درس ٣٠');
    await expect(group).toHaveValue('');
    await expect(named).toHaveAttribute('aria-pressed',String(mode==='group'));
    await expect(filter).toHaveAttribute('aria-pressed',String(mode==='group'));
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    await page.keyboard.press('Escape');
    await expect(field).toBeFocused();
    await expect(field).toBeInViewport();
  });
}
