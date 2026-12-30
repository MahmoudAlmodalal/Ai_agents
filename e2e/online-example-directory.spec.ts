import {expect,test} from '@playwright/test';
import {getAllTopics} from '../src/lib/topicRegistry';

const route='/learn/examples';
const label='مختبر: اسم المسار داخل المشروع، بس وين يشير الرابط الرمزي؟';
const target='/learn/linux-server-operations#linux-resolved-path-proof';
for(const javaScriptEnabled of [true,false]){
  test('native course example directory matches independently parsed authored headings scripts '+javaScriptEnabled,async({browser,baseURL})=>{
    const context=await browser.newContext({baseURL,javaScriptEnabled,viewport:{width:320,height:800}});
    try{
      const page=await context.newPage();
      let downloads=0;page.on('download',()=>downloads++);
      await page.goto('/learn#learn-example-directory');
      const begin=page.locator('#learn-example-directory');
      await expect(begin).toBeFocused();
      await begin.press('Enter');
      await expect(page).toHaveURL(route);
      await expect(page.getByRole('heading',{level:1})).toHaveText('فهرس أمثلة وأقسام الشرح');
      const expected=await page.evaluate(topics=>topics.flatMap(topic=>{
        const template=document.createElement('template');
        template.innerHTML=topic.html;
        const ids=[...template.content.querySelectorAll('[id]')].map(element=>element.id);
        return [...template.content.querySelectorAll('h3[id],h4[id]')].flatMap(heading=>{
          const id=heading.id;
          if(!/^[a-z][a-z0-9_-]*$/.test(id)||id.startsWith('reader-')||ids.filter(other=>other===id).length!==1)return [];
          const walk=document.createTreeWalker(heading,NodeFilter.SHOW_TEXT);
          const parts:string[]=[];while(walk.nextNode())parts.push(walk.currentNode.nodeValue??'');
          const title=parts.join(' ').replace(/\s+/g,' ').trim();
          return title?[{key:topic.slug+'#'+id,href:'/learn/'+topic.slug+'#'+id,name:'موضوع '+topic.number+': '+title}]:[];
        });
      }),getAllTopics().map(topic=>({slug:topic.slug,number:topic.number,html:topic.htmlContent})));
      const links=page.locator('a[data-authored-example]');
      const actual=await links.evaluateAll(nodes=>nodes.map(node=>({key:node.getAttribute('data-authored-example'),href:node.getAttribute('href'),name:node.getAttribute('aria-label')})));
      expect(actual).toEqual(expected);
      expect(actual.length).toBeGreaterThanOrEqual(209);
      expect(await links.evaluateAll(nodes=>nodes.every(node=>node.getBoundingClientRect().height>=44))).toBe(true);
      const ranges=page.getByRole('navigation',{name:'نطاقات أرقام المواضيع'});
      await ranges.getByRole('link',{name:'51–58',exact:true}).press('Enter');
      await expect(page.locator('#examples-range-51')).toBeFocused();
      const chosen=page.locator('a[data-authored-example="linux-server-operations#linux-resolved-path-proof"]');
      await chosen.press('Enter');
      await expect(page).toHaveURL(target);
      await expect(page.getByRole('heading',{name:label,exact:true})).toBeFocused();
      await page.goBack();
      await expect(page).toHaveURL(route+'#examples-range-51');
      await expect(page.locator('#examples-range-51')).toBeVisible();
      await page.getByRole('link',{name:'ارجع لمسار التعلم',exact:true}).press('Enter');
      await expect(page).toHaveURL('/learn#learn-example-directory');
      await expect(begin).toBeFocused();
      expect(downloads).toBe(0);
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
      if(!javaScriptEnabled){
        await page.goto(route);
        await expect(page.getByText('القائمة الكاملة بالأسفل متاحة حتى بدون JavaScript',{exact:false})).toBeVisible();
        await expect(page.getByRole('search',{name:'بحث أمثلة وأقسام الشرح'})).toHaveCount(0);
      }
    }finally{await context.close();}
  });
}
test('example finder searches public titles/IDs and returns to the exact result on Back',async({page})=>{
  await page.setViewportSize({width:320,height:800});
  await page.goto(route);
  const search=page.getByRole('search',{name:'بحث أمثلة وأقسام الشرح'});
  const field=search.getByRole('searchbox');
  const status=search.getByRole('status');
  const results=search.locator('a[data-example-result]');
  const total=await page.locator('a[data-authored-example]').count();
  const linux=await page.locator('a[data-authored-example^="linux-server-operations#"]').count();
  expect(linux).toBeGreaterThanOrEqual(4);
  await field.fill('درس ٥١');
  await expect(status).toContainText(String(linux));
  await expect(results).toHaveCount(linux);
  await field.fill('الرابط الرمزي');
  await expect(results.filter({hasText:label})).toHaveCount(1);
  await field.fill('#linux-resolved-path-proof');
  await expect(results).toHaveCount(1);
  const link=results.first();
  await field.press('Enter');
  await expect(link).toBeFocused();
  await expect(page).toHaveURL(route);
  expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await link.press('Enter');
  await expect(page).toHaveURL(target);
  await expect(page.getByRole('heading',{name:label,exact:true})).toBeFocused();
  await page.goBack();
  await expect(page).toHaveURL(route);
  await expect(field).toHaveValue('#linux-resolved-path-proof');
  await expect(link).toBeFocused();
  await link.press('Escape');
  await expect(field).toBeFocused();
  await field.press('Escape');
  await expect(field).toHaveValue('');
  await field.fill('محاضرة ٢٠');
  await expect(status).toContainText('ما لقينا عنوان مطابق');
  await expect(results).toHaveCount(0);
  await expect(page.locator('a[data-authored-example]')).toHaveCount(total);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
});

test('example directory layout on narrow and wide screens',async({page},testInfo)=>{
  for(const width of [320,1280]){
    await page.setViewportSize({width,height:900});
    await page.goto(route);
    const field=page.getByRole('searchbox',{name:'ابحث بعنوان المثال أو رقم الموضوع أو اسم ملف الكود'});
    await field.fill('الرابط الرمزي');
    await expect(page.getByRole('search',{name:'بحث أمثلة وأقسام الشرح'}).locator('a[data-example-result]')).not.toHaveCount(0);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(width);
    await page.screenshot({path:testInfo.outputPath('example-directory-'+width+'.png')});
  }
});

test('pasted copied section link resolves only its exact local indexed heading without following the input',async({page,context})=>{
  await context.grantPermissions(['clipboard-read','clipboard-write']);
  await page.setViewportSize({width:320,height:800});
  const lesson='/learn/srs';
  const anchor='srs-trace-evidence-title';
  const path=lesson+'#'+anchor;
  await page.goto(lesson+'?volatile=private-search-fixture#'+anchor);
  const copy=page.getByLabel('أدوات قراءة الموضوع').getByRole('button',{name:'نسخ رابط القسم',exact:true});
  await copy.press('Enter');
  const origin=new URL(page.url()).origin;
  const copied=origin+path;
  await expect.poll(()=>page.evaluate(()=>navigator.clipboard.readText())).toBe(copied);
  await page.goto(route);
  const search=page.getByRole('search',{name:'بحث أمثلة وأقسام الشرح'});
  const field=search.getByRole('searchbox');
  const status=search.getByRole('status');
  const results=search.locator('a[data-example-result]');
  const expected=page.locator('a[data-authored-example="srs#'+anchor+'"]');
  await expect(expected).toHaveAttribute('href',path);
  const nativeCount=await page.locator('a[data-authored-example]').count();
  const externalRequests:string[]=[];
  page.on('request',request=>{
    if(/^https?:/.test(request.url())&&new URL(request.url()).origin!==origin)externalRequests.push(request.url());
  });
  for(const query of [copied,path]){
    await field.fill(query);
    await expect(results).toHaveCount(1);
    await expect(results.first()).toHaveAttribute('href',path);
    await expect(results.first()).toHaveAccessibleName(await expected.getAttribute('aria-label')??'');
    await expect(status).toContainText('1');
    await field.press('Enter');
    await expect(results.first()).toBeFocused();
    await expect(page).toHaveURL(route);
    await results.first().press('Escape');
    await expect(field).toBeFocused();
  }
  for(const query of [
    'https://foreign-course.invalid'+path,
    origin+'.foreign-course.invalid'+path,
    origin+lesson+'?volatile=private-search-fixture#'+anchor,
    origin+lesson+'#reader-explanation',
    origin+lesson,
    '/learn/project-idea-mvp#'+anchor,
    'srs#reader-explanation',
  ]){
    await field.fill(query);
    await expect(results).toHaveCount(0);
    await expect(status).toContainText('ما لقينا عنوان مطابق');
    await field.press('Enter');
    await expect(status).toBeFocused();
    await status.press('Escape');
    await expect(field).toBeFocused();
    await expect(field).toHaveValue(query);
    await expect(page).toHaveURL(route);
    await expect(page.locator('a[data-authored-example]')).toHaveCount(nativeCount);
  }
  expect(externalRequests).toEqual([]);
  const storageContainsPrivate=await page.evaluate(()=>[localStorage,sessionStorage].some(storage=>{
    for(let i=0;i<storage.length;i++){
      const key=storage.key(i)!;
      if((key+' '+storage.getItem(key)).includes('private-search-fixture'))return true;
    }
    return false;
  }));
  expect(storageContainsPrivate).toBe(false);
  await field.fill(copied);
  await expect(results).toHaveCount(1);
  await field.press('Enter');
  await results.first().press('Enter');
  await expect(page).toHaveURL(path);
  await expect(page.locator('#'+anchor)).toBeFocused();
  await page.goBack();
  await expect(page).toHaveURL(route);
  await expect(field).toHaveValue(copied);
  await expect(results.first()).toBeFocused();
  await results.first().press('Escape');
  await field.press('Escape');
  await expect(field).toHaveValue('');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
  expect(externalRequests).toEqual([]);
});

test('filter named code examples without hiding the static directory or losing matching text and focus',async({page})=>{
  await page.setViewportSize({width:320,height:800});
  let downloads=0;page.on('download',()=>downloads++);
  await page.goto(route);
  const search=page.getByRole('search',{name:'بحث أمثلة وأقسام الشرح'});
  const field=search.getByRole('searchbox'),status=search.getByRole('status');
  const toggle=search.getByRole('button',{name:'فقط العناوين اللي فيها اسم ملف كود',exact:true});
  const results=search.locator('a[data-example-result]');
  const reveal=search.getByRole('button',{name:'اعرض كل العناوين المطابقة',exact:true});
  const native=page.locator('a[data-authored-example]');
  const nativeCount=await native.count();
  const topic='frontend-backend-integration';
  const keys=await native.evaluateAll(links=>links.filter(link=>link.getAttribute('data-authored-example')!.startsWith('frontend-backend-integration#')).map(link=>({
    key:link.getAttribute('data-authored-example'),named:!!link.parentElement!.querySelector('[data-example-code-filename]')
  })));
  const named=keys.filter(item=>item.named).map(item=>item.key);
  const all=keys.map(item=>item.key);
  expect(named.length).toBeGreaterThan(0);
  expect(named.length).toBeLessThan(all.length);
  await expect(toggle).toHaveAttribute('aria-pressed','false');
  expect((await toggle.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await field.fill('درس ٤٥');
  await expect.poll(()=>results.evaluateAll(links=>links.map(link=>link.getAttribute('data-example-result')))).toEqual(all);
  await toggle.press('Enter');
  await expect(toggle).toHaveAttribute('aria-pressed','true');
  await expect(toggle).toBeFocused();
  await expect.poll(()=>results.evaluateAll(links=>links.map(link=>link.getAttribute('data-example-result')))).toEqual(named);
  await expect(status).toContainText(String(all.length-named.length));
  await expect(status).toContainText('أخفى الفلتر');
  await expect(native).toHaveCount(nativeCount);
  const key=topic+'#integration-session-switch-proof';
  const match=search.locator('a[data-example-result="'+key+'"]');
  await expect(match).toBeVisible();
  await expect(match.locator('..').locator('[data-example-code-filename]')).toHaveText('session_switch_lab.mjs');
  await match.press('Enter');
  await expect(page).toHaveURL('/learn/'+key);
  await page.goBack();
  await expect(field).toHaveValue('درس ٤٥');
  await expect(toggle).toHaveAttribute('aria-pressed','true');
  await expect(match).toBeFocused();
  const saved=search.locator('a[data-example-saved-result="'+key+'"]');
  await saved.press('Enter');
  await expect(page).toHaveURL(/\/saved#/);
  await page.goBack();
  await expect(field).toHaveValue('درس ٤٥');
  await expect(toggle).toHaveAttribute('aria-pressed','true');
  await expect(saved).toBeFocused();
  await field.fill('#integration-notification-status-proof');
  await expect(results).toHaveCount(0);
  await expect(status).toContainText('الفلتر يخفيها');
  await expect(reveal).toBeVisible();
  expect((await reveal.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await reveal.press('Enter');
  await expect(field).toHaveValue('#integration-notification-status-proof');
  await expect(toggle).toHaveAttribute('aria-pressed','false');
  await expect(status).toBeFocused();
  await expect(results).toHaveCount(1);
  await expect(results.first()).toHaveAttribute('href','/learn/'+topic+'#integration-notification-status-proof');
  await toggle.press('Enter');
  await field.fill('unlisted_fixture_123.mjs');
  await expect(status).toContainText('ما لقينا عنوان مطابق');
  await expect(reveal).toHaveCount(0);
  await expect(native).toHaveCount(nativeCount);
  await field.press('Escape');
  await expect(field).toHaveValue('');
  await expect(toggle).toHaveAttribute('aria-pressed','true');
  await expect(results).toHaveCount(0);
  await toggle.press('Enter');
  await expect(toggle).toHaveAttribute('aria-pressed','false');
  expect(downloads).toBe(0);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
});

test('Back from a static practice card or authored heading preserves finder filters and the exact link',async({page})=>{
  await page.setViewportSize({width:320,height:800});
  const practiceHash='#example-postgres-practice';
  const key='postgresql-database-setup#postgres-not-valid-proof';
  const direct='/learn/'+key;
  await page.goto(route+practiceHash);
  const search=page.getByRole('search',{name:'بحث أمثلة وأقسام الشرح'});
  const field=search.getByRole('searchbox');
  const group=search.getByRole('combobox',{name:'مجموعة التجارب الإضافية'});
  const code=search.getByRole('button',{name:'فقط العناوين اللي فيها اسم ملف كود'});
  const practice=search.getByRole('button',{name:'فقط التجارب الإضافية المصنّفة ببيئة تشغيل'});
  const staticPractice=page.locator('a[data-postgres-practice="'+key+'"]');
  const staticHeading=page.locator('a[data-authored-example="'+key+'"]');
  let downloads=0;page.on('download',()=>downloads++);
  await field.fill('iterator_validation_lab.py');
  await code.press('Enter');await practice.press('Enter');await group.selectOption('postgres');
  await expect(search.locator('a[data-example-result]')).toHaveCount(0);
  await expect(search.getByRole('status')).toContainText('الفلاتر الحالية تخفيها');
  await staticPractice.press('Enter');
  await expect(page).toHaveURL(direct);
  await expect(page.locator('#postgres-not-valid-proof')).toBeFocused();
  await page.goBack();
  await expect(page).toHaveURL(route+practiceHash);
  await expect(field).toHaveValue('iterator_validation_lab.py');
  await expect(group).toHaveValue('postgres');
  await expect(code).toHaveAttribute('aria-pressed','true');await expect(practice).toHaveAttribute('aria-pressed','true');
  await expect(staticPractice).toBeFocused();
  // Here a search result and two original directory links share the same destination.
  await field.fill('postgres_not_valid_lab.mjs');
  const result=search.locator('a[data-example-result="'+key+'"]');
  await expect(result).toHaveAttribute('href',direct);
  const origin=route+'#examples-range-31';
  await page.getByRole('navigation',{name:'نطاقات أرقام المواضيع'}).getByRole('link',{name:'31–40',exact:true}).press('Enter');
  await expect(page).toHaveURL(origin);
  await staticHeading.press('Enter');await expect(page).toHaveURL(direct);
  await page.goBack();await expect(page).toHaveURL(origin);
  await expect(field).toHaveValue('postgres_not_valid_lab.mjs');
  await expect(group).toHaveValue('postgres');
  await expect(staticHeading).toBeFocused();
  await expect(result).not.toBeFocused();await expect(staticPractice).not.toBeFocused();
  const topicIndex=page.locator('a[data-topic-example-index="postgresql-database-setup"]');
  await topicIndex.press('Enter');
  await expect(page).toHaveURL(/\/learn\/postgresql-database-setup#reader-example-index/);
  await page.goBack();await expect(page).toHaveURL(origin);
  await expect(topicIndex).toBeFocused();
  await expect(field).toHaveValue('postgres_not_valid_lab.mjs');
  await expect(code).toHaveAttribute('aria-pressed','true');
  await expect(practice).toHaveAttribute('aria-pressed','true');
  const state=await page.evaluate(()=>JSON.stringify({local:{...localStorage},session:{...sessionStorage},history:history.state}));
  expect(state).not.toContain('iterator_validation_lab.py');
  expect(state).not.toContain('postgres_not_valid_lab.mjs');
  expect(downloads).toBe(0);
  await page.reload();await expect(field).toHaveValue('');
  await expect(group).toHaveValue('');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
});
