import {expect,test} from '@playwright/test';

const cases=[
  {lesson:15,index:'qa-evidence-example-index',title:'أمثلة أدلة الاختبار',search:'بحث أمثلة أدلة الاختبار',sheet:'qa-evidence-worksheet',link:'افتح أمثلة أدلة الاختبار',count:27},
  {lesson:18,index:'release-case-index',title:'أمثلة قرار الإصدار',search:'بحث أمثلة قرار الإصدار',sheet:'release-decision-worksheet',link:'افتح أمثلة قرار الإصدار',count:24},
  {lesson:19,index:'incident-case-index',title:'أمثلة قراءة الأعطال',search:'بحث أمثلة قراءة الأعطال',sheet:'incident-runbook-worksheet',link:'ارجع لفهرس أمثلة الأعطال',count:23},
] as const;

for(const item of cases){
  const path='/learn/production/'+item.lesson;
  test('case index entry '+item.lesson+' opens the search in the viewport and as the next keyboard control',async({page})=>{
    await page.setViewportSize({width:320,height:800});
    await page.goto(path+'#'+item.sheet);
    const sheet=page.locator('summary#'+item.sheet);
    await expect(sheet.locator('..')).toHaveAttribute('open','');
    const link=sheet.locator('..').getByRole('link',{name:item.link,exact:true});
    const search=page.getByRole('search',{name:item.search,exact:true});
    await expect(search).toBeAttached();
    await link.press('Enter');
    const heading=page.locator('#'+item.index);
    const field=search.getByRole('searchbox');
    await expect(heading).toHaveText(item.title);
    await expect(page).toHaveURL(path+'#'+item.index);
    await expect(heading).toBeFocused();
    await expect(heading).toBeInViewport();
    const geometry=await field.boundingBox();
    console.log('index-entry',item.lesson,'search y',geometry?.y,'height',geometry?.height);
    await expect(field).toBeInViewport({ratio:1});
    await page.keyboard.press('Tab');
    await expect(field).toBeFocused();
    await expect(page.getByRole('navigation',{name:item.title,exact:true}).getByRole('link')).toHaveCount(item.count);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    await page.goto('/learn/production');
    await page.goto(path+'#'+item.index);
    await expect(field).toBeVisible();
    await expect(heading).toBeInViewport();
    await expect(field).toBeInViewport({ratio:1});
  });

  test('case index entry '+item.lesson+' retains native next link with scripts disabled',async({browser,baseURL})=>{
    const context=await browser.newContext({baseURL,javaScriptEnabled:false,viewport:{width:320,height:800}});
    try{
      const page=await context.newPage();
      await page.goto(path+'#'+item.sheet);
      const sheet=page.locator('summary#'+item.sheet);
      if(await sheet.locator('..').getAttribute('open')===null)await sheet.press('Enter');
      await sheet.locator('..').getByRole('link',{name:item.link,exact:true}).press('Enter');
      const heading=page.locator('#'+item.index);
      await expect(heading).toHaveText(item.title);
      await expect(heading).toBeFocused();
      await expect(heading).toBeInViewport();
      await expect(page.getByRole('search',{name:item.search,exact:true})).toHaveCount(0);
      const nav=page.getByRole('navigation',{name:item.title,exact:true});
      const links=nav.getByRole('link');
      await expect(links).toHaveCount(item.count);
      await page.keyboard.press('Tab');
      await expect(links.first()).toBeFocused();
      await links.first().press('Enter');
      const summary=page.locator('summary'+(await links.first().getAttribute('href'))!);
      await expect(summary).toBeFocused();
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }finally{await context.close();}
  });
}
