import { expect, test } from '@playwright/test';

test('losing the connection pauses only network save actions and a saved lesson stays readable', async ({ page, context }) => {
  test.setTimeout(120_000);
  await page.setViewportSize({ width: 320, height: 780 });
  const route = '/learn/project-idea-mvp';
  await page.goto(route);
  await expect.poll(() => page.evaluate(() => Boolean(navigator.serviceWorker?.controller)), { timeout: 20_000 }).toBe(true);
  const tools = page.locator('[aria-label="أدوات قراءة الموضوع"]');
  const save = tools.getByRole('button', { name: 'حفظ للمطالعة بدون إنترنت', exact: true });
  const remove = tools.getByRole('button', { name: 'إزالة النسخة المحفوظة بدون إنترنت', exact: true });
  const update = tools.getByRole('button', { name: 'تحديث النسخة المحفوظة', exact: true });
  const notice = tools.getByText(/المتصفح بدون اتصال/);
  const openedEdition = page.locator('#reader-opened-edition');
  await expect(openedEdition).toContainText('مش إثبات إن النسخة محفوظة أو إنها آخر إصدار على الموقع');
  const openedNumber = await openedEdition.locator('bdi').innerText();
  expect(Number(openedNumber)).toBeGreaterThan(0);
  await expect(openedEdition.locator('bdi')).toHaveAttribute('dir', 'ltr');
  await expect(save).toBeEnabled();
  await save.focus();
  await page.locator('body').evaluate(node => { node.dataset.testReaderDocument = 'original-tab'; });
  await context.setOffline(true);
  await expect(notice).toBeVisible();
  await expect(notice).toContainText('انقطاع الاتصال ما بيحوّل التبويب المفتوح لنسخة محفوظة');
  await expect(openedEdition.locator('bdi')).toHaveText(openedNumber);
  await expect(save).toBeDisabled();
  await expect(save).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(save).toBeVisible();
  await expect(tools.getByRole('alert')).toHaveCount(0);
  await expect(page.getByRole('region', { name: 'الشرح الكامل' })).toBeVisible();
  await context.setOffline(false);
  await expect(notice).toHaveCount(0);
  await expect(page.locator('body')).toHaveAttribute('data-test-reader-document', 'original-tab');
  await expect(openedEdition.locator('bdi')).toHaveText(openedNumber);
  await expect(save).toBeEnabled();
  await expect(save).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(remove).toBeVisible({ timeout: 60_000 });
  await expect(update).toHaveAccessibleDescription(/فتح أدوات الحفظ ما بيحدّث النسخة لحاله.*انتظر تأكيد اكتمالها/);
  await update.focus();
  await context.setOffline(true);
  await expect(update).toBeDisabled();
  await expect(update).toHaveAccessibleDescription(/المتصفح بدون اتصال/);
  await expect(update).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(tools.getByRole('alert')).toHaveCount(0);
  await expect(remove).toBeEnabled();
  const savedLink = tools.getByRole('link', { name: 'اعرض نسخة هذا الدرس في المحفوظات' });
  await expect(savedLink).toHaveAttribute('href', '/saved#saved-lesson-project-idea-mvp');
  expect((await page.reload())?.fromServiceWorker()).toBe(true);
  await expect(page.locator('body')).not.toHaveAttribute('data-test-reader-document');
  await expect(openedEdition.locator('bdi')).toHaveText(openedNumber);
  const map = page.getByRole('region', { name: 'موقع الدرس في خارطة المشروع' });
  const stage = map.getByRole('link', { name: 'اعرض مكان هذا الدرس في مرحلة الفكرة والتوثيق' });
  const roadmapLinks = [
    [map.getByRole('link', { name: 'افتح المجموعة 01 في الخارطة' }), '/start#project-group-01'],
    [map.getByRole('link', { name: 'اذهب لبطاقة هذا الدرس في الخارطة' }), '/start#project-group-01-lesson-project-idea-mvp'],
    [stage, '/learn#overview-topic-project-idea-mvp'],
  ] as const;
  const requests: string[] = [];
  page.on('request', request => { if (/\/(start|learn)(?:[?#]|$)/.test(request.url())) requests.push(request.url()); });
  // Also dispatch the observed signal explicitly in Chromium's disconnected fixture.
  await page.evaluate(() => { Object.defineProperty(navigator, 'onLine', { configurable: true, value:false }); window.dispatchEvent(new Event('offline')); });
  for(const [link] of roadmapLinks){
    await link.press('Enter');
    await expect(page).toHaveURL(route);
    await expect(link).toBeFocused();
    await expect(link).toHaveAttribute('aria-disabled','true');
    await expect(link).not.toHaveAttribute('href');
    await expect(link).toHaveAccessibleDescription(/يحتاج اتصالًا بالإنترنت.*المتصفح بدون اتصال/);
    expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  }
  expect(requests).toEqual([]);
  await expect(page.getByRole('region', { name: 'الشرح الكامل' })).toBeVisible();
  await expect(remove).toBeVisible();
  await expect(update).toBeDisabled();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  await context.setOffline(false);
  await page.evaluate(()=>{Object.defineProperty(navigator,'onLine',{configurable:true,value:true});window.dispatchEvent(new Event('online'));});
  await expect(stage).toBeFocused();
  for(const [link,href] of roadmapLinks){
    await expect(link).toHaveAttribute('href',href);
    await expect(link).not.toHaveAttribute('aria-disabled');
  }
  await stage.press('Enter');
  await expect(page).toHaveURL('/learn#overview-topic-project-idea-mvp');
  await expect(page.locator('#overview-topic-project-idea-mvp')).toBeFocused();
});

test('a saved reader distinguishes an online project draft from its local rubric and extracted archive', async ({ page, context }) => {
  test.setTimeout(120_000);
  await page.setViewportSize({ width: 320, height: 800 });
  const slug = 'full-stack-journey-testing';
  const route = `/learn/${slug}`;
  await page.goto(route);
  await expect.poll(() => page.evaluate(() => Boolean(navigator.serviceWorker?.controller)), { timeout: 20_000 }).toBe(true);
  const tools = page.getByRole('group', { name: 'أدوات قراءة الموضوع' });
  await tools.getByRole('button', { name: 'حفظ للمطالعة بدون إنترنت', exact: true }).press('Enter');
  await expect(tools.getByRole('button', { name: 'إزالة النسخة المحفوظة بدون إنترنت', exact: true })).toBeVisible({ timeout: 60_000 });
  await context.setOffline(true);
  expect((await page.reload())?.fromServiceWorker()).toBe(true);
  await expect(tools.getByText(/المتصفح بدون اتصال/)).toBeVisible();

  const card = page.getByRole('region', { name: 'بعد المراجعة: وثّق مخرج مشروعك' });
  const draft = card.getByRole('link', { name: 'افتح المسودة الفارغة: docs/TEST_RESULTS.md', exact: true });
  await expect(draft).toHaveAccessibleDescription(/يحتاج اتصالًا بالإنترنت.*حفظ الدرس لحاله ما بحفظ المسودة.*index\.html.*مسودات Markdown/);
  await page.evaluate(() => { Object.defineProperty(navigator, 'onLine', { configurable:true,value:false }); window.dispatchEvent(new Event('offline')); });
  const requests:string[]=[];
  page.on('request', request=>{if(request.url().includes('/templates')) requests.push(request.url());});
  await draft.press('Enter');
  await expect(page).toHaveURL(route);
  await expect(draft).toBeFocused();
  await expect(draft).toHaveAttribute('aria-disabled','true');
  await expect(draft).not.toHaveAttribute('href');
  await expect(draft).toHaveAccessibleDescription(/المتصفح بدون اتصال/);
  expect(requests).toEqual([]);
  await expect(card.locator('#reader-draft-connection bdi')).toHaveAttribute('dir', 'ltr');
  const local = card.getByRole('link', { name: 'ارجع لمراجعة المخرجات داخل الدرس', exact: true });
  expect((await local.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await local.press('Enter');
  await expect(page).toHaveURL(route + '#reader-rubric');
  await expect(page.locator('#reader-rubric')).toBeFocused();
  await expect(page.getByRole('heading', { name: 'مخرجات المشروع لمراجعتها' })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);

  await draft.focus();
  await context.setOffline(false);
  await page.evaluate(()=>{Object.defineProperty(navigator,'onLine',{configurable:true,value:true});window.dispatchEvent(new Event('online'));});
  await expect(draft).toBeFocused();
  await expect(draft).toHaveAttribute('href','/templates#starter-test-results');
  await expect(draft).not.toHaveAttribute('aria-disabled');
  await draft.press('Enter');
  await expect(page).toHaveURL('/templates#starter-test-results');
  await expect(page.locator('summary#starter-test-results')).toBeFocused();
});

test('the opened content edition is readable before scripts and is not an offline-save claim', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/project-idea-mvp');
    const edition = page.locator('#reader-opened-edition');
    await expect(edition).toBeVisible();
    await expect(edition).toContainText('إصدار محتوى التبويب المفتوح:');
    await expect(edition).toContainText('مش إثبات إن النسخة محفوظة');
    await expect(edition.locator('bdi[dir="ltr"]')).toHaveText(/^\d+$/);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    await page.emulateMedia({ media: 'print' });
    await expect(edition).toBeHidden();
    await expect(page.getByText(/إصدار محتوى الدرس:/)).toBeVisible();
  } finally {
    await context.close();
  }
});

test('offline save reports progress and completion in place without stealing focus on update', async ({ page }) => {
  test.setTimeout(90_000);
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/learn/project-idea-mvp?offline-test-commit-delay=2500#reader-save-tools');
  await expect.poll(() => page.evaluate(() => Boolean(navigator.serviceWorker?.controller)), { timeout: 20_000 }).toBe(true);
  const tools = page.getByRole('group', { name: 'أدوات قراءة الموضوع' });
  const status = tools.locator('[role="status"][tabindex="-1"]');
  const savedLink = tools.getByRole('link', { name: 'اعرض نسخة هذا الدرس في المحفوظات' });
  await tools.getByRole('button', { name: 'حفظ للمطالعة بدون إنترنت', exact: true }).press('Enter');
  await expect(status).toContainText('الحفظ لسه ما اكتمل');
  await expect(status).toBeFocused();
  await expect(savedLink).toHaveCount(0);
  await expect(status).toContainText('اكتمل حفظ نسخة الدرس في هذا المتصفح', { timeout: 30_000 });
  await expect(status).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(savedLink).toBeFocused();
  await expect(savedLink).toHaveAttribute('href', '/saved#saved-lesson-project-idea-mvp');

  await tools.getByRole('button', { name: 'تحديث النسخة المحفوظة', exact: true }).press('Enter');
  await expect(status).toContainText('التحديث لسه ما اكتمل');
  await expect(status).toBeFocused();
  const bookmark = tools.getByRole('button', { name: 'حفظ في المفضلة', exact: true });
  await bookmark.focus();
  await expect(status).toContainText('اكتمل تحديث النسخة المحفوظة في هذا المتصفح', { timeout: 30_000 });
  await expect(bookmark).toBeFocused();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('a refused first save keeps the open lesson readable until connection returns', async ({ page, context }) => {
  test.setTimeout(60_000);
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/learn/user-flow-modeling?offline-test-source-version=999#reader-save-tools');
  await expect.poll(() => page.evaluate(() => Boolean(navigator.serviceWorker?.controller)), { timeout: 20_000 }).toBe(true);
  const tools = page.getByRole('group', { name: 'أدوات قراءة الموضوع' });
  const status = tools.locator('[role="status"][tabindex="-1"]');
  await tools.getByRole('button', { name: 'حفظ للمطالعة بدون إنترنت', exact: true }).press('Enter');
  await expect(status).toContainText('الحفظ ما اكتمل', { timeout: 30_000 });
  await expect(status).toBeFocused();
  await expect(tools.getByRole('alert')).toContainText('أعد تحميل الصفحة وأنت متصل');
  await expect(tools.getByRole('link', { name: 'اعرض نسخة هذا الدرس في المحفوظات' })).toHaveCount(0);
  await page.keyboard.press('Tab');
  const reload = tools.getByRole('button', { name: 'أعد تحميل الدرس', exact: true });
  await expect(reload).toBeFocused();
  await expect(reload).toBeEnabled();
  const heading = page.getByRole('heading', { level: 1 });
  await expect(heading).toContainText('User Flow');
  const navigations: string[] = [];
  page.on('request', request => {
    if (request.isNavigationRequest()) navigations.push(request.url());
  });
  const originalUrl = page.url();

  await context.setOffline(true);
  await page.evaluate(() => {
    Object.defineProperty(navigator, 'onLine', { configurable: true, value: false });
    window.dispatchEvent(new Event('offline'));
  });
  await expect(reload).toBeDisabled();
  await expect(reload).toBeFocused();
  await expect(reload).toHaveAccessibleDescription(/خليك على الصفحة المفتوحة حتى يرجع الاتصال/);
  await page.keyboard.press('Enter');
  // aria-disabled is advisory; also exercise the actual click handler.
  await reload.dispatchEvent('click');
  await page.evaluate(() => new Promise<void>(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))));
  expect(navigations).toEqual([]);
  await expect(page).toHaveURL(originalUrl);
  await expect(heading).toContainText('User Flow');
  await expect(reload).toBeFocused();

  await context.setOffline(false);
  await page.evaluate(() => {
    Object.defineProperty(navigator, 'onLine', { configurable: true, value: true });
    window.dispatchEvent(new Event('online'));
  });
  await expect(reload).toBeEnabled();
  await expect(reload).toBeFocused();
  expect(navigations).toEqual([]);
  await Promise.all([page.waitForEvent('load'), page.keyboard.press('Enter')]);
  expect(navigations.map(url => url.split('#')[0])).toEqual([originalUrl.split('#')[0]]);
  await expect(heading).toContainText('User Flow');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('saved lesson keeps its practical directories and full session links paused until connection returns',async({page,context})=>{
  test.setTimeout(120000);
  const route='/learn/nextjs-app-router';
  await page.setViewportSize({width:320,height:800});
  await page.goto(route);
  await expect.poll(()=>page.evaluate(()=>Boolean(navigator.serviceWorker?.controller)),{timeout:20000}).toBe(true);
  await page.getByRole('button',{name:'حفظ للمطالعة بدون إنترنت',exact:true}).press('Enter');
  await expect(page.getByRole('button',{name:'إزالة النسخة المحفوظة بدون إنترنت',exact:true})).toBeVisible({timeout:60000});
  await page.close();await context.setOffline(true);
  await context.addInitScript(()=>Object.defineProperty(navigator,'onLine',{configurable:true,value:false}));
  const fresh=await context.newPage();await fresh.setViewportSize({width:320,height:800});
  const cdp=await context.newCDPSession(fresh);await cdp.send('Network.enable');await cdp.send('Network.setCacheDisabled',{cacheDisabled:true});
  expect((await fresh.goto(route))?.fromServiceWorker()).toBe(true);
  const side=fresh.locator('main aside').filter({has:fresh.getByRole('heading',{name:'روابط عملية',exact:true})});
  const links=[
    [side.getByRole('link',{name:'مكتبة البرومبتات',exact:true}),'/prompts'],
    [side.getByRole('link',{name:'دليل الأدوات',exact:true}),'/tools'],
    [side.getByRole('link',{name:'افتح الجلسة الكاملة',exact:true}),'/learn/stitch-to-frontend'],
  ] as const;
  const requests:string[]=[];
  fresh.on('request',request=>{if(links.some(([,href])=>new URL(request.url()).pathname===href))requests.push(request.url());});
  for(const [link] of links){
    await link.press('Enter');
    await expect(fresh).toHaveURL(route,{timeout:3000});
    await expect(link).toBeFocused();
    await expect(link).toHaveAttribute('aria-disabled','true');
    await expect(link).not.toHaveAttribute('href');
    await expect(link).toHaveAccessibleDescription(/يحتاج اتصالًا.*المتصفح بدون اتصال/);
    expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  }
  expect(requests).toEqual([]);
  await expect(fresh.getByRole('region',{name:'الشرح الكامل'})).toBeVisible();
  await expect(fresh.getByRole('button',{name:'إزالة النسخة المحفوظة بدون إنترنت',exact:true})).toBeVisible();
  expect(await fresh.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
  await context.setOffline(false);
  await fresh.evaluate(()=>{Object.defineProperty(navigator,'onLine',{configurable:true,value:true});window.dispatchEvent(new Event('online'));});
  await expect(links[2][0]).toBeFocused();
  for(const [link,href] of links){
    await expect(link).toHaveAttribute('href',href);
    await expect(link).not.toHaveAttribute('aria-disabled');
  }
  await links[2][0].press('Enter');
  await expect(fresh).toHaveURL('/learn/stitch-to-frontend');
  await expect(fresh.getByRole('heading',{level:1})).toBeVisible();
});

test('practical directories and full session remain native links without JavaScript',async({browser,baseURL})=>{
  const context=await browser.newContext({baseURL,javaScriptEnabled:false,viewport:{width:320,height:800}});
  try{
    const page=await context.newPage();await page.goto('/learn/nextjs-app-router');
    const side=page.locator('main aside').filter({has:page.getByRole('heading',{name:'روابط عملية',exact:true})});
    for(const [name,href] of [['مكتبة البرومبتات','/prompts'],['دليل الأدوات','/tools'],['افتح الجلسة الكاملة','/learn/stitch-to-frontend']]){
      const link=side.getByRole('link',{name,exact:true});
      await expect(link).toHaveAttribute('href',href);
      await expect(link).toHaveAccessibleDescription(/يحتاج اتصالًا/);
      expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await link.press('Enter');
      await expect(page).toHaveURL(href);
      await page.goBack();
    }
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
  }finally{await context.close();}
});

test('failed first save keeps focused version-help link paused on disconnect and restores it on reconnect',async({page,context})=>{
  await page.setViewportSize({width:320,height:800});
  await page.goto('/learn/user-flow-modeling?offline-test-source-version=999#reader-save-tools');
  await expect.poll(()=>page.evaluate(()=>Boolean(navigator.serviceWorker?.controller)),{timeout:20000}).toBe(true);
  const tools=page.getByRole('group',{name:'أدوات قراءة الموضوع'});
  await tools.getByRole('button',{name:'حفظ للمطالعة بدون إنترنت',exact:true}).press('Enter');
  await expect(tools.getByRole('alert')).toContainText('أعد تحميل الصفحة وأنت متصل',{timeout:30000});
  const help=tools.getByRole('link',{name:'افتح شرح اختلاف نسخة الدرس',exact:true});
  await help.focus();
  const original=page.url(),requests:string[]=[];
  page.on('request',request=>{if(request.isNavigationRequest())requests.push(request.url());});
  await context.setOffline(true);
  await page.evaluate(()=>{Object.defineProperty(navigator,'onLine',{configurable:true,value:false});window.dispatchEvent(new Event('offline'));});
  await expect(help).toHaveAttribute('aria-disabled','true',{timeout:3000});
  await expect(help).toBeFocused();
  await expect(help).not.toHaveAttribute('href');
  await expect(help).toHaveAccessibleDescription(/المتصفح بدون اتصال/);
  await help.press('Enter');
  await expect(page).toHaveURL(original);
  await expect(tools.getByRole('alert')).toBeVisible();
  await expect(page.getByRole('region',{name:'الشرح الكامل'})).toBeVisible();
  expect(requests).toEqual([]);
  await context.setOffline(false);
  await page.evaluate(()=>{Object.defineProperty(navigator,'onLine',{configurable:true,value:true});window.dispatchEvent(new Event('online'));});
  await expect(help).toBeFocused();
  await expect(help).toHaveAttribute('href','/faq#faq-question-offline-recovery');
  await help.press('Enter');
  await expect(page).toHaveURL('/faq#faq-question-offline-recovery');
  await expect(page.locator('#faq-question-offline-recovery')).toBeFocused();
});
