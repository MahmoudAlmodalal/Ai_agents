import {expect,test} from '@playwright/test';

const sets=[
  {lesson:15,index:'qa-evidence-example-index',name:'أدلة الاختبار',count:27,query:'الكِيبورد',target:'qa-proof-keyboard-path',foreign:'#incident-example-no-errors',back:'ارجع لنفس المثال في فهرس الاختبار'},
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
      return {href,title:target.textContent!.replace(/\s+/g,' ').trim(),tag:target.tagName};
    }));
    expect(actual).toHaveLength(set.count);
    for(const item of actual){
      expect(item.tag).toBe('SUMMARY');
      await field.fill(item.href);
      await expect(list).toHaveCount(1);
      await expect(list.first()).toHaveAttribute('href',item.href);
      await expect(list.first()).toHaveAccessibleName('افتح الحالة: '+item.title);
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
    for(const query of [set.foreign,'https://outside.invalid/#'+set.target,path+'#'+set.target,'#unknown']){
      await field.fill(query);
      await expect(list).toHaveCount(0);
      await expect(search.getByRole('status')).toContainText('ما لقينا حالة مطابقة');
      await field.press('Enter');
      await expect(field).toBeFocused();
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
