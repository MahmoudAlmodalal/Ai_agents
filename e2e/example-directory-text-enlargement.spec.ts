import {expect,test,type Page} from '@playwright/test';
import {getAllTopics} from '../src/lib/topicRegistry';
import {exampleDirectory,exampleDirectoryHref,exampleDirectoryKey,searchExampleDirectory} from '../src/lib/exampleDirectory';

const route='/learn/examples';
const topics=exampleDirectory(getAllTopics());
const entries=topics.flatMap(topic=>topic.entries);
const file='app/render-dynamic-lab/page.jsx';
const match=entries.find(entry=>entry.codeFilenames.includes(file))!;
const destination=exampleDirectoryHref(match);

async function fit(page:Page,state:string,width:number,font:number){
  await page.setViewportSize({width,height:800});
  await page.evaluate(font=>{document.documentElement.style.fontSize=font+'px'},font);
  await page.waitForTimeout(200);
  const r=await page.evaluate(()=>{
    const area=document.querySelector('.example-directory-surface')!;
    area.querySelectorAll('details').forEach(el=>(el as HTMLDetailsElement).open=true);
    const nodes=[area,...area.querySelectorAll('*')].flatMap(el=>{
      const r=el.getBoundingClientRect(),s=getComputedStyle(el);
      if(!r.width||!r.height||s.visibility!=='visible'||el.closest('[aria-hidden=true],.sr-only,[hidden]')||
        el.parentElement?.closest('.overflow-x-auto,.overflow-auto,pre,svg'))return [];
      const control=el.matches('a[href],button,input,summary')&&!el.matches(':disabled,[aria-disabled=true]');
      return {tag:el.tagName,label:(el.getAttribute('aria-label')||el.textContent||el.id).trim().slice(0,80),l:r.left,r:r.right,w:r.width,h:r.height,c:el.clientWidth,sc:el.scrollWidth,display:s.display,scroll:['auto','scroll'].includes(s.overflowX),control};
    });
    const out=nodes.filter(n=>n.l<-.1||n.r>innerWidth+.1||(n.c>0&&n.sc>n.c+1&&!n.scroll&&!['inline','contents'].includes(n.display)&&n.tag!=='INPUT'));
    const small=nodes.filter(n=>n.control&&(n.tag!=='A'||['flex','inline-flex','block','grid','inline-grid'].includes(n.display))&&(n.w<43.99||n.h<43.99));
    const field=area.querySelector<HTMLInputElement>('#course-example-query');
    return {font:getComputedStyle(document.documentElement).fontSize,padding:getComputedStyle(area).paddingInlineStart,controls:nodes.filter(n=>n.control).length,out,small,scroll:area.scrollWidth,client:area.clientWidth,
      fieldWidth:field?.clientWidth??null,fieldTextWidth:field?field.clientWidth-parseFloat(getComputedStyle(field).paddingLeft)-parseFloat(getComputedStyle(field).paddingRight):null};
  });
  console.log({state,width,font,padding:r.padding,controls:r.controls,fieldWidth:r.fieldWidth,fieldTextWidth:r.fieldTextWidth});
  expect(r.font).toBe(font+'px');
  expect(r.controls).toBeGreaterThan(390);
  expect(r.scroll).toBeLessThanOrEqual(r.client+1);
  expect(r.out).toEqual([]);
  expect(r.small).toEqual([]);
  if(r.fieldWidth!==null){
    expect(r.fieldWidth).toBeGreaterThanOrEqual(100);
    expect(r.fieldTextWidth).toBeGreaterThanOrEqual(80);
  }
}
async function fourSizes(page:Page,state:string){
  for(const width of [320,1280])for(const font of [16,32])await fit(page,state,width,font);
}
async function exactIndex(page:Page){
  const observed=await page.locator('a[data-authored-example]').evaluateAll(nodes=>nodes.map(n=>({key:n.getAttribute('data-authored-example'),href:n.getAttribute('href'),label:n.getAttribute('aria-label')})));
  expect(observed).toEqual(entries.map(entry=>({key:exampleDirectoryKey(entry),href:exampleDirectoryHref(entry),label:'موضوع '+entry.number+': '+entry.label})));
  await expect(page.locator('a[data-topic-example-index]')).toHaveCount(topics.length);
}
test('scriptless example directory retains every real example and lesson index at enlarged text',async({browser,baseURL})=>{
  const context=await browser.newContext({baseURL,javaScriptEnabled:false,serviceWorkers:'block',viewport:{width:320,height:800}});
  try{
    const page=await context.newPage();await page.goto(route);await page.evaluate(()=>document.fonts.ready);
    await fourSizes(page,'scriptless');
    await exactIndex(page);
    await expect(page.getByRole('search',{name:'بحث أمثلة وأقسام الشرح'})).toHaveCount(0);
    await fit(page,'scriptless',320,32);
    const index=page.locator('a[data-authored-example="'+exampleDirectoryKey(match)+'"]');
    await expect(index.locator('..').locator('[data-example-code-filename]')).toHaveText(file);
    await expect(index.locator('..')).toContainText('ليس رابط تنزيل');
    await index.press('Enter');
    await expect(page).toHaveURL(destination);
    await expect(page.locator('#'+match.anchor)).toBeFocused();
  }finally{await context.close()}
});
test('hydrated example search keeps useful typing area and exact results with enlarged text',async({page})=>{
  await page.setViewportSize({width:320,height:800});
  let downloads=0;page.on('download',()=>downloads++);
  await page.goto(route);
  const search=page.getByRole('search',{name:'بحث أمثلة وأقسام الشرح'});
  const field=search.getByRole('searchbox');
  const results=search.locator('a[data-example-result]');
  await expect(field).toBeVisible();await page.evaluate(()=>document.fonts.ready);
  await fourSizes(page,'empty search');
  await exactIndex(page);
  const query='درس ٥١';
  await field.fill(query);
  const expected=searchExampleDirectory(query,entries);
  expect(expected.length).toBeGreaterThan(1);
  await expect(results).toHaveCount(expected.length);
  await fourSizes(page,'multiple exact lesson results');
  await field.fill('synthetic-private-note-12345678901234567890-عنصر-غير-موجود');
  await expect(results).toHaveCount(0);
  await expect(search.getByRole('status')).toContainText('ما لقينا عنوان مطابق');
  await fourSizes(page,'long no match');
  await fit(page,'long no match',320,32);
  await field.press('Enter');
  const status=search.getByRole('status');
  await expect(status).toBeFocused();
  await expect(page).toHaveURL(route);
  await status.press('Escape');
  await expect(field).toBeFocused();
  await expect(field).toHaveValue('synthetic-private-note-12345678901234567890-عنصر-غير-موجود');
  await field.press('Escape');
  await expect(field).toHaveValue('');
  await field.fill(file);
  await expect(results).toHaveCount(1);
  await expect(results.first()).toHaveAttribute('href',destination);
  await expect(search.locator('[data-example-code-filename]')).toHaveText(file);
  await expect(search).toContainText('ليس رابط تنزيل');
  await fourSizes(page,'exact code path');
  await fit(page,'exact code path',320,32);
  await field.press('Enter');await expect(results.first()).toBeFocused();
  await results.first().press('Escape');await expect(field).toBeFocused();await expect(field).toHaveValue(file);
  await field.fill(destination);
  await expect(results).toHaveCount(1);
  await expect(results.first()).toHaveAttribute('href',destination);
  await fit(page,'exact public section',320,32);
  await field.fill(file);
  await field.press('Enter');await results.first().press('Enter');
  await expect(page).toHaveURL(destination);
  await expect(page.locator('#'+match.anchor)).toBeFocused();
  await page.goBack();
  await expect(page).toHaveURL(route);
  await expect(field).toHaveValue(file);
  await expect(results.first()).toBeFocused();
  await fit(page,'restored exact search',320,32);
  expect(downloads).toBe(0);
  await exactIndex(page);
});
