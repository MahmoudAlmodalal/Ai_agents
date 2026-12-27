import {expect,test} from '@playwright/test';
import {getAllTopics} from '../src/lib/topicRegistry';

const slug='linux-server-operations';
const route='/learn/'+slug;
const index=route+'#reader-example-index-open';
const catalog='/learn/examples#examples-topic-'+slug;
const name='افتح مجموعة هذا الموضوع في فهرس أمثلة الموقع عند الاتصال';
const example='linux-resolved-path-proof';

for(const javaScriptEnabled of [true,false]){
  test('reader native example directory shortcut opens exact topic group scripts '+javaScriptEnabled,async({browser,baseURL})=>{
    const context=await browser.newContext({baseURL,javaScriptEnabled,viewport:{width:320,height:800}});
    try{
      const page=await context.newPage();
      await page.goto(index);
      const link=page.getByRole('link',{name,exact:true});
      await expect(link).toHaveAttribute('href',catalog);
      await expect(link).toHaveAccessibleDescription(/يحتاج اتصالًا بالإنترنت.*حفظ الدرس وحده ما بحفظ الفهرس العام.*resources\/examples.html/);
      expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await link.press('Enter');
      await expect(page).toHaveURL(catalog);
      const group=page.locator('#examples-topic-'+slug);
      await expect(group).toBeFocused();
      await expect(group).toBeInViewport();
      const shortcut=page.locator('a[data-topic-example-index="'+slug+'"]');
      await page.keyboard.press('Tab');
      await expect(shortcut).toBeFocused();
      expect((await shortcut.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await expect(shortcut).toHaveAccessibleName('افتح فهرس أمثلة الدرس · موضوع 51');
      await shortcut.press('Enter');
      await expect(page).toHaveURL(index);
      const local=page.locator('#reader-example-index-open');
      await expect(local).toBeFocused();
      await expect(local.locator('..')).toHaveAttribute('open','');
      await expect(page.locator('#reader-example-index-link-'+example)).toBeVisible();
      await expect(page.locator('#reader-example-index-link-'+example)).toHaveAttribute('aria-describedby',/.+/);
      await expect(link).toBeVisible();
      await link.press('Enter');
      await expect(page).toHaveURL(catalog);
      await expect(group).toBeFocused();

      const target=page.locator('a[data-authored-example="'+slug+'#'+example+'"]');
      await target.press('Enter');
      await expect(page).toHaveURL(route+'#'+example);
      await expect(page.locator('#'+example)).toBeFocused();
      await page.goBack();
      await expect(page).toHaveURL(catalog);
      await expect(group).toBeVisible();
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }finally{await context.close();}
  });
}

test('built native reader shortcuts target every actual authored topic group',async({page,request})=>{
  const topics=getAllTopics();
  expect(topics).toHaveLength(58);
  await page.goto('/learn/examples');
  const groupIds=await page.locator('h3[id^="examples-topic-"]').evaluateAll(nodes=>nodes.map(node=>node.id));
  expect(groupIds).toHaveLength(58);
  const shortcuts=page.locator('a[data-topic-example-index]');
  expect(await shortcuts.evaluateAll(nodes=>nodes.map(node=>({
    slug:node.getAttribute('data-topic-example-index'),
    href:node.getAttribute('href'),name:node.getAttribute('aria-label'),
  })))).toEqual(topics.map(topic=>({
    slug:topic.slug,href:'/learn/'+topic.slug+'#reader-example-index-open',
    name:'افتح فهرس أمثلة الدرس · موضوع '+topic.number,
  })));
  expect(await shortcuts.evaluateAll(nodes=>nodes.every(node=>node.getBoundingClientRect().height>=44))).toBe(true);

  for(const topic of topics){
    const res=await request.get('/learn/'+topic.slug);
    expect(res.ok(),topic.slug).toBe(true);
    const html=await res.text();
    const {hrefs,targets}=await page.evaluate(source=>{
      const t=document.createElement('template');
      t.innerHTML=source;
      return {hrefs:[...t.content.querySelectorAll('[data-reader-example-directory] a')].map(a=>a.getAttribute('href')),targets:[...t.content.querySelectorAll('#reader-example-index-open')].map(el=>({tabindex:el.getAttribute('tabindex'),hasExamples:!!el.closest('details')?.querySelector('li a[href^="#"]')}))};
    },html);
    const id='examples-topic-'+topic.slug;
    expect(groupIds).toContain(id);
    expect(hrefs,topic.slug).toEqual(['/learn/examples#'+id]);
    expect(targets,topic.slug).toEqual([{tabindex:'-1',hasExamples:true}]);
  }
});

test('disconnect pauses only the catalog link, retains focus and keeps the local index usable',async({page,context})=>{
  await page.setViewportSize({width:320,height:800});
  await page.goto(index);
  await expect.poll(()=>page.evaluate(()=>Boolean(navigator.serviceWorker?.controller)),{timeout:20000}).toBe(true);
  const link=page.getByRole('link',{name,exact:true});
  const panel=page.locator('[data-reader-example-directory]');
  await expect(link).toHaveAttribute('href',catalog);
  const read=page.locator('#reader-example-index-link-'+example);
  await link.focus();
  await context.setOffline(true);
  await expect(link).toHaveAttribute('aria-disabled','true');
  await expect(link).not.toHaveAttribute('href',/.+/);
  await expect(link).toBeFocused();
  await expect(panel.getByRole('status')).toContainText('المتصفح بدون اتصال');
  await link.press('Enter');
  await expect(page).toHaveURL(index);
  await expect(link).toBeFocused();
  await context.setOffline(false);
  await expect(link).toHaveAttribute('href',catalog);
  await expect(link).toBeFocused();
  await expect(panel.getByRole('status')).toHaveCount(0);
  await context.setOffline(true);
  await expect(link).toHaveAttribute('aria-disabled','true');
  await read.press('Enter');
  await expect(page).toHaveURL(route+'#'+example);
  const heading=page.locator('#'+example);
  await expect(heading).toBeFocused();
  await context.setOffline(false);
  await expect(link).toHaveAttribute('href',catalog);
  await expect(heading).toBeFocused();
});

test('a genuinely cached fresh offline reader does not claim the site directory is stored',async({page,context})=>{
  test.setTimeout(120000);
  await page.setViewportSize({width:320,height:800});
  await page.goto(route);
  await expect.poll(()=>page.evaluate(()=>Boolean(navigator.serviceWorker?.controller)),{timeout:20000}).toBe(true);
  await page.getByRole('button',{name:'حفظ للمطالعة بدون إنترنت',exact:true}).press('Enter');
  await expect(page.getByRole('button',{name:'إزالة النسخة المحفوظة بدون إنترنت',exact:true})).toBeVisible({timeout:60000});
  await page.close();
  await context.setOffline(true);
  // Browser network emulation can disagree with navigator.onLine on a fresh
  // Chromium tab. Use the explicit browser signal as well as real offline.
  await context.addInitScript(()=>Object.defineProperty(navigator,'onLine',{configurable:true,value:false}));
  const fresh=await context.newPage();
  await fresh.setViewportSize({width:320,height:800});
  const cdp=await context.newCDPSession(fresh);
  await cdp.send('Network.enable');
  await cdp.send('Network.setCacheDisabled',{cacheDisabled:true});
  expect((await fresh.goto(index))?.fromServiceWorker()).toBe(true);
  const link=fresh.getByRole('link',{name,exact:true});
  await expect(link).toHaveAttribute('aria-disabled','true');
  await expect(link).not.toHaveAttribute('href',/.+/);
  await expect(link).toHaveAccessibleDescription(/حفظ الدرس وحده ما بحفظ الفهرس العام.*المتصفح بدون اتصال/);
  await link.press('Enter');
  await expect(fresh).toHaveURL(index);
  await fresh.locator('#reader-example-index-link-'+example).press('Enter');
  await expect(fresh).toHaveURL(route+'#'+example);
  await expect(fresh.locator('#'+example)).toBeFocused();
  expect(await fresh.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
  await fresh.emulateMedia({media:'print'});
  await expect(fresh.locator('[data-reader-example-directory]')).toBeHidden();
});
