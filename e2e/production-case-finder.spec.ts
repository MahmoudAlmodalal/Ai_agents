import {expect,test} from '@playwright/test';

const sets=[
  {lesson:15,index:'qa-evidence-example-index',name:'أدلة الاختبار',count:28,query:'الكِيبورد',target:'qa-proof-keyboard-path',foreign:'#incident-example-no-errors',back:'ارجع لنفس المثال في فهرس الاختبار'},
  {lesson:16,index:'draft-case-index',name:'مراجعة اقتراح الذكاء',count:27,query:'Precision',target:'draft-case-task-classification',foreign:'#qa-proof-keyboard-path',back:'ارجع لنفس المثال في فهرس المراجعة'},
  {lesson:19,index:'incident-case-index',name:'قراءة الأعطال',count:23,query:'العدّاد رجع للصفر',target:'incident-example-counter-reset',foreign:'#qa-proof-keyboard-path',back:'ارجع لنفس المثال في فهرس الأعطال'},
] as const;

for(const set of sets){
  const path='/learn/production/'+set.lesson;
  const indexPath=path+'#'+set.index;
  test('production '+set.lesson+' finder exposes exactly its own native case titles and supports keyboard return',async({page})=>{
    await page.setViewportSize({width:320,height:800});
    await page.goto(indexPath);
    const search=page.getByRole('search',{name:'بحث أمثلة '+set.name,exact:true});
    const field=search.getByRole('searchbox');
    const list=search.locator('a[data-production-case-result]');
    const nav=page.getByRole('navigation',{name:'أمثلة '+set.name,exact:true});
    const links=nav.getByRole('link');
    const actual=await links.evaluateAll(nodes=>nodes.map(node=>{
      const href=node.getAttribute('href')!;
      const target=document.getElementById(href.slice(1))!;
      return {href,title:target.textContent!.replace(/\s+/g,' ').trim(),tag:target.tagName,group:node.closest('section')?.querySelector('h4')?.textContent?.trim()??document.querySelector('#incident-case-index')?.textContent?.trim()};
    }));
    expect(actual).toHaveLength(set.count);
    for(const item of actual){
      expect(item.tag).toBe('SUMMARY');
      await field.fill(item.href);
      await expect(list).toHaveCount(1);
      await expect(list.first()).toHaveAttribute('href',item.href);
      await expect(list.first()).toHaveAccessibleName('افتح الحالة: '+item.title);
      expect(item.group).toBeTruthy();
      await expect(list.first()).toHaveAccessibleDescription(item.group!);
    }
    // Query a whole native group: each visible result refers to its own
    // visible group label, and no duplicate ID can make the description stale.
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
    await field.fill(set.query);
    const result=search.locator('a[data-production-case-result][href="#'+set.target+'"]');
    await expect(result).toHaveCount(1);
    // Exact target is also a useful copy/pasted fragment query.
    await field.fill('#'+set.target);
    await expect(list).toHaveCount(1);
    await field.press('Enter');
    await expect(list.first()).toBeFocused();
    await expect(page).toHaveURL(indexPath);
    expect((await list.first().boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await list.first().press('Enter');
    await expect(page).toHaveURL(path+'#'+set.target);
    const summary=page.locator('summary#'+set.target);
    await expect(summary).toBeFocused();
    await expect(summary.locator('..')).toHaveAttribute('open','');
    await page.goBack();
    await expect(page).toHaveURL(indexPath);
    await expect(field).toHaveValue('#'+set.target);
    await expect(list.first()).toBeFocused();
    await list.first().press('Escape');
    await expect(field).toBeFocused();
    await field.press('Escape');
    await expect(field).toHaveValue('');
    if(set.lesson===15){
      await field.fill('مراجعة طريقة الاختبار نفسها');
      await expect(list).toHaveCount(10);
    }
    if(set.lesson===16){
      for(const query of ['Accuracy','Recall','٩٠٪','مهام ضائعة']){
        await field.fill(query);
        await expect(list).toHaveCount(1);
        await expect(list.first()).toHaveAttribute('href','#draft-case-task-classification');
      }
      await field.fill('كيف نقارن جودة الردود');
      await expect(list).toHaveCount(8);
      await field.fill('قاعدة أسئلة بسيطة');
      await expect(list).toHaveCount(1);
      await expect(list).toHaveAttribute('href','#draft-case-faq-baseline');
      await field.fill('M-01'); // answer-only data, not an indexed heading
      await expect(list).toHaveCount(0);
    }
    for(const query of [set.foreign,'https://outside.invalid/#'+set.target,path+'#'+set.target,'#unknown']){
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
      await expect(page).toHaveURL(indexPath);
    }
    await expect(links).toHaveCount(set.count);
    await page.emulateMedia({media:'print'});
    await expect(search).toBeHidden();
    await page.emulateMedia({media:'screen'});
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
  });

  test('production '+set.lesson+' full index and return remain native without JavaScript',async({browser,baseURL})=>{
    const context=await browser.newContext({baseURL,javaScriptEnabled:false,viewport:{width:320,height:800}});
    try{
      const page=await context.newPage();
      await page.goto(indexPath);
      await expect(page.getByRole('search',{name:'بحث أمثلة '+set.name,exact:true})).toHaveCount(0);
      await expect(page.getByText('فهرس الحالات الكامل متاح بالأسفل بدون JavaScript؛ استخدم بحث المتصفح باسم الحالة أو المجموعة.',{exact:true})).toBeVisible();
      const nav=page.getByRole('navigation',{name:'أمثلة '+set.name,exact:true});
      await expect(nav.getByRole('link')).toHaveCount(set.count);
      const link=nav.locator('a[href="#'+set.target+'"]');
      await link.press('Enter');
      const summary=page.locator('summary#'+set.target);
      await expect(summary).toBeFocused();
      if(await summary.locator('..').getAttribute('open')===null)await summary.press('Enter');
      await summary.locator('..').getByRole('link',{name:set.back,exact:true}).press('Enter');
      await expect(link).toBeFocused();
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }finally{await context.close();}
  });
}

test('incident finder excludes ambiguous duplicate target and preserves a real neighboring case',async({page})=>{
  let release!:()=>void;
  const gate=new Promise<void>(resolve=>{release=resolve;});
  await page.route('**/_next/static/**/*.js',async route=>{await gate;await route.continue();});
  try{
    await page.goto('/learn/production/19#incident-case-index',{waitUntil:'commit'});
    const summary=page.locator('summary#incident-example-counter-reset');
    await expect(summary).toBeVisible();
    // Deliberately create an ambiguous target outside the hydrated lesson tree.
    await summary.evaluate(element=>{
      const duplicate=document.createElement('span');
      duplicate.id=element.id;
      document.body.append(duplicate);
    });
    release();
    const field=page.getByRole('search',{name:'بحث أمثلة قراءة الأعطال'}).getByRole('searchbox');
    const list=page.locator('a[data-production-case-result]');
    await field.fill('#incident-example-counter-reset');
    await expect(list).toHaveCount(0);
    await field.fill('#incident-example-stale-sample');
    await expect(list).toHaveCount(1);
    await expect(list).toHaveAttribute('href','#incident-example-stale-sample');
  }finally{release();}
});

test('draft finder keeps enlarged search result, native answer and worksheet available without an extra activation',async({page})=>{
  const route='/learn/production/16', target='draft-case-task-classification';
  await page.setViewportSize({width:320,height:800});
  await page.goto(route+'#draft-case-index');
  const search=page.getByRole('search',{name:'بحث أمثلة مراجعة اقتراح الذكاء'});
  const field=search.getByRole('searchbox'), result=search.locator('a[data-production-case-result]');
  await field.fill('Precision');
  await expect(result).toHaveCount(1);
  await page.evaluate(()=>document.documentElement.style.setProperty('font-size','32px','important'));
  await field.press('Enter');
  await expect(result).toBeFocused();
  const box=(await result.boundingBox())!;
  expect(box.height).toBeGreaterThanOrEqual(44);
  expect(box.width).toBeGreaterThanOrEqual(44);
  expect(box.x).toBeGreaterThanOrEqual(0);
  expect(box.x+box.width).toBeLessThanOrEqual(320);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
  // Record the actual native disclosure state in the click event, before
  // asynchronous hash navigation can run its own reveal handler.
  await page.evaluate(()=>{
    const observations:{id:string;open:boolean}[]=[];
    Object.assign(window,{classificationNavigation:observations});
    document.addEventListener('click',event=>{
      const link=event.target instanceof Element? event.target.closest('a[href^="#"]'):null;
      const id=link?.getAttribute('href')?.slice(1);
      if(id==='draft-case-task-classification'||id==='ai-evaluation-worksheet'){
        observations.push({id,open:document.getElementById(id)?.closest('details')?.open===true});
      }
    });
  });
  await result.press('Enter');
  const summary=page.locator('#'+target),details=summary.locator('..');
  await expect(summary).toBeFocused();
  await expect(details).toHaveAttribute('open','');
  await expect(details.getByText('اكشف الفرق بين الدقّة والاسترجاع وصحة الاقتراحات',{exact:true})).toBeVisible();
  await details.getByRole('link',{name:'افتح قالب توثيق تصنيف المهام'}).press('Enter');
  const worksheet=page.locator('#ai-evaluation-worksheet');
  await expect(worksheet).toBeFocused();
  await expect(worksheet.locator('..')).toHaveAttribute('open','');
  await expect(worksheet.locator('..').getByRole('textbox',{name:'قالب Markdown'})).toHaveValue(/إذا قيّمت تصنيف وجود مهمة/);
  expect(await page.evaluate(()=>Reflect.get(window,'classificationNavigation'))).toEqual([{id:target,open:true},{id:'ai-evaluation-worksheet',open:true}]);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
  await page.goBack();
  await expect(page).toHaveURL(route+'#'+target);
  await expect(summary).toBeFocused();
  await page.goBack();
  await expect(page).toHaveURL(route+'#draft-case-index');
  await expect(result).toBeFocused();
  await expect(field).toHaveValue('Precision');
  await result.press('Escape');
  await expect(field).toBeFocused();
  expect(await page.evaluate(()=>Object.keys(localStorage).some(key=>key.includes('draft-case-query')))).toBe(false);
});

test('draft finder preserves native target validation with delayed scripts',async({page})=>{
  let release!:()=>void;
  const gate=new Promise<void>(resolve=>{release=resolve;});
  await page.route('**/_next/static/**/*.js',async route=>{await gate;await route.continue();});
  try{
    await page.goto('/learn/production/16#draft-case-index',{waitUntil:'commit'});
    await expect(page.locator('#draft-index-entry-draft-case-task-classification')).toBeVisible();
    await expect(page.getByText('فهرس الحالات الكامل متاح بالأسفل بدون JavaScript؛ استخدم بحث المتصفح باسم الحالة أو المجموعة.',{exact:true})).toBeVisible();
    await page.locator('#draft-index-entry-draft-case-task-classification').evaluate(node=>node.setAttribute('href','#draft-case-stale'));
    await page.locator('summary#draft-case-source-access').evaluate(node=>{
      const duplicate=document.createElement('span');duplicate.id=node.id;document.body.append(duplicate);
    });
    release();
    const search=page.getByRole('search',{name:'بحث أمثلة مراجعة اقتراح الذكاء'});
    const field=search.getByRole('searchbox'),list=search.locator('a[data-production-case-result]');
    for(const query of ['Precision','#draft-case-source-access']){
      await field.fill(query);await expect(list).toHaveCount(0);
    }
    await field.fill('#draft-case-stale');
    await expect(list).toHaveCount(1);await expect(list).toHaveAttribute('href','#draft-case-stale');
  }finally{release();}
});

test('draft search return does not steal focus if a different control receives it during Back',async({page})=>{
  const route='/learn/production/16';
  await page.goto(route+'#draft-case-index');
  const search=page.getByRole('search',{name:'بحث أمثلة مراجعة اقتراح الذكاء'});
  const field=search.getByRole('searchbox'),result=search.locator('a[data-production-case-result]');
  await field.fill('Precision');
  await field.press('Enter');
  await result.press('Enter');
  await expect(page.locator('#draft-case-task-classification')).toBeFocused();
  await page.evaluate(()=>{
    // The capture listener queues a focus choice before the finder's own
    // animation frame, but after native fragment focus restoration.
    window.addEventListener('popstate',()=>{
      requestAnimationFrame(()=>{
        document.getElementById('draft-case-query')?.focus({preventScroll:true});
        Object.assign(window,{draftFocusFixture:document.activeElement?.id});
      });
    },{once:true,capture:true});
  });
  await page.goBack();
  await expect(page).toHaveURL(route+'#draft-case-index');
  await page.evaluate(()=>new Promise<void>(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))));
  expect(await page.evaluate(()=>Reflect.get(window,'draftFocusFixture'))).toBe('draft-case-query');
  await expect(field).toBeFocused();
  await expect(field).toHaveValue('Precision');
  await expect(result).toHaveCount(1);
});
