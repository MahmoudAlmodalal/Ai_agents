import { expect, test } from '@playwright/test';

test('backend glossary terms lead to exact worked examples and back to their definitions', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 });
  for (const [query, term, anchor, lesson, example] of [
    ['J.W.T.', 'JWT', 'term-jwt', 'auth-permissions', 'signed-token-reading'],
    ['تشفير النقل', 'TLS', 'term-tls', 'postgresql-database-setup', 'postgres-tls-mode'],
    ['ترحيل قاعدة البيانات', 'Database Migration', 'term-db-migration', 'postgresql-database-setup', 'postgres-target-check'],
  ] as const) {
    await page.goto('/glossary');
    await page.getByRole('searchbox', { name: 'ابحث في المصطلحات' }).fill(query);
    const heading = page.locator('#' + anchor);
    await expect(heading).toBeVisible();
    await heading.locator('..').getByRole('link').press('Enter');
    await expect(page).toHaveURL('/learn/' + lesson + '#' + example);
    await expect(page.locator('#' + example)).toBeInViewport();
    const lessonTerms = page.getByRole('region', { name: 'مصطلحات هذا الدرس' });
    await lessonTerms.getByRole('link', { name: `${term} في القاموس`, exact: true }).press('Enter');
    await expect(page).toHaveURL('/glossary#' + anchor);
    await expect(heading).toBeFocused();
    await expect(heading).toBeInViewport();
  }
  await expect(page.locator('main article')).toHaveCount(35);
});

test('a glossary fragment restored by Back is visible even if the active search had filtered it out', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto('/glossary#term-http-202');
  const search = page.getByRole('searchbox', { name: 'ابحث في المصطلحات' });
  const accepted = page.locator('#term-http-202');
  const noContent = page.locator('#term-http-204');
  await expect(accepted).toBeFocused();
  await search.fill('٢٠٤');
  await expect(accepted).toHaveCount(0);
  await expect(noContent).toBeVisible();
  await page.evaluate(() => { location.hash = '#term-http-204'; });
  await expect(noContent).toBeFocused();
  await expect(search).toHaveValue('٢٠٤');
  await expect(page.getByRole('button', { name: 'ارجع للبحث السابق' })).toHaveCount(0);
  await page.evaluate(() => history.back());
  await expect(page).toHaveURL('/glossary#term-http-202');
  await expect(search).toHaveValue('');
  await expect(accepted).toBeFocused();
  await expect(accepted).toBeInViewport();
  await expect(page.locator('main article')).toHaveCount(35);
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
  const targetCard = accepted.locator('xpath=ancestor::aside[1]');
  const restore = targetCard.getByRole('button', { name: 'ارجع للبحث السابق' });
  await expect(page.getByRole('button', { name: 'ارجع للبحث السابق' })).toHaveCount(1);
  await expect(restore).toBeInViewport();
  await page.keyboard.press('Tab');
  await expect(restore).toBeFocused();
  await expect(restore).toHaveAccessibleDescription(/وقفنا الفلتر السابق عشان يفتح التعريف المطلوب/);
  expect((await restore.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await restore.press('Enter');
  await expect(page).toHaveURL('/glossary');
  await expect(search).toHaveValue('٢٠٤');
  await expect(search).toBeFocused();
  await expect(noContent).toBeVisible();
  await expect(accepted).toHaveCount(0);
  await expect(restore).toHaveCount(0);
});

for (const javaScriptEnabled of [true, false]) {
  test(`lesson definitions return to exact in-lesson examples (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      for (const [term, lesson, id] of [
        ['Acceptance Criteria', 'srs', 'srs-trace-evidence-title'],
        ['Backward Compatibility', 'backend-architecture-api-contracts', 'api-old-client-example'],
      ]) {
        const route = '/learn/' + lesson;
        await page.goto(route);
        const terms = page.getByRole('region', { name: 'مصطلحات هذا الدرس' });
        const example = terms.getByRole('link', { name: `شوف المثال في هذا الدرس: ${term}`, exact: true });
        const glossary = terms.getByRole('link', { name: `${term} في القاموس`, exact: true });
        await expect(glossary).toHaveAttribute('href', /^\/glossary#/);
        await expect(glossary.getByText('في القاموس', { exact: true })).toBeVisible();
        await expect(glossary.locator('bdi[dir="ltr"]')).toHaveText(term);
        await expect(glossary).toHaveAccessibleDescription(/يفتح صفحة ثانية ويحتاج اتصالًا.*داخل نفس الدرس/);
        const glossaryByHref = terms.locator(`a[href="${await glossary.getAttribute('href')}"]`);
        const definition = glossaryByHref.locator('xpath=ancestor::dt[1]/following-sibling::dd[1]').locator('p');
        await expect(definition).toBeVisible();
        expect((await glossary.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        await glossary.focus();
        await page.keyboard.press('Tab');
        await expect(example).toBeFocused();
        await expect(example).toHaveAttribute('href', '#' + id);
        expect((await example.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        await example.press('Enter');
        await expect(page).toHaveURL(route + '#' + id);
        const heading = page.locator('#' + id);
        await expect(heading).toBeFocused();
        await expect(heading).toBeInViewport();
        expect(await page.evaluate(slug => localStorage.getItem('ai-agents-reader-place-v1:' + slug), lesson)).toBeNull();
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
        await page.emulateMedia({ media: 'print' });
        await expect(example).toBeHidden();
        await expect(glossaryByHref.getByText('في القاموس', { exact: true })).toBeHidden();
        await expect(definition).toBeVisible();
        await page.emulateMedia({ media: 'screen' });
      }
    } finally {
      await context.close();
    }
  });
}

test('copying a glossary definition shares only its authored anchor and keeps the current search', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/glossary?temporary=example#term-http-202');
  const search = page.getByRole('searchbox', { name: 'ابحث في المصطلحات' });
  await search.fill('٢٠٤');
  const card = page.locator('#term-http-204').locator('xpath=ancestor::aside[1]');
  const copy = card.getByRole('button', { name: /^نسخ رابط تعريف/ });
  expect((await copy.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await copy.press('Enter');
  await expect(copy).toBeFocused();
  await expect(card.getByRole('status')).toContainText('تم نسخ رابط تعريف');
  const copied = await page.evaluate(() => navigator.clipboard.readText());
  expect(new URL(copied).pathname + new URL(copied).search + new URL(copied).hash).toBe('/glossary#term-http-204');
  await expect(search).toHaveValue('٢٠٤');
  await expect(page).toHaveURL('/glossary?temporary=example#term-http-202');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  const recipient = await context.newPage();
  await recipient.goto(copied);
  await expect(recipient.locator('#term-http-204')).toBeFocused();
});

test('a blocked glossary clipboard offers the exact link and Escape returns focus', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', { value: { writeText: async () => { throw new Error('blocked clipboard'); } } });
  });
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/glossary');
  const search = page.getByRole('searchbox', { name: 'ابحث في المصطلحات' });
  await search.fill('٢٠٢');
  const card = page.locator('#term-http-202').locator('xpath=ancestor::aside[1]');
  const copy = card.getByRole('button', { name: /^نسخ رابط تعريف/ });
  await copy.press('Enter');
  await expect(card.getByRole('status')).toContainText('تعذّر النسخ التلقائي');
  const manual = card.getByRole('textbox', { name: /رابط تعريف/ });
  const url = new URL(await manual.inputValue());
  expect(url.pathname + url.search + url.hash).toBe('/glossary#term-http-202');
  await manual.press('Escape');
  await expect(manual).toHaveCount(0);
  await expect(copy).toBeFocused();
  await expect(search).toHaveValue('٢٠٢');
});

for (const javaScriptEnabled of [true, false]) {
  test(`lesson definitions and the end of the explanation link back to each other (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      const route = '/learn/auth-permissions';
      await page.goto(route);
      const shortcut = page.getByRole('link', { name: 'راجع تعريفات الدرس هون', exact: true });
      expect((await shortcut.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await shortcut.press('Enter');
      await expect(page).toHaveURL(route + '#reader-glossary-title');
      const terms = page.getByRole('region', { name: 'مصطلحات هذا الدرس' });
      await expect(terms.getByRole('heading')).toBeFocused();
      await expect(terms.getByRole('link', { name: 'JWT في القاموس', exact: true })).toHaveAttribute('href', '/glossary#term-jwt');
      await expect(terms).toContainText('التعريفات هنا ضمن الدرس');
      const back = terms.getByRole('link', { name: 'ارجع لنهاية الشرح', exact: true });
      expect((await back.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await back.press('Enter');
      await expect(page).toHaveURL(route + '#reader-terms-shortcut');
      await expect(shortcut).toBeFocused();
      await expect(shortcut).toBeInViewport();
      expect(await page.evaluate(() => localStorage.getItem('ai-agents-reader-place-v1:auth-permissions'))).toBeNull();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
    }
  });
}

test('Back from the glossary returns to the exact lesson term without saving a reading place', async ({ page, context }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  for (const [slug, term, anchor] of [
    ['srs', 'Acceptance Criteria', 'term-acceptance-criteria'],
    ['backend-architecture-api-contracts', 'Backward Compatibility', 'term-backward-compatibility'],
  ] as const) {
    const origin = '/learn/' + slug + '#reader-glossary-title';
    await page.goto(origin);
    const terms = page.getByRole('region', { name: 'مصطلحات هذا الدرس' });
    const link = terms.getByRole('link', { name: `${term} في القاموس`, exact: true });
    await expect(link).toHaveAttribute('href', '/glossary#' + anchor);
    await expect(link).toHaveAccessibleDescription(/زر الرجوع في المتصفح/);
    await link.press('Enter');
    await expect(page).toHaveURL('/glossary#' + anchor);
    await expect(page.locator('#' + anchor)).toBeFocused();
    await page.goBack();
    await expect(page).toHaveURL(origin);
    await expect(link).toBeFocused();
    await expect(link).toBeInViewport();
    expect(await page.evaluate(slug => localStorage.getItem('ai-agents-reader-place-v1:' + slug), slug)).toBeNull();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  }
  const fresh = await context.newPage();
  await fresh.goto('/learn/srs');
  const freshTerm = fresh.getByRole('region', { name: 'مصطلحات هذا الدرس' }).getByRole('link', { name: 'Acceptance Criteria في القاموس', exact: true });
  await expect(freshTerm).not.toBeFocused();
});

test('disconnect keeps the glossary learner inside the current lesson and preserves the term focus', async ({ page, context }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  const route = '/learn/srs#reader-glossary-title';
  await page.goto(route);
  await expect.poll(() => page.evaluate(() => Boolean(navigator.serviceWorker?.controller)), { timeout: 20000 }).toBe(true);
  const terms = page.getByRole('region', { name: 'مصطلحات هذا الدرس' });
  const term = terms.getByRole('link', { name: 'Acceptance Criteria في القاموس', exact: true });
  await expect(term).toHaveAttribute('href', '/glossary#term-acceptance-criteria');
  await term.focus();
  await context.setOffline(true);
  await expect.poll(() => page.evaluate(() => navigator.onLine)).toBe(false);
  const requests: string[] = [];
  page.on('request', request => { if (new URL(request.url()).pathname === '/glossary') requests.push(request.url()); });
  await term.press('Enter');
  await expect(page).toHaveURL(route, { timeout: 3000 });
  await expect(term).toHaveAttribute('aria-disabled', 'true');
  await expect(term).not.toHaveAttribute('href', /.+/);
  await expect(term).toBeFocused();
  await expect(term).toHaveAccessibleDescription(/المتصفح بدون اتصال/);
  await expect(terms.locator('dd').first()).not.toHaveText('');
  expect(requests).toEqual([]);
  await term.click({ force: true });
  await expect(page).toHaveURL(route);
  await context.setOffline(false);
  await expect(term).toHaveAttribute('href', '/glossary#term-acceptance-criteria');
  await expect(term).toBeFocused();
  await expect(term).not.toHaveAttribute('aria-disabled', 'true');
  await term.press('Enter');
  await expect(page).toHaveURL('/glossary#term-acceptance-criteria');
  await page.goBack();
  await expect(term).toBeFocused();
  expect(await page.evaluate(() => localStorage.getItem('ai-agents-reader-place-v1:srs'))).toBeNull();
});

test('a fresh genuinely saved reader pauses only the online glossary jump and retains its local example', async ({ page, context }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  const route = '/learn/srs';
  await page.goto(route);
  await expect.poll(() => page.evaluate(() => Boolean(navigator.serviceWorker?.controller)), { timeout: 20000 }).toBe(true);
  await page.getByRole('button', { name: 'حفظ للمطالعة بدون إنترنت', exact: true }).press('Enter');
  await expect(page.getByRole('button', { name: 'إزالة النسخة المحفوظة بدون إنترنت', exact: true })).toBeVisible({ timeout: 60000 });
  await page.close();
  await context.setOffline(true);
  await context.addInitScript(() => Object.defineProperty(navigator, 'onLine', { configurable: true, value: false }));
  const fresh = await context.newPage();
  await fresh.setViewportSize({ width: 320, height: 800 });
  const cdp = await context.newCDPSession(fresh);
  await cdp.send('Network.enable');
  await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });
  expect((await fresh.goto(route + '#reader-glossary-title'))?.fromServiceWorker()).toBe(true);
  const terms = fresh.getByRole('region', { name: 'مصطلحات هذا الدرس' });
  const term = terms.getByRole('link', { name: 'Acceptance Criteria في القاموس', exact: true });
  await expect(term).toHaveAttribute('aria-disabled', 'true', { timeout: 3000 });
  await expect(term).not.toHaveAttribute('href', /.+/);
  await expect(term).toHaveAccessibleDescription(/المتصفح بدون اتصال/);
  await term.press('Enter');
  await expect(fresh).toHaveURL(route + '#reader-glossary-title');
  const local = terms.getByRole('link', { name: 'شوف المثال في هذا الدرس: Acceptance Criteria', exact: true });
  await local.press('Enter');
  await expect(fresh).toHaveURL(route + '#srs-trace-evidence-title');
  await expect(fresh.locator('#srs-trace-evidence-title')).toBeFocused();
  expect(await fresh.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('Back from a displaced glossary definition example retains the recoverable prior search', async ({ page, context }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  const address = '/glossary#term-http-202';
  const prior = '٢٠٤';
  await page.goto(address);
  const search = page.getByRole('searchbox', { name: 'ابحث في المصطلحات' });
  const accepted = page.locator('#term-http-202');
  await expect(accepted).toBeFocused();
  await search.fill(prior);
  await expect(accepted).toHaveCount(0);
  await page.evaluate(() => { location.hash = '#term-http-204'; });
  await expect(page.locator('#term-http-204')).toBeFocused();
  await page.goBack();
  await expect(page).toHaveURL(address);
  const card = accepted.locator('xpath=ancestor::aside[1]');
  const restore = card.getByRole('button', { name: 'ارجع للبحث السابق' });
  await expect(restore).toBeVisible();
  const example = card.getByRole('link', { name: 'شوف الفرق بين قبول الطلب واكتماله' });
  await example.press('Enter');
  await expect(page).toHaveURL('/learn/sequence-diagram-modeling#sequence-accepted-vs-finished');
  await expect(page.locator('#sequence-accepted-vs-finished')).toBeInViewport();
  await page.goBack();
  await expect(page).toHaveURL(address);
  await expect(search).toHaveValue('');
  await expect(example).toBeFocused();
  await expect(restore).toBeVisible();
  await expect(page.getByRole('button', { name: 'ارجع للبحث السابق' })).toHaveCount(1);
  expect((await restore.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  const fresh = await context.newPage();
  await fresh.goto(address);
  await expect(fresh.getByRole('searchbox')).toHaveValue('');
  await expect(fresh.getByRole('button', { name: 'ارجع للبحث السابق' })).toHaveCount(0);
  await fresh.close();
  await restore.press('Enter');
  await expect(page).toHaveURL('/glossary');
  await expect(search).toHaveValue(prior);
  await expect(search).toBeFocused();
  await expect(page.locator('#term-http-204')).toBeVisible();
  await expect(accepted).toHaveCount(0);
  await expect(restore).toHaveCount(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

for(const entryKeysAvailable of [true,false]){
  test('fresh glossary example visit focuses its heading instead of an old term link, keys '+entryKeysAvailable,async({page})=>{
    if(!entryKeysAvailable)await page.addInitScript(()=>Object.defineProperty(window,'navigation',{configurable:true,value:undefined}));
    await page.setViewportSize({width:320,height:800});
    const route='/learn/srs#srs-trace-evidence-title';
    const glossary='/glossary#term-acceptance-criteria';
    await page.goto(route);
    await expect(page.getByRole('button',{name:'طباعة كملف PDF',exact:true})).toBeEnabled();
    const term=page.getByRole('region',{name:'مصطلحات هذا الدرس'}).getByRole('link',{name:'Acceptance Criteria في القاموس',exact:true});
    const destination=page.locator('#srs-trace-evidence-title');
    await page.evaluate(()=>Reflect.set(window,'syntheticGlossaryVisitFixture',true));
    await term.press('Enter');
    await expect(page).toHaveURL(glossary);
    await page.goBack();
    await expect(page).toHaveURL(route);
    await expect(term).toBeFocused();
    await term.press('Enter');
    await expect(page).toHaveURL(glossary);
    const example=page.locator('a[data-glossary-result="term-acceptance-criteria-example"]');
    await expect(example).toHaveAttribute('href',route);
    await example.press('Enter');
    await expect(page).toHaveURL(route);
    await expect(destination).toBeFocused();
    await expect(destination).toBeInViewport();
    await expect(term).not.toBeFocused();
    expect(await page.evaluate(()=>Reflect.get(window,'syntheticGlossaryVisitFixture'))).toBe(true);
    expect(await page.evaluate(()=>localStorage.getItem('ai-agents-reader-place-v1:srs'))).toBeNull();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
  });
}
