import { expect, test } from '@playwright/test';

test('browser Back restores the exact selected prompt link in the lesson references', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/learn/prd-specification#reader-steps');
  await expect(page.getByRole('button', { name: 'طباعة كملف PDF', exact: true })).toBeEnabled();
  await page.getByRole('link', { name: 'اختَر من برومبتات التطبيق' }).press('Enter');
  const route = '/learn/prd-specification#reader-related-prompts';
  await expect(page).toHaveURL(route);
  const references = page.getByRole('navigation', { name: 'برومبتات مرتبطة بالدرس' });
  await expect(references.getByRole('heading')).toBeFocused();
  const choices = references.getByRole('link');
  await expect(choices).toHaveCount(2);
  const first = choices.nth(0);
  const second = choices.nth(1);
  const purposes = [];
  for (const link of [first, second]) {
    const purpose = (await link.locator('..').locator('p').innerText()).trim();
    purposes.push(purpose);
    await expect(link).toHaveAccessibleDescription(`${purpose} فتح صفحات البرومبتات يحتاج اتصالًا بالإنترنت. استخدم زر الرجوع في المتصفح للعودة للدرس.`);
  }
  expect(purposes[0]).not.toBe(purposes[1]);
  await page.keyboard.press('Tab');
  await expect(first).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(second).toBeFocused();
  for (const [link, destination] of [
    [second, '/prompts/prompt-03-prd-review'],
    [first, '/prompts/prompt-02-generate-prd-after-grill-me'],
  ] as const) {
    expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await link.press('Enter');
    await expect(page).toHaveURL(destination);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await page.goBack();
    await expect(page).toHaveURL(route);
    await expect(link).toBeFocused();
    await expect(link).toBeInViewport();
  }
  await page.goBack();
  await expect(page).toHaveURL('/learn/prd-specification#reader-steps');
  await expect(page.getByRole('heading', { name: 'خطوات التطبيق على مشروعك', exact: true })).toBeVisible();
  expect(await page.evaluate(() => localStorage.getItem('ai-agents-reader-place-v1:prd-specification'))).toBeNull();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('the lesson keeps ordinary authored prompt links without JavaScript', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/prd-specification#reader-related-prompts');
    const nav = page.getByRole('navigation', { name: 'برومبتات مرتبطة بالدرس' });
    await expect(nav.getByRole('heading')).toBeFocused();
    const second = nav.getByRole('link').nth(1);
    await expect(second).toHaveAttribute('href', '/prompts/prompt-03-prd-review');
    const purpose = (await second.locator('..').locator('p').innerText()).trim();
    await expect(second).toHaveAccessibleDescription(`${purpose} فتح صفحات البرومبتات يحتاج اتصالًا بالإنترنت. استخدم زر الرجوع في المتصفح للعودة للدرس.`);

    await second.press('Enter');
    await expect(page).toHaveURL('/prompts/prompt-03-prd-review');
    await page.goBack();
    await expect(page).toHaveURL('/learn/prd-specification#reader-related-prompts');
    await expect(nav).toBeVisible();
  } finally {
    await context.close();
  }
});

test('a disconnected prompt reference does not leave the current reader, and reconnect keeps the chosen reference', async ({ page, context }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  const route = '/learn/prd-specification';
  await page.goto(route + '#reader-steps');
  await expect.poll(() => page.evaluate(() => Boolean(navigator.serviceWorker?.controller)), { timeout: 20000 }).toBe(true);
  await context.setOffline(true);
  await expect.poll(() => page.evaluate(() => navigator.onLine)).toBe(false);
  const jump = page.getByRole('link', { name: 'اختَر من برومبتات التطبيق', exact: true });
  await jump.press('Enter');
  await expect(page).toHaveURL(route + '#reader-related-prompts');
  const references = page.getByRole('navigation', { name: 'برومبتات مرتبطة بالدرس' });
  const choices = references.getByRole('link');
  await expect(choices).toHaveCount(2);
  const second = choices.nth(1);
  const requests: string[] = [];
  page.on('request', request => { if (new URL(request.url()).pathname.startsWith('/prompts/')) requests.push(request.url()); });
  await second.press('Enter');
  await expect(page).toHaveURL(route + '#reader-related-prompts', { timeout: 3000 });
  for (const link of await choices.all()) {
    await expect(link).toHaveAttribute('aria-disabled', 'true');
    await expect(link).not.toHaveAttribute('href', /.+/);
    await expect(link).toHaveAccessibleDescription(/المتصفح بدون اتصال/);
  }
  await expect(second).toBeFocused();
  expect(requests).toEqual([]);
  await second.click({ force: true });
  await expect(page).toHaveURL(route + '#reader-related-prompts');
  await context.setOffline(false);
  await expect(second).toHaveAttribute('href', '/prompts/prompt-03-prd-review');
  await expect(second).toBeFocused();
  await second.press('Enter');
  await expect(page).toHaveURL('/prompts/prompt-03-prd-review');
  await page.goBack();
  await expect(second).toBeFocused();
  expect(await page.evaluate(() => localStorage.getItem('ai-agents-reader-place-v1:prd-specification'))).toBeNull();
});

test('a genuinely saved reader pauses the single prompt shortcut and reference without hiding the lesson steps', async ({ page, context }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  const route = '/learn/discovery-grill-me';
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
  const url = route + '#reader-steps';
  expect((await fresh.goto(url))?.fromServiceWorker()).toBe(true);
  const shortcut = fresh.getByRole('link', { name: /افتح برومبت التطبيق: Grill Me/ });
  const related = fresh.getByRole('navigation', { name: 'برومبتات مرتبطة بالدرس' });
  const reference = related.getByRole('link', { name: 'Grill Me: استكشاف المنتج', exact: true });
  for (const link of [shortcut, reference]) {
    await expect(link).toHaveAttribute('aria-disabled', 'true', { timeout: 3000 });
    await expect(link).not.toHaveAttribute('href', /.+/);
    await expect(link).toHaveAccessibleDescription(/المتصفح بدون اتصال/);
    expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await link.press('Enter');
    await expect(fresh).toHaveURL(url);
    await expect(link).toBeFocused();
  }
  await expect(related).toContainText('اختَر حسب المخرج اللي بدك تعمله');
  const review = fresh.getByRole('link', { name: 'راجع ناتج الخطوات', exact: true });
  await review.press('Enter');
  await expect(fresh).toHaveURL(route + '#reader-rubric');
  await expect(fresh.locator('#reader-rubric')).toBeFocused();
  expect(await fresh.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  await fresh.goBack();
  await expect(fresh).toHaveURL(url);
  await shortcut.focus();
  await context.setOffline(false);
  await fresh.evaluate(() => {
    Object.defineProperty(navigator, 'onLine', { configurable: true, value: true });
    window.dispatchEvent(new Event('online'));
  });
  await expect(shortcut).toHaveAttribute('href', '/prompts/prompt-01-grill-me-product-discovery');
  await expect(shortcut).toBeFocused();
  await shortcut.press('Enter');
  await expect(fresh).toHaveURL('/prompts/prompt-01-grill-me-product-discovery');
  await fresh.goBack();
  await expect(fresh).toHaveURL(url);
  await expect(shortcut).toBeFocused();
  await expect(shortcut).toBeInViewport();
});

test('browser Back restores the step shortcut, not the reference to the same prompt', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  const route = '/learn/discovery-grill-me#reader-steps';
  await page.goto(route);
  await expect(page.getByRole('button', { name: 'طباعة كملف PDF', exact: true })).toBeEnabled();
  const shortcut = page.getByRole('link', { name: /افتح برومبت التطبيق: Grill Me/ });
  const reference = page.getByRole('navigation', { name: 'برومبتات مرتبطة بالدرس' }).getByRole('link', { name: 'Grill Me: استكشاف المنتج', exact: true });
  const destination = '/prompts/prompt-01-grill-me-product-discovery';
  await expect(shortcut).toHaveAttribute('href', destination);
  await expect(reference).toHaveAttribute('href', destination);
  await page.evaluate(() => Reflect.set(window, 'syntheticReaderDocumentMarker', 'same-document'));
  await shortcut.press('Enter');
  await expect(page).toHaveURL(destination);
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await page.goBack();
  await expect(page).toHaveURL(route);
  await expect(shortcut).toBeFocused();
  await expect(shortcut).toBeInViewport();
  await expect(reference).not.toBeFocused();
  expect(await page.evaluate(() => Reflect.get(window, 'syntheticReaderDocumentMarker'))).toBe('same-document');
  await expect(shortcut).toHaveAccessibleDescription(/الرجوع في المتصفح/);
  // Activating the other source for the same destination keeps its own return.
  await reference.press('Enter');
  await expect(page).toHaveURL(destination);
  await page.goBack();
  await expect(reference).toBeFocused();
  await expect(shortcut).not.toBeFocused();
  expect(await page.evaluate(() => localStorage.getItem('ai-agents-reader-place-v1:discovery-grill-me'))).toBeNull();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('the step prompt shortcut remains a native link without JavaScript', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    const route = '/learn/discovery-grill-me#reader-steps';
    await page.goto(route);
    const shortcut = page.getByRole('link', { name: /افتح برومبت التطبيق: Grill Me/ });
    await expect(shortcut).toHaveAccessibleDescription(/الرجوع في المتصفح/);
    expect((await shortcut.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await shortcut.press('Enter');
    await expect(page).toHaveURL('/prompts/prompt-01-grill-me-product-discovery');
    await page.goBack();
    await expect(page).toHaveURL(route);
    await expect(shortcut).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally { await context.close(); }
});

for (const entryKeysAvailable of [true, false]) {
  test('fresh steps link does not reclaim the old prompt shortcut (entry keys '+entryKeysAvailable+')', async ({page}) => {
    if (!entryKeysAvailable) await page.addInitScript(() => Object.defineProperty(window, 'navigation', {configurable:true,value:undefined}));
    await page.setViewportSize({width:320,height:800});
    const route='/learn/discovery-grill-me#reader-steps';
    const prompt='/prompts/prompt-01-grill-me-product-discovery';
    await page.goto(route);
    await expect(page.getByRole('button',{name:'طباعة كملف PDF',exact:true})).toBeEnabled();
    const shortcut=page.getByRole('link',{name:/افتح برومبت التطبيق: Grill Me/});
    const steps=page.locator('#reader-steps');
    await page.evaluate(()=>Reflect.set(window,'syntheticReaderFreshVisit',true));
    await shortcut.press('Enter');
    await expect(page).toHaveURL(prompt);
    await page.goBack();
    await expect(page).toHaveURL(route);
    await expect(shortcut).toBeFocused();
    await shortcut.press('Enter');
    await expect(page).toHaveURL(prompt);
    const related=page.locator('#prompt-related-topics a[href="'+route+'"]');
    await expect(related).toBeVisible();
    await related.press('Enter');
    await expect(page).toHaveURL(route);
    await expect(steps).toBeFocused();
    await expect(steps).toBeInViewport();
    await expect(shortcut).not.toBeFocused();
    expect(await page.evaluate(()=>Reflect.get(window,'syntheticReaderFreshVisit'))).toBe(true);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
  });
}

test('a fresh lesson link does not reclaim the previous reference on the same lesson URL', async ({page}) => {
  await page.setViewportSize({width:320,height:800});
  const route='/learn/prd-specification';
  const prompt='/prompts/prompt-03-prd-review';
  await page.goto(route);
  await expect(page.getByRole('button',{name:'طباعة كملف PDF',exact:true})).toBeEnabled();
  const reference=page.getByRole('navigation',{name:'برومبتات مرتبطة بالدرس'}).getByRole('link').nth(1);
  await expect(reference).toHaveAttribute('href',prompt);
  await reference.press('Enter');
  await expect(page).toHaveURL(prompt);
  await page.goBack();
  await expect(page).toHaveURL(route);
  await expect(reference).toBeFocused();
  await reference.press('Enter');
  await expect(page).toHaveURL(prompt);
  const related=page.locator('#prompt-related-topics a[href="'+route+'"]');
  await related.press('Enter');
  await expect(page).toHaveURL(route);
  // Wait for the mounted reader and the deferred return decision, then
  // let keyboard navigation start from the fresh page rather than the old link.
  await expect(page.getByRole('button',{name:'طباعة كملف PDF',exact:true})).toBeEnabled();
  await page.evaluate(()=>new Promise<void>(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))));
  await expect(reference).not.toBeFocused();
  expect(await page.evaluate(()=>localStorage.getItem('ai-agents-reader-place-v1:prd-specification'))).toBeNull();
});
