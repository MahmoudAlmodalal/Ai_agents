import { expect, test } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { getAllTopics } from '../src/lib/topicRegistry';

const route='/learn/examples';
const name='read_revalidation_lab.mjs';
const anchor='api-read-revalidation-proof';
const target='/learn/frontend-backend-integration#'+anchor;
const key='frontend-backend-integration#'+anchor;

for(const javaScriptEnabled of [true,false]){
  test('explicit code-header filenames are visible natively and linked to actual headings, scripts '+javaScriptEnabled,async({browser,baseURL})=>{
    const context=await browser.newContext({baseURL,javaScriptEnabled,viewport:{width:320,height:800}});
    try{
      const page=await context.newPage();
      await page.goto(route);
      const actual=await page.locator('a[data-authored-example]').evaluateAll(links=>links.flatMap(link=>{
        const names=Array.from(link.parentElement!.querySelectorAll('[data-example-code-filename]')).map(x=>x.textContent);
        return names.length?[{key:link.getAttribute('data-authored-example'),names}]:[];
      }));
      // Independently inspect real authored DOM: the labeled section, heading,
      // return marker and explicit code header must all belong to that example.
      const expected=await page.evaluate(topics=>topics.flatMap(topic=>{
        const dom=document.createElement('template');
        dom.innerHTML=topic.html;
        return [...dom.content.querySelectorAll('h3[id],h4[id]')].flatMap(heading=>{
          const region=heading.closest('[aria-labelledby="'+heading.id+'"]');
          if(!region||region.querySelectorAll('h3[id],h4[id]').length!==1||
             !region.querySelector('pre code'))return [];
          const comments=document.createTreeWalker(region,NodeFilter.SHOW_COMMENT);
          const slots:string[]=[];
          while(comments.nextNode())slots.push(comments.currentNode.nodeValue!.trim());
          if(slots.filter(value=>value==='reader-example-return:'+heading.id).length!==1)return [];
          const names=[...new Set([...region.querySelectorAll('.code-header .code-lang')].flatMap(el=>
            el.textContent!.split('·').map(part=>part.trim()).filter(part=>/^[a-z0-9][a-z0-9_-]{0,79}\.(?:py|mjs|cjs|js|jsx|ts|tsx|sh|html|css|sql|json|yaml|yml)$/.test(part)||
              (topic.slug==='nextjs-app-router'&&heading.id==='next-template-boundary-proof'&&part==='app/layout-lab/template.jsx')||
              (topic.slug==='vercel-frontend-deployment'&&heading.id==='next-server-render-env-proof'&&part==='app/render-dynamic-lab/page.jsx'))))];
          return names.length?[{key:topic.slug+'#'+heading.id,names}]:[];
        });
      }),getAllTopics().map(topic=>({slug:topic.slug,html:topic.htmlContent})));
      expect(actual).toEqual(expected);
      expect(actual.length).toBeGreaterThan(100);
      console.log('Indexed actual code-header names',actual.length,actual.flatMap(entry=>entry.names).length);
      const link=page.locator('a[data-authored-example="'+key+'"]');
      const info=link.locator('..').locator('[data-example-code-filename]');
      await expect(info).toHaveText(name);
      await expect(info).toHaveAttribute('dir','ltr');
      await expect(link.locator('..')).toContainText('ليس رابط تنزيل');
      expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await link.press('Enter');
      await expect(page).toHaveURL(target);
      const heading=page.locator('#'+anchor);
      await expect(heading).toBeFocused();
      await expect(heading.locator('..').locator('.code-header .code-lang')).toContainText(name);
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }finally{await context.close();}
  });
}

test('a copy-only filename can be recovered from training-file search through the example finder',async({page})=>{
  await page.setViewportSize({width:320,height:800});
  let downloads=0;page.on('download',()=>downloads++);
  await page.goto('/learn/training-files');
  const training=page.getByRole('search',{name:'بحث أسماء ملفات التدريب'});
  await training.getByRole('searchbox').fill(name);
  await expect(training.getByRole('status')).toContainText('أسماء رؤوس الكود المطابقة:');
  await expect(training.locator('a[data-training-code-result]')).toHaveAttribute('href',target);
  const alternative=training.getByRole('link',{name:'فهرس أمثلة الشرح',exact:true});
  await alternative.press('Enter');
  await expect(page).toHaveURL(route);
  const search=page.getByRole('search',{name:'بحث أمثلة وأقسام الشرح'});
  const field=search.getByRole('searchbox'), results=search.locator('a[data-example-result]');
  for(const query of [name,'“READ_REVALIDATION_LAB.MJS”']){
    await field.fill(query);
    await expect(results).toHaveCount(1);
    await expect(results.first()).toHaveAttribute('href',target);
    await expect(search.locator('[data-example-code-filename]')).toHaveText(name);
    await expect(search).toContainText('ليس رابط تنزيل');
    await field.press('Enter');
    await expect(results.first()).toBeFocused();
    await expect(page).toHaveURL(route);
  }
  for(const query of ['folder/'+name,'/tmp/'+name,'https://foreign.invalid/'+name,'unlisted_revalidation.mjs']){
    await field.fill(query);
    await expect(results).toHaveCount(0);
    const status=search.getByRole('status');
    await field.press('Enter');
    await expect(status).toBeFocused();
    await expect(status).toContainText('ما لقينا عنوان مطابق');
    await expect(page).toHaveURL(route);
    await status.press('Escape');
    await expect(field).toBeFocused();
    await expect(field).toHaveValue(query);
  }
  await field.fill(name);
  await field.press('Enter');
  await results.first().press('Enter');
  await expect(page).toHaveURL(target);
  await expect(page.locator('#'+anchor)).toBeFocused();
  await expect(page.locator('#'+anchor).locator('..').getByRole('link',{name:'تنزيل المصدر',exact:true})).toHaveCount(0);
  await page.goBack();
  await expect(page).toHaveURL(route);
  await expect(field).toHaveValue(name);
  await expect(results.first()).toBeFocused();
  await results.first().press('Escape');
  await expect(field).toBeFocused();
  await field.press('Escape');
  await expect(field).toHaveValue('');
  expect(downloads).toBe(0);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
});

test('README copy-only Python and Node examples resolve to their exact indexed headings without a download',async({page,context})=>{
  await page.setViewportSize({width:320,height:800});
  const guide=readFileSync('README.md','utf8').split('**أمثلة للنسخ فقط**')[1]?.split('ملفات المخططات ليست صورًا جاهزة')[0]??'';
  const items=[...guide.matchAll(/^- `([\w.-]+)` → `(\/learn\/[\w-]+#[\w-]+)`:/gm)].map(([,file,href])=>({file,href}));
  expect(items).toEqual([
    {file:'cache_filter_key_lab.py',href:'/learn/redis-optional-infrastructure#cache-filter-key-proof'},
    {file:'csv_literal_cells_lab.py',href:'/learn/python-backend-foundation#python-csv-literal-cells-proof'},
    {file:'json_id_precision_lab.mjs',href:'/learn/backend-architecture-api-contracts#api-json-id-precision-proof'},
    {file:'empty_loop_lab.mjs',href:'/learn/full-stack-journey-testing#test-empty-loop-proof'},
  ]);
  for(const item of items){
    const line=guide.split('\n').find(line=>line.startsWith('- `'+item.file+'`'))!;
    expect(line).toContain(item.file.endsWith('.py')?'Python 3.11+':'Node.js 24');
    expect(line).toContain((item.file.endsWith('.py')?'python ':'node ')+item.file);
    if(item.file==='empty_loop_lab.mjs')expect(line).toContain('Playwright وChromium');
    if(item.file==='json_id_precision_lab.mjs')expect(line).toContain('دون حزم إضافية');
  }
  let downloads=0;page.on('download',()=>downloads++);
  await context.grantPermissions(['clipboard-read','clipboard-write']);
  for(const item of items){
    await page.goto('/learn/training-files');
    const training=page.getByRole('search',{name:'بحث أسماء ملفات التدريب'});
    const trainingField=training.getByRole('searchbox');
    await trainingField.fill(item.file.replace(/\.(?:py|mjs)$/,''));
    const codeResult=training.locator('a[data-training-code-result]');
    await expect(training.getByRole('status')).toContainText('أسماء رؤوس الكود المطابقة:');
    await expect(codeResult).toHaveCount(1);
    await expect(codeResult).toHaveAttribute('href',item.href);
    await expect(training.locator('a[data-file-result]')).toHaveCount(0);
    await trainingField.press('Enter');
    await expect(codeResult).toBeFocused();
    await codeResult.press('Enter');
    await expect(page).toHaveURL(item.href);
    await page.goBack();
    await expect(trainingField).toHaveValue(item.file.replace(/\.(?:py|mjs)$/,''));
    await expect(codeResult).toBeFocused();
    await page.goto(route);
    const search=page.getByRole('search',{name:'بحث أمثلة وأقسام الشرح'});
    const field=search.getByRole('searchbox');
    await expect(field).toHaveAccessibleName('ابحث بعنوان المثال أو رقم الموضوع أو اسم ملف الكود');
    const result=search.locator('a[data-example-result]');
    for(const query of [item.file,item.file.replace(/\.(?:py|mjs)$/,''),item.file.replace(/\.(p|m)(?:y|js)$/,'.$1')]){
      await field.fill(query);
      await expect(result).toHaveCount(1);
      await expect(result).toHaveAttribute('href',item.href);
      await expect(search).toContainText('ليس رابط تنزيل');
      await field.press('Enter');
      await expect(result).toBeFocused();
    }
    await result.press('Enter');
    await expect(page).toHaveURL(item.href);
    const heading=page.locator('#'+item.href.split('#')[1]);
    await expect(heading).toBeFocused();
    const section=heading.locator('..');
    await expect(section.locator('.code-header .code-lang')).toContainText(item.file);
    await expect(section.locator('a[download="'+item.file+'"]')).toHaveCount(0);
    await expect(section.getByRole('link',{name:/نزّل سجل التدريب الفارغ للمثال/})).toHaveCount(1);
    const source=await section.locator('pre code').textContent();
    const copy=section.locator('.code-container .copy-btn');
    await expect(copy).toHaveCount(1);
    await copy.press('Enter');
    await expect.poll(()=>page.evaluate(()=>navigator.clipboard.readText())).toBe(source);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
  }
  expect(downloads).toBe(0);
});

test('directory code results lead to the exact local lesson card or honest missing-copy guidance',async({page,context})=>{
  test.setTimeout(120000);
  await page.setViewportSize({width:320,height:800});
  const slug='frontend-backend-integration';
  const savedHref='/saved#saved-lesson-'+slug;
  const query='read_revalidation_lab';
  const journeys=[
    {route:'/learn/examples',search:'بحث أمثلة وأقسام الشرح',selector:'a[data-example-saved-result]'},
    {route:'/learn/training-files',search:'بحث أسماء ملفات التدريب',selector:'a[data-training-code-saved-result]'},
  ];
  let downloads=0;page.on('download',()=>downloads++);
  for(const journey of journeys){
    await page.goto(journey.route);
    const search=page.getByRole('search',{name:journey.search});
    const input=search.getByRole('searchbox');
    await input.fill(query);
    const shortcut=search.locator(journey.selector);
    await expect(shortcut).toHaveCount(1);
    await expect(shortcut).toHaveAttribute('href',savedHref);
    expect((await shortcut.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await shortcut.press('Enter');
    await expect(page).toHaveURL(savedHref);
    const missing=page.getByRole('region',{name:'النسخة المطلوبة مش موجودة هون'});
    await expect(missing).toBeVisible();
    await expect(missing).toBeFocused();
    await expect(missing).toContainText('الرابط بحدّ ذاته ما بينقل النسخة');
    await expect(missing.getByRole('link',{name:'افتح أدوات حفظ نفس الدرس'})).toHaveAttribute('href','/learn/'+slug+'#reader-save-tools');
    await expect(page.locator('h2[id^="saved-lesson-"]')).toHaveCount(0);
    await page.goBack();
    await expect(input).toHaveValue(query);
    await expect(shortcut).toBeFocused();
  }
  await page.goto('/learn/'+slug);
  await expect.poll(()=>page.evaluate(()=>Boolean(navigator.serviceWorker?.controller)),{timeout:20000}).toBe(true);
  const save=page.getByRole('button',{name:'حفظ للمطالعة بدون إنترنت',exact:true});
  await expect(save).toBeEnabled();
  await save.press('Enter');
  await expect(page.getByRole('button',{name:'إزالة النسخة المحفوظة بدون إنترنت',exact:true})).toBeVisible({timeout:60000});
  for(const journey of journeys){
    await page.goto(journey.route);
    const search=page.getByRole('search',{name:journey.search});
    const input=search.getByRole('searchbox');
    await input.fill(query);
    const shortcut=search.locator(journey.selector);
    await shortcut.press('Enter');
    await expect(page).toHaveURL(savedHref);
    const heading=page.locator('#saved-lesson-'+slug);
    await expect(heading).toBeVisible();
    await expect(heading).toBeFocused();
    await expect(page.getByRole('region',{name:'النسخة المطلوبة مش موجودة هون'})).toHaveCount(0);
    await expect(page.getByRole('searchbox',{name:'ابحث في الدروس المحفوظة'})).toHaveValue('');
    await page.goBack();
    await expect(input).toHaveValue(query);
    await expect(shortcut).toBeFocused();
  }
  await page.goto(savedHref);
  await expect(page.locator('#saved-lesson-'+slug)).toBeVisible();
  await context.addInitScript(()=>Object.defineProperty(navigator,'onLine',{configurable:true,value:false}));
  const cdp=await context.newCDPSession(page);
  await cdp.send('Network.enable');await cdp.send('Network.setCacheDisabled',{cacheDisabled:true});
  await context.setOffline(true);
  expect((await page.reload())?.fromServiceWorker()).toBe(true);
  const savedSearch=page.getByRole('searchbox',{name:'ابحث في الدروس المحفوظة'});
  await savedSearch.fill('code: '+query);
  const cached=page.locator('a[data-saved-offline-example-slug="'+slug+'"][href="'+target+'"]');
  await expect(cached).toHaveCount(1);
  await savedSearch.press('Enter');
  await expect(cached).toBeFocused();
  expect(downloads).toBe(0);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
});
