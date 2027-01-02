import {expect,test,type Page} from '@playwright/test';
import {readFileSync} from 'node:fs';
import {getAllTopics} from '../src/lib/topicRegistry';

const route='/learn/react-components-state';
const target='react-listener-cleanup-proof';
const label='مختبر تنظيف الاشتراك: غيّرنا المجموعة، ليش الرد القديم لسه يشتغل؟';
test('long reader index supports exact local source search, safe keyboard navigation and unchanged native rows',async({page})=>{
  await page.setViewportSize({width:320,height:800});
  await page.goto(route+'#reader-example-index-open');
  const outer=page.locator('#reader-example-index').locator('..');
  await expect(outer).toHaveAttribute('open','');
  const original=outer.locator('a[id^="reader-example-index-link-"]');
  const before=await original.evaluateAll(links=>links.map(link=>link.getAttribute('href')));
  expect(before).toContain('#'+target);
  expect(before.length).toBeGreaterThanOrEqual(10);
  const summary=outer.locator('summary').filter({hasText:'ابحث ضمن أمثلة هذا الدرس'});
  expect((await summary.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await summary.press('Enter');
  await expect(summary).toBeFocused();
  const finder=outer.getByRole('search',{name:'بحث محلي في أمثلة الدرس'});
  const input=finder.getByRole('searchbox',{name:'عنوان المثال أو اسم الكود'});
  const status=finder.getByRole('status');
  const storage=await page.evaluate(()=>JSON.stringify({...localStorage,...sessionStorage}));
  await input.fill('listener_cleanup_lab.py');
  await expect(status).toContainText('ما لقينا عنوان أو اسم كود مطابق');
  await expect(finder.getByRole('link')).toHaveCount(0);
  await input.fill('/other/listener_cleanup_lab.mjs');
  await expect(finder.getByRole('link')).toHaveCount(0);
  await input.fill('listener_cleanup_lab.mjs');
  await expect(status).toContainText('نتائج في هذا الدرس: 1');
  const result=finder.getByRole('link',{name:'افتح المثال: '+label,exact:true});
  await expect(result).toHaveAttribute('href','#'+target);
  await expect(result).toHaveAccessibleDescription(/listener_cleanup_lab\.mjs/);
  expect((await result.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await expect(input).toHaveAttribute('dir','auto');
  const url=page.url();
  await input.press('Enter');
  await expect(result).toBeFocused();
  await expect(page).toHaveURL(url);
  await result.press('Escape');
  await expect(input).toBeFocused();
  await expect(input).toHaveValue('listener_cleanup_lab.mjs');
  await input.press('Enter');
  await result.press('Enter');
  await expect(page).toHaveURL(route+'#'+target);
  const lab=page.getByRole('region',{name:label,exact:true});
  await expect(lab.getByRole('heading',{name:label})).toBeFocused();
  await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس الدرس'}).press('Enter');
  await expect(page.locator('#reader-example-index-link-'+target)).toBeFocused();
  await expect(input).toHaveValue('listener_cleanup_lab.mjs');
  expect(await original.evaluateAll(links=>links.map(link=>link.getAttribute('href')))).toEqual(before);
  await input.fill('تنظيف الاشتراك');
  await expect(result).toBeVisible();
  await page.evaluate(()=>document.documentElement.style.fontSize='32px');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
  await input.press('Escape');
  await expect(input).toHaveValue('');
  await expect(finder.getByRole('link')).toHaveCount(0);
  expect(await page.evaluate(()=>JSON.stringify({...localStorage,...sessionStorage}))).toBe(storage);
});
test('a scriptless long reader preserves the original native example list',async({browser,baseURL})=>{
  const context=await browser.newContext({baseURL,javaScriptEnabled:false,viewport:{width:320,height:800}});
  try{
    const page=await context.newPage();await page.goto(route+'#reader-example-index-open');
    const outer=page.locator('#reader-example-index').locator('..');
    if(await outer.getAttribute('open')===null)await page.locator('#reader-example-index').press('Enter');
    const summary=outer.getByText('ابحث ضمن أمثلة هذا الدرس',{exact:true});
    await summary.press('Enter');
    await expect(summary.locator('..')).toContainText('البحث التفاعلي يحتاج JavaScript');
    await expect(outer.getByRole('search')).toHaveCount(0);
    const link=outer.locator('#reader-example-index-link-'+target);
    await expect(link).toBeVisible();await link.press('Enter');
    await expect(page.locator('#'+target)).toBeFocused();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
  }finally{await context.close();}
});
test('a newly saved reader searches the actual cached index disconnected with no HTTP cache',async({page,context})=>{
  await page.setViewportSize({width:320,height:800});await page.goto(route);
  await expect.poll(()=>page.evaluate(()=>Boolean(navigator.serviceWorker?.controller)),{timeout:20000}).toBe(true);
  const save=page.getByRole('button',{name:'حفظ للمطالعة بدون إنترنت',exact:true});
  await expect(save).toBeEnabled();await save.press('Enter');
  const saved=page.getByRole('button',{name:'إزالة النسخة المحفوظة بدون إنترنت',exact:true});
  const error=page.getByRole('group',{name:'أدوات قراءة الموضوع'}).getByRole('alert');
  await expect(saved.or(error)).toBeVisible({timeout:90000});
  if(await error.isVisible())throw Error(await error.innerText());
  const fresh=await context.newPage();await fresh.setViewportSize({width:320,height:800});
  const cdp=await context.newCDPSession(fresh);await cdp.send('Network.enable');await cdp.send('Network.setCacheDisabled',{cacheDisabled:true});
  await context.setOffline(true);
  await context.addInitScript(()=>Object.defineProperty(navigator,'onLine',{configurable:true,value:false}));
  await page.close();
  expect((await fresh.goto(route+'#reader-example-index-open'))?.fromServiceWorker()).toBe(true);
  const outer=fresh.locator('#reader-example-index').locator('..');
  await outer.getByText('ابحث ضمن أمثلة هذا الدرس',{exact:true}).press('Enter');
  const finder=outer.getByRole('search',{name:'بحث محلي في أمثلة الدرس'});
  await finder.getByRole('searchbox').fill('mutable_cursor_lab.py');
  const whole=outer.getByRole('link',{name:'ابحث في جميع أمثلة المسار عند الاتصال',exact:true});
  await expect(whole).toHaveAttribute('aria-disabled','true');
  await expect(whole).not.toHaveAttribute('href',/.+/);
  const search=finder.getByRole('searchbox');
  await search.press('Enter');
  await expect(whole).toBeFocused();
  await whole.press('Enter');
  await expect(fresh).toHaveURL(route+'#reader-example-index-open');
  await whole.press('Escape');
  await expect(search).toBeFocused();
  await expect(search).toHaveValue('mutable_cursor_lab.py');
  const filename='react-row-keys-sources.zip';
  await search.fill(filename);
  const native=finder.getByRole('link',{name:'اعرض خيار تنزيل الملف المحلي: '+filename,exact:true});
  await expect(native).toBeVisible();
  await expect(whole).toHaveCount(0);
  await search.press('Enter');
  await expect(native).toBeFocused();
  await native.press('Enter');
  const downloadLink=fresh.locator('[id="reader-training-file-'+filename+'"]');
  await expect(downloadLink).toBeFocused();
  const href=(await downloadLink.getAttribute('href'))!;
  const [download]=await Promise.all([fresh.waitForEvent('download'),downloadLink.press('Enter')]);
  expect(download.suggestedFilename()).toBe(filename);
  expect(readFileSync(await download.path())).toEqual(Buffer.from(href.split(',')[1],'base64'));
  await fresh.goBack();
  await expect(search).toHaveValue(filename);
  await expect(native).toBeFocused();
  await search.fill('listener_cleanup_lab.mjs');
  await expect(whole).toHaveCount(0);
  await expect(finder.getByRole('status')).toContainText('نتائج في هذا الدرس: 1');
  await finder.getByRole('link',{name:'افتح المثال: '+label,exact:true}).press('Enter');
  await expect(fresh.locator('#'+target)).toBeFocused();
});

// The course grows over time. Derive expected native links independently from the
// authored HTML, rather than pinning only a count that drifts when a lab is added.
// Separately rendered React exercises are explicit destinations, not HTML entries.
async function expectedNativeExampleLinks(page:Page,slug:string){
  const topic=getAllTopics().find(item=>item.slug===slug)!;
  const authored=await page.evaluate(html=>{
    const document=new DOMParser().parseFromString(html,'text/html');
    const counts=new Map<string,number>();
    for(const element of document.querySelectorAll('[id]')){
      counts.set(element.id,(counts.get(element.id)??0)+1);
    }
    return [...document.querySelectorAll('h3[id],h4[id]')].filter(heading=>
      /^[a-z][a-z0-9_-]*$/i.test(heading.id)&&!heading.id.startsWith('reader-')&&
      Boolean(heading.textContent?.trim())&&counts.get(heading.id)===1
    ).map(heading=>heading.id);
  },topic.htmlContent);
  if(slug==='react-components-state'){
    for(const id of ['react-search-practice','react-row-key-practice','react-state-queue-practice',
      'react-nested-state-practice','react-derived-selection-practice','react-subscription-practice']){
      if(!authored.includes(id))authored.push(id);
    }
  }
  return authored.map(id=>'#'+id);
}

const longReaders=[
  ['github-docs-collaboration','github-revert-scope-proof','revert_scope_lab.py'],
  ['react-components-state','react-listener-cleanup-proof','listener_cleanup_lab.mjs'],
  ['typescript-types','ts-entity-id-proof','entity_id_lab.ts'],
  ['postgresql-database-setup','postgres-not-valid-proof','postgres_not_valid_lab.mjs'],
  ['python-backend-foundation','python-runtime-mode-proof','runtime_mode_lab.py'],
  ['backend-architecture-api-contracts','api-pagination-mutable-proof','mutable_cursor_lab.py'],
  ['services-selectors','services-replay-atomicity-proof','replay_atomicity_lab.py'],
  ['frontend-backend-integration','integration-session-switch-proof','session_switch_lab.mjs'],
  ['full-stack-journey-testing','test-pipeline-status-proof','pipeline_status_lab.sh'],
  ['database-performance-engineering','db-pooled-percentile-proof','percentile_pool_lab.py'],
  ['project-handoff-package','handoff-executable-mode-proof','handoff_exec_mode_lab.py'],
] as const;

for(const [slug,anchor,filename] of longReaders){
  test(`local quick search in ${slug} reaches only its actual authored entry`,async({page})=>{
    await page.setViewportSize({width:320,height:800});
    await page.goto('/learn/'+slug+'#reader-example-index-open');
    const outer=page.locator('#reader-example-index').locator('..');
    await expect(outer).toHaveAttribute('open','');
    const native=outer.locator('a[id^="reader-example-index-link-"]');
    const expected=await expectedNativeExampleLinks(page,slug);
    expect(expected.length).toBeGreaterThanOrEqual(10);
    expect(expected).toContain('#'+anchor);
    const actual=()=>native.evaluateAll(links=>links.map(link=>link.getAttribute('href')));
    await expect.poll(actual).toEqual(expected);
    expect(await native.evaluateAll(links=>links.every(link=>{
      const id=link.getAttribute('href')?.slice(1);
      return Boolean(id&&document.getElementById(id));
    }))).toBe(true);
    const summary=outer.getByText('ابحث ضمن أمثلة هذا الدرس',{exact:true});
    await summary.press('Enter');
    const finder=outer.getByRole('search',{name:'بحث محلي في أمثلة الدرس'});
    const input=finder.getByRole('searchbox');
    const nonexistent=longReaders.find(row=>row[0]!==slug)![2];
    await input.fill(nonexistent);
    await expect(finder.getByRole('link')).toHaveCount(0);
    await expect(finder.getByRole('status')).toContainText('ما لقينا');
    await input.fill(filename);
    await expect(finder.getByRole('link')).toHaveCount(1);
    const result=finder.getByRole('link');
    await expect(result).toHaveAttribute('href','#'+anchor);
    await expect(result).toHaveAccessibleDescription(new RegExp(filename.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')));
    const before=page.url();
    await input.press('Enter');await expect(result).toBeFocused();
    await expect(page).toHaveURL(before);
    await result.press('Enter');
    await expect(page).toHaveURL('/learn/'+slug+'#'+anchor);
    await expect(page.locator('#'+anchor)).toBeFocused();
    await page.locator('section[aria-labelledby="'+anchor+'"]').getByRole('link',{name:'ارجع لنفس المثال في فهرس الدرس',exact:true}).press('Enter');
    await expect(page.locator('#reader-example-index-link-'+anchor)).toBeFocused();
    await expect(input).toHaveValue(filename);
    await expect.poll(actual).toEqual(expected);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
  });
}

test('the quick finder opens before hydration without a dead control and retains keyboard focus',async({page})=>{
  let release!:()=>void;
  const gate=new Promise<void>(resolve=>{release=resolve;});
  await page.route('**/_next/static/**/*.js',async route=>{await gate;await route.continue();});
  try{
    await page.setViewportSize({width:320,height:800});
    // Start with a plain document; a native fragment can also open the
    // ancestor asynchronously, which would race an explicit summary toggle.
    await page.goto(route,{waitUntil:'commit'});
    const outerSummary=page.locator('#reader-example-index');
    const outer=outerSummary.locator('..');
    await expect(outerSummary).toBeVisible();
    await expect(outer).not.toHaveAttribute('open','');
    await outerSummary.press('Enter');
    await expect(outer).toHaveAttribute('open','');
    const summary=outer.getByText('ابحث ضمن أمثلة هذا الدرس',{exact:true});
    await expect(summary).toBeVisible();await summary.press('Enter');
    await expect(summary).toBeFocused();
    await expect(summary.locator('..')).toContainText('البحث التفاعلي يحتاج JavaScript');
    await expect(outer.getByRole('search')).toHaveCount(0);
    release();
    const finder=outer.getByRole('search',{name:'بحث محلي في أمثلة الدرس'});
    await expect(finder).toBeVisible();
    await expect(summary).toBeFocused();
    await page.keyboard.press('Tab');
    const input=finder.getByRole('searchbox');
    await expect(input).toBeFocused();
    await input.fill('listener_cleanup_lab.mjs');
    const result=finder.getByRole('link');
    await expect(result).toHaveCount(1);
    // The initial keydown moves focus; the repeats cannot navigate.
    const current=page.url();
    await page.keyboard.down('Enter');
    await expect(result).toBeFocused();
    await page.keyboard.down('Enter');
    await page.keyboard.down('Enter');
    await page.keyboard.up('Enter');
    await expect(page).toHaveURL(current);
    await result.press('Enter');
    await expect(page).toHaveURL(route+'#'+target);
    await expect(page.locator('#'+target)).toBeFocused();
  }finally{release();}
});

test('short readers retain the native index without adding a separate search control',async({page})=>{
  await page.goto('/learn/srs#reader-example-index-open');
  const index=page.locator('#reader-example-index').locator('..');
  await expect(index).toHaveAttribute('open','');
  await expect(index.getByText('ابحث ضمن أمثلة هذا الدرس',{exact:true})).toHaveCount(0);
  await expect(index.locator('a[id^="reader-example-index-link-"]')).toHaveCount(6);
});

test('a local no-match can open the whole-course search without transferring the phrase',async({page,context})=>{
  await page.setViewportSize({width:320,height:800});
  await page.goto(route+'#reader-example-index-open');
  const outer=page.locator('#reader-example-index').locator('..');
  await outer.getByText('ابحث ضمن أمثلة هذا الدرس',{exact:true}).press('Enter');
  const finder=outer.getByRole('search',{name:'بحث محلي في أمثلة الدرس'});
  const query=finder.getByRole('searchbox');
  const link=outer.getByRole('link',{name:'ابحث في جميع أمثلة المسار عند الاتصال',exact:true});
  await expect(link).toHaveCount(0);
  await query.fill('listener_cleanup_lab.mjs');
  await expect(finder.getByRole('link')).toHaveCount(1);
  await expect(link).toHaveCount(0);
  const originalStorage=await page.evaluate(()=>JSON.stringify({...localStorage,...sessionStorage}));
  const other='mutable_cursor_lab.py';
  await query.fill(other);
  await expect(finder.getByRole('status')).toContainText('ما لقينا عنوان أو اسم كود مطابق في هذا الدرس');
  await expect(link).toHaveAttribute('href','/learn/examples#example-directory-search');
  await expect(link).toHaveAccessibleDescription(/عبارة البحث الحالية لا تنتقل في الرابط ولا تُحفظ/);
  expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  const localUrl=page.url();
  await page.keyboard.down('Enter');
  await expect(link).toBeFocused({timeout:1200});
  await page.keyboard.down('Enter');
  await page.keyboard.up('Enter');
  await expect(page).toHaveURL(localUrl);
  await link.focus();
  await expect(link).toHaveAttribute('aria-keyshortcuts','Escape');
  expect(await link.evaluate(node=>node.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true,cancelable:true,isComposing:true})))).toBe(true);
  await expect(link).toBeFocused();
  await page.keyboard.down('Escape');
  await expect(query).toBeFocused({timeout:1200});
  await page.keyboard.down('Escape');
  await page.keyboard.up('Escape');
  await expect(query).toHaveValue(other);
  await link.focus();
  await context.setOffline(true);
  await expect(link).toHaveAttribute('aria-disabled','true');
  await expect(link).not.toHaveAttribute('href',/.+/);
  await expect(link).toBeFocused();
  await link.press('Escape');
  await expect(query).toBeFocused({timeout:1200});
  await expect(query).toHaveValue(other);
  await query.press('Enter');
  await expect(link).toBeFocused({timeout:1200});
  await link.press('Enter');
  await expect(page).toHaveURL(route+'#reader-example-index-open');
  await expect(query).toHaveValue(other);
  await expect(link).toBeFocused();
  await context.setOffline(false);
  await expect(link).toHaveAttribute('href','/learn/examples#example-directory-search');
  await expect(link).toBeFocused();
  expect(await page.evaluate(()=>JSON.stringify({...localStorage,...sessionStorage}))).toBe(originalStorage);
  await page.evaluate(()=>document.documentElement.style.fontSize='32px');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
  await link.press('Enter');
  await expect(page).toHaveURL('/learn/examples#example-directory-search');
  const heading=page.locator('#example-directory-search');
  await expect(heading).toBeFocused();
  await expect(heading).toBeInViewport();
  const global=page.getByRole('search',{name:'بحث أمثلة وأقسام الشرح'});
  const globalQuery=global.getByRole('searchbox');
  await expect(globalQuery).toHaveValue('');
  await page.keyboard.press('Tab');
  await expect(globalQuery).toBeFocused();
  await globalQuery.fill(other);
  const result=global.locator('a[data-example-result]');
  await expect(result).toHaveCount(1);
  await expect(result).toHaveAttribute('href','/learn/backend-architecture-api-contracts#api-pagination-mutable-proof');
  await globalQuery.press('Enter');
  await expect(result).toBeFocused();
  await result.press('Enter');
  await expect(page).toHaveURL('/learn/backend-architecture-api-contracts#api-pagination-mutable-proof');
  await expect(page.locator('#api-pagination-mutable-proof')).toBeFocused();
});

test('the course-wide search anchor is usable without scripts and does not promise an interactive search', async({browser,baseURL})=>{
  const context=await browser.newContext({baseURL,javaScriptEnabled:false,viewport:{width:320,height:800}});
  try{
    const page=await context.newPage();await page.goto('/learn/examples#example-directory-search');
    const heading=page.locator('#example-directory-search');
    await expect(heading).toBeFocused();
    await expect(heading).toBeInViewport();
    await expect(page.getByText(/القائمة الكاملة بالأسفل متاحة حتى بدون JavaScript/)).toBeVisible();
    await expect(page.getByRole('search',{name:'بحث أمثلة وأقسام الشرح'})).toHaveCount(0);
    await page.locator('a[data-authored-example="backend-architecture-api-contracts#api-pagination-mutable-proof"]').press('Enter');
    await expect(page.locator('#api-pagination-mutable-proof')).toBeFocused();
  }finally{await context.close();}
});

test('exact native pack filename can be found locally without opening the course directory or downloading',async({page})=>{
  await page.setViewportSize({width:320,height:800});
  await page.goto(route+'#reader-example-index-open');
  const outer=page.locator('#reader-example-index').locator('..');
  await outer.getByText('ابحث ضمن أمثلة هذا الدرس',{exact:true}).press('Enter');
  const finder=outer.getByRole('search',{name:'بحث محلي في أمثلة الدرس'});
  const query=finder.getByRole('searchbox');
  const filename='react-row-keys-sources.zip';
  let downloads=0;
  page.on('download',()=>downloads++);
  const originalStorage=await page.evaluate(()=>JSON.stringify({...localStorage,...sessionStorage}));
  await query.fill('/tmp/'+filename);
  await expect(finder.getByRole('link')).toHaveCount(0);
  await query.fill('react-row-keys-sources.py');
  await expect(finder.getByRole('link')).toHaveCount(0);
  await query.fill(filename.toUpperCase());
  const result=finder.getByRole('link',{name:'اعرض خيار تنزيل الملف المحلي: '+filename,exact:true});
  await expect(result).toBeVisible({timeout:5000});
  await expect(result).toHaveAttribute('href','#reader-training-file-'+filename);
  await expect(result).toHaveAccessibleDescription(/لا يبدأ تنزيل أو تشغيل/);
  await expect(finder.getByRole('status')).toContainText('ملف تدريبي محلي مطابق');
  expect((await result.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await page.evaluate(()=>document.documentElement.style.fontSize='32px');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
  await query.fill(filename);
  await expect(outer.getByRole('link',{name:'ابحث في جميع أمثلة المسار عند الاتصال'})).toHaveCount(0);
  await query.press('Enter');
  await expect(result).toBeFocused();
  await result.press('Enter');
  const target=page.locator('#reader-training-file-'+filename.replace('.','\\.'));
  await expect(target).toBeFocused();
  await expect(target).toHaveAttribute('download',filename);
  expect(downloads).toBe(0);
  const href=(await target.getAttribute('href'))!;
  const [download]=await Promise.all([page.waitForEvent('download'),target.press('Enter')]);
  expect(download.suggestedFilename()).toBe(filename);
  expect(readFileSync(await download.path())).toEqual(Buffer.from(href.split(',')[1],'base64'));
  await expect.poll(()=>downloads).toBe(1);
  await page.goBack();
  await expect(query).toHaveValue(filename);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
  expect(await page.evaluate(()=>JSON.stringify({...localStorage,...sessionStorage}))).toBe(originalStorage);
});

test('a native Python filename and its example heading remain separate local actions',async({page})=>{
  await page.goto('/learn/python-backend-foundation#reader-example-index-open');
  const outer=page.locator('#reader-example-index').locator('..');
  await outer.getByText('ابحث ضمن أمثلة هذا الدرس',{exact:true}).press('Enter');
  const finder=outer.getByRole('search',{name:'بحث محلي في أمثلة الدرس'});
  const query=finder.getByRole('searchbox');
  await query.fill('quantity_lab.py');
  const source=finder.getByRole('link',{name:'اعرض خيار تنزيل الملف المحلي: quantity_lab.py',exact:true});
  const example=finder.getByRole('link',{name:/^افتح المثال:/});
  await expect(source).toHaveAttribute('href','#reader-training-file-quantity_lab.py');
  await expect(example).toHaveAttribute('href','#python-type-hints-lab');
  await expect(finder.getByRole('link')).toHaveCount(2);
  await query.press('Enter');
  await expect(source).toBeFocused();
  await source.press('Escape');
  await expect(query).toBeFocused();
  await expect(query).toHaveValue('quantity_lab.py');
});

test('a verified supplemental source uses its own local destination instead of an inferred core file',async({page})=>{
  await page.goto('/learn/frontend-backend-integration#reader-example-index-open');
  const outer=page.locator('#reader-example-index').locator('..');
  await outer.getByText('ابحث ضمن أمثلة هذا الدرس',{exact:true}).press('Enter');
  const finder=outer.getByRole('search',{name:'بحث محلي في أمثلة الدرس'});
  const query=finder.getByRole('searchbox');
  const filename='conditional_write_lab.mjs';
  await query.fill(filename);
  const link=finder.getByRole('link',{name:'اعرض خيار تنزيل الملف المحلي: '+filename,exact:true});
  await expect(link).toHaveAttribute('href','#reader-supplemental-source-'+filename);
  await expect(finder.getByRole('link',{name:/^افتح المثال:/})).toHaveAttribute('href','#integration-conditional-write-proof');
  await query.press('Enter');
  await expect(link).toBeFocused();
  let downloads=0;page.on('download',()=>downloads++);
  await link.press('Enter');
  const target=page.locator('[id="reader-supplemental-source-'+filename+'"]');
  await expect(target).toBeFocused();
  await expect(target).toHaveAttribute('download',filename);
  expect(downloads).toBe(0);
});

for(const kind of ['authored','file'] as const){
  test('browser Back restores exact local result after a '+kind+' jump',async({page})=>{
    await page.setViewportSize({width:320,height:800});
    await page.goto(route+'#reader-example-index-open');
    const outer=page.locator('#reader-example-index').locator('..');
    await outer.getByText('ابحث ضمن أمثلة هذا الدرس',{exact:true}).press('Enter');
    const finder=outer.getByRole('search',{name:'بحث محلي في أمثلة الدرس'});
    const query=finder.getByRole('searchbox');
    const phrase=kind==='file'?'react-row-keys-sources.zip':'listener_cleanup_lab.mjs';
    await query.fill(phrase);
    const result=finder.getByRole('link',{name:kind==='file'?'اعرض خيار تنزيل الملف المحلي: '+phrase:'افتح المثال: '+label,exact:true});
    await expect(result).toBeVisible();
    const href=(await result.getAttribute('href'))!;
    const startingUrl=page.url();
    await query.press('Enter');await expect(result).toBeFocused();
    await result.press('Enter');await expect(page).toHaveURL(route+href);
    await expect(page.locator('[id="'+href.slice(1)+'"]')).toBeFocused();
    await page.goBack();
    await expect(page).toHaveURL(startingUrl);
    await expect(query).toHaveValue(phrase);
    await expect(result).toBeFocused();
    await expect(result).toBeInViewport();
    await page.goForward();
    await expect(page).toHaveURL(route+href);
    await page.goBack();
    await expect(result).toBeFocused();
    await page.evaluate(()=>document.documentElement.style.fontSize='32px');
    expect(await page.evaluate(()=>getComputedStyle(document.documentElement).fontSize)).toBe('32px');
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
  });
}

test('return selects the second exact action, not the first, and unrelated native links retain their own destination',async({page})=>{
  const path='/learn/python-backend-foundation';
  await page.setViewportSize({width:320,height:800});
  await page.goto(path+'#reader-example-index-open');
  const outer=page.locator('#reader-example-index').locator('..');
  await outer.getByText('ابحث ضمن أمثلة هذا الدرس',{exact:true}).press('Enter');
  const finder=outer.getByRole('search',{name:'بحث محلي في أمثلة الدرس'});
  const query=finder.getByRole('searchbox');
  await query.fill('quantity_lab.py');
  const file=finder.getByRole('link',{name:'اعرض خيار تنزيل الملف المحلي: quantity_lab.py',exact:true});
  const example=finder.getByRole('link',{name:/^افتح المثال:/});
  // An exact filename can identify two distinct actions; click the second
  // one with the pointer, not the first element in the result list.
  await expect(file).toBeVisible();await expect(example).toBeVisible();
  await example.click();await expect(page).toHaveURL(path+'#python-type-hints-lab');
  await page.goBack();await expect(example).toBeFocused();
  await expect(file).not.toBeFocused();await expect(query).toHaveValue('quantity_lab.py');
  const native=outer.locator('#reader-example-index-link-python-runtime-mode-proof');
  await native.press('Enter');await expect(page.locator('#python-runtime-mode-proof')).toBeFocused();
  await page.goBack();await expect(page).toHaveURL(path+'#reader-example-index-open');
  // Native Back may leave focus on the document rather than the original
  // fragment. Wait for the queued fragment alignment/return before asserting
  // we did not steal focus back to the now-unrelated search result.
  await page.evaluate(()=>new Promise<void>(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve())))));
  await expect(example).not.toBeFocused();
  await expect(query).toHaveValue('quantity_lab.py');
});

test('local reader shortcuts leave composition-signalled Enter and Escape to the input method',async({page})=>{
  await page.setViewportSize({width:320,height:800});
  await page.goto(route+'#reader-example-index-open');
  const outer=page.locator('#reader-example-index').locator('..');
  await outer.getByText('ابحث ضمن أمثلة هذا الدرس',{exact:true}).press('Enter');
  const finder=outer.getByRole('search',{name:'بحث محلي في أمثلة الدرس'});
  const input=finder.getByRole('searchbox');
  const phrase='listener_cleanup_lab.mjs';
  await input.fill(phrase);
  const result=finder.getByRole('link',{name:'افتح المثال: '+label,exact:true});
  await expect(result).toBeVisible();
  const url=page.url();
  async function compositionKey(node:typeof input,key:string,repeat=false){
    const observed=await node.evaluate((element,{key,repeat})=>{
      const event=new KeyboardEvent('keydown',{key,keyCode:229,isComposing:false,bubbles:true,cancelable:true,repeat});
      return {keyCode:event.keyCode,isComposing:event.isComposing,accepted:element.dispatchEvent(event)};
    },{key,repeat});
    expect(observed).toEqual({keyCode:229,isComposing:false,accepted:true});
  }
  await expect(input).toBeFocused();
  await compositionKey(input,'Enter');await expect(input).toBeFocused();
  await compositionKey(input,'Escape');await expect(input).toHaveValue(phrase);
  await input.press('Enter');await expect(result).toBeFocused();
  await compositionKey(result,'Enter',true);await expect(result).toBeFocused();
  await compositionKey(result,'Escape');await expect(result).toBeFocused();
  await expect(input).toHaveValue(phrase);await expect(page).toHaveURL(url);
  await result.press('Escape');await expect(input).toBeFocused();
  await expect(input).toHaveValue(phrase);
  await input.press('Escape');await expect(input).toHaveValue('');
  await input.fill('mutable_cursor_lab.py');
  const directory=outer.getByRole('link',{name:'ابحث في جميع أمثلة المسار عند الاتصال'});
  await input.press('Enter');await expect(directory).toBeFocused();
  await compositionKey(directory,'Escape');await expect(directory).toBeFocused();
  await compositionKey(directory,'Enter',true);await expect(directory).toBeFocused();
  await directory.press('Escape');await expect(input).toBeFocused();
  await expect(input).toHaveValue('mutable_cursor_lab.py');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
});

test('local finder Enter and Escape keep keyboard destination visible at enlarged mobile text', async ({page,context})=>{
  await page.setViewportSize({width:320,height:480});
  await page.goto(route+'#reader-example-index-open');
  await page.evaluate(()=>document.documentElement.style.fontSize='32px');
  const outer=page.locator('#reader-example-index').locator('..');
  await outer.getByText('ابحث ضمن أمثلة هذا الدرس',{exact:true}).press('Enter');
  const finder=outer.getByRole('search',{name:'بحث محلي في أمثلة الدرس'});
  const input=finder.getByRole('searchbox');
  const local=finder.getByRole('link',{name:'افتح المثال: '+label,exact:true});
  const global=outer.getByRole('link',{name:'ابحث في جميع أمثلة المسار عند الاتصال',exact:true});
  const visibleFocus=async(element:typeof input)=>{
    await expect(element).toBeFocused();
    await expect(element).toBeInViewport({ratio:1,timeout:1500});
    await expect.poll(()=>element.evaluate(el=>{
      const r=el.getBoundingClientRect();
      const hit=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);
      return el.contains(hit) ? 'visible' : 'occluded by '+(hit?.tagName??'none')+' '+(hit?.closest('header,nav')?.tagName??'')+' at y='+Math.round(r.y+r.height/2);
    }),{timeout:1500}).toBe('visible');
  };
  const before=await page.evaluate(()=>JSON.stringify({...localStorage,...sessionStorage}));
  const url=page.url();
  await input.fill('listener_cleanup_lab.mjs');
  await input.press('Enter');
  await visibleFocus(local);
  await page.keyboard.press('Escape');
  await visibleFocus(input);
  await expect(input).toHaveValue('listener_cleanup_lab.mjs');
  await input.fill('mutable_cursor_lab.py');
  await input.press('Enter');
  await visibleFocus(global);
  await page.keyboard.press('Escape');
  await visibleFocus(input);
  await context.setOffline(true);
  await expect(global).toHaveAttribute('aria-disabled','true');
  await input.press('Enter');
  await visibleFocus(global);
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(url);
  await page.keyboard.press('Escape');
  await visibleFocus(input);
  await expect(input).toHaveValue('mutable_cursor_lab.py');
  await page.keyboard.press('Escape');
  await expect(input).toHaveValue('');
  await visibleFocus(input);
  await expect(page).toHaveURL(url);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
  expect(await page.evaluate(()=>JSON.stringify({...localStorage,...sessionStorage}))).toBe(before);
  await context.setOffline(false);
});
