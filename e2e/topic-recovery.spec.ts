import { expect, test } from '@playwright/test';

for (const route of ['/course-link-that-does-not-exist', '/learn/topic-that-was-never-published']) {
  test(`missing ${route} returns 404 and offers working recovery links`, async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 780 });
    const response = await page.goto(route);
    expect(response?.status()).toBe(404);
    await expect(page.getByRole('heading', { name: 'الصفحة غير موجودة', exact: true })).toBeVisible();
    await expect(page.getByRole('main')).toHaveCount(1);
    await expect(page.getByRole('main')).toHaveId('main-content');
    const skip = page.getByRole('link', { name: 'تخطي إلى المحتوى الرئيسي', exact: true });
    await skip.focus();
    await skip.press('Enter');
    await expect(page.getByRole('main')).toBeFocused();

    const nav = page.getByRole('navigation', { name: 'روابط تساعدك تكمل' });
    await expect(nav.getByRole('link', { name: /فهرس الموضوعات/ })).toHaveAttribute('href', '/#catalog-topic-search');
    await expect(nav.getByRole('link', { name: /فهرس محاضرات الإنتاج/ })).toHaveAttribute('href', '/learn/production#lectures');
    await expect(nav.getByRole('link', { name: /مكتبة البرومبتات/ })).toHaveAttribute('href', '/prompts#prompt-catalog');
    await expect(nav.getByRole('link', { name: /خارطة المشروع/ })).toHaveAttribute('href', '/start#project-path');
    await expect(nav.getByRole('link', { name: /الأسئلة الشائعة/ })).toHaveAttribute('href', '/faq');
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);

    const search = page.getByRole('searchbox', { name: 'اسم الدرس أو رقمه' });
    await search.fill('nothing-matches-zzz');
    await expect(page.getByRole('status').filter({ hasText: 'لم نجد درسًا مطابقًا' })).toBeVisible();
    await expect(page.getByRole('list', { name: 'الدروس المطابقة' })).toHaveCount(0);
    const results = page.getByRole('list', { name: 'الدروس المطابقة' });
    await search.fill('درس ۰۳۱');
    await expect(results.getByRole('link')).toHaveCount(1);
    await expect(results.getByRole('link')).toHaveAttribute('href', '/learn/react-components-state');
    await search.fill('/learn/user-flow-modeling');
    const lesson = results.getByRole('link').first();
    await expect(lesson).toHaveAttribute('href', '/learn/user-flow-modeling');
    await lesson.focus();
    await lesson.press('Enter');
    await expect(page).toHaveURL(/\/learn\/user-flow-modeling$/);
    await expect(page.getByRole('heading', { level: 1 })).toContainText('User Flow');
  });
}

test('legacy course links resolve without using the recovery page', async ({ page }) => {
  await page.goto('/lectures/04-pending');
  await expect(page).toHaveURL(/\/learn\/git-project-docs$/);
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Git');
  await expect(page.getByRole('searchbox', { name: 'اسم الدرس أو رقمه' })).toHaveCount(0);
});

test('an unlisted production lecture offers the right index without opening it automatically', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 780 });
  await page.goto('/learn/missing-lecture-example');
  const search = page.getByRole('searchbox', { name: 'اسم الدرس أو رقمه' });
  const link = page.getByRole('link', { name: 'افتح فهرس محاضرات الإنتاج', exact: true });
  for (const query of ['محاضرة ٩٩٩', '/learn/production/٢١?old=draft#example']) {
    await search.fill(query);
    await expect(page.getByRole('status').filter({ hasText: 'لم نجد محاضرة إنتاج بهذا الرقم' })).toBeVisible();
    await expect(page.getByRole('list', { name: 'الدروس المطابقة' })).toHaveCount(0);
    await search.press('Enter');
    await expect(link).toBeFocused();
    await expect(link).toHaveAttribute('href', '/learn/production#lectures');
    await expect(page).toHaveURL('/learn/missing-lecture-example');
    expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  }
  await link.press('Enter');
  await expect(page).toHaveURL('/learn/production#lectures');
  await expect(page.locator('#lectures')).toBeFocused();
  await expect(page.locator('#lectures a[id^="production-lecture-"]')).toHaveCount(7);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('recovery focuses the verified result without navigating or opening an external pasted URL', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 });
  await page.goto('/learn/typo-in-the-lesson-slug');
  const search = page.getByRole('searchbox', { name: 'اسم الدرس أو رقمه' });
  await search.fill('not-a-published-lesson-xx');
  const noMatchExample=page.getByRole('button',{name:'جرّب «درس ٢٠»',exact:true});
  await expect(noMatchExample).toBeVisible();
  await search.press('Enter');
  await expect(noMatchExample).toBeFocused();
  await expect(search).toHaveValue('not-a-published-lesson-xx');
  await expect(page).toHaveURL(/\/learn\/typo-in-the-lesson-slug$/);
  await search.fill('درس ۰۳۱');
  const result = page.getByRole('list', { name: 'الدروس المطابقة' }).getByRole('link');
  await expect(result).toHaveAttribute('href', '/learn/react-components-state');
  await search.press('Escape');
  await expect(search).toBeFocused();
  await expect(search).toHaveValue('');
  await expect(result).toHaveCount(0);
  await search.fill('درس ٠٣١');
  const clear = page.getByRole('button', { name: 'مسح البحث', exact: true });
  await expect(clear).toBeVisible();
  expect((await clear.boundingBox())?.height).toBeGreaterThanOrEqual(44);
  await clear.click();
  await expect(search).toBeFocused();
  await expect(search).toHaveValue('');
  await search.fill('https://example.invalid/learn/react-components-state?draft=example#old');
  await search.press('Enter');
  await expect(result).toBeFocused();
  await expect(page).toHaveURL(/\/learn\/typo-in-the-lesson-slug$/);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await result.press('Enter');
  await expect(page).toHaveURL(/\/learn\/react-components-state$/);
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false, viewport: { width: 320, height: 720 } });
  test('the recovery page substitutes a working index link for the inactive search', async ({ page }) => {
    const response = await page.goto('/learn/missing-lesson-without-scripts');
    expect(response?.status()).toBe(404);
    await expect(page.getByRole('searchbox', { name: 'اسم الدرس أو رقمه' })).toHaveCount(0);
    const routes = page.getByRole('list', { name: 'فهارس استعادة روابط الدورة' });
    await expect(routes.getByRole('link')).toHaveCount(9);
    for (const link of await routes.getByRole('link').all()) {
      expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    }
    await routes.getByRole('link', { name: 'كل الدروس حسب المرحلة' }).press('Enter');
    await expect(page).toHaveURL('/learn#learn-stage-index');
    await expect(page.locator('#learn-stage-index')).toBeFocused();
    await page.getByRole('navigation', { name: 'اختصارات المراحل الست' }).getByRole('link').last().press('Enter');
    await expect(page).toHaveURL('/learn#overview-stage-06');
    await page.locator('#overview-stage-06-lessons').press('Enter');
    await page.locator('#overview-topic-project-portfolio-entry').press('Enter');
    await expect(page).toHaveURL('/learn/project-portfolio-entry');
  });

  test('the non-interactive recovery panel opens the prompt catalog directly', async ({ page }) => {
    expect((await page.goto('/prompts/old-unpublished-prompt'))?.status()).toBe(404);
    const routes = page.getByRole('list', { name: 'فهارس استعادة روابط الدورة' });
    await routes.getByRole('link', { name: 'فهرس البرومبتات' }).press('Enter');
    await expect(page).toHaveURL('/prompts#prompt-catalog');
    await expect(page.locator('#prompt-catalog')).toBeInViewport();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  });
});

test('recovery keeps core topic numbers separate from explicit production lecture searches', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 780 });
  await page.goto('/learn/pasted-old-course-address');
  const search = page.getByRole('searchbox', { name: 'اسم الدرس أو رقمه' });
  await search.fill('درس ٢٠');
  const regular = page.getByRole('list', { name: 'الدروس المطابقة' }).getByRole('link');
  await expect(regular).toHaveAttribute('href', '/learn/screen-inventory');
  await search.fill('محاضرة رقم ۰۲۰');
  await expect(page.getByRole('list', { name: 'الدروس المطابقة' })).toHaveCount(0);
  await expect(page.getByRole('status').filter({ hasText: 'ترقيمها منفصل' })).toBeVisible();
  const lecture = page.getByRole('link', { name: /محاضرة 20.*يوم العرض/ });
  await search.press('Enter');
  await expect(lecture).toBeFocused();
  await expect(page).toHaveURL(/\/learn\/pasted-old-course-address$/);
  await lecture.press('Enter');
  await expect(page).toHaveURL(/\/learn\/production\/20$/);
});

test('a pasted production lecture URL recovers the canonical local page without contacting its origin', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 });
  const externalRequests: string[] = [];
  page.on('request', (request) => {
    if (new URL(request.url()).hostname === 'example.invalid') externalRequests.push(request.url());
  });
  await page.goto('/learn/typo-in-production-link');
  const search = page.getByRole('searchbox', { name: 'اسم الدرس أو رقمه' });
  await search.fill('https://example.invalid/learn/production/%D9%A2%D9%A1?draft=example#old');
  await expect(page.getByRole('status').filter({ hasText: 'لم نجد محاضرة إنتاج بهذا الرقم' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'افتح فهرس محاضرات الإنتاج', exact: true })).toHaveAttribute('href', '/learn/production#lectures');
  const result = page.getByRole('link', { name: /محاضرة 20.*يوم العرض/ });
  for (const segment of ['٢٠', '%D9%A0%D9%A2%D9%A0', '020']) {
    await search.fill(`https://example.invalid/learn/production/${segment}?draft=example#old`);
    await search.press('Enter');
    await expect(result).toBeFocused();
    await expect(page).toHaveURL(/\/learn\/typo-in-production-link$/);
    await expect(result).toHaveAttribute('href', '/learn/production/20');
  }
  await result.press('Enter');
  await expect(page).toHaveURL(/\/learn\/production\/20$/);
  expect(externalRequests).toEqual([]);
});

test.describe('production recovery without JavaScript', () => {
  test.use({ javaScriptEnabled: false, viewport: { width: 320, height: 720 } });
  test('the fallback opens the production lecture index and a real lecture by keyboard', async ({ page }) => {
    await page.goto('/learn/typo-in-production-link');
    const index = page.getByRole('region', { name: 'دور على الدرس اللي كنت بدك تفتحه' }).getByRole('link', { name: 'فهرس محاضرات الإنتاج', exact: true });
    await index.focus();
    await index.press('Enter');
    await expect(page).toHaveURL(/\/learn\/production#lectures$/);
    const lesson = page.locator('#lectures').locator('a[href="/learn/production/20"]');
    await lesson.focus();
    await lesson.press('Enter');
    await expect(page).toHaveURL(/\/learn\/production\/20$/);
  });
});

test('a pasted prompt link recovers the exact local prompt without forwarding private URL parts', async ({ page }) => {
  const externalRequests: string[] = [];
  page.on('request', request => {
    if (new URL(request.url()).hostname === 'example.invalid') externalRequests.push(request.url());
  });
  await page.setViewportSize({ width: 320, height: 780 });
  const stale = '/prompts/missing-prompt-example';
  expect((await page.goto(stale))?.status()).toBe(404);
  const search = page.getByRole('searchbox', { name: 'اسم الدرس أو رقمه' });
  await search.fill('/prompts/no-exact-prompt');
  await expect(page.getByRole('status').filter({ hasText: 'لم نجد برومبت منشورًا' })).toBeVisible();
  const catalog = page.getByRole('link', { name: 'افتح فهرس البرومبتات', exact: true });
  await search.press('Enter');
  await expect(catalog).toBeFocused();
  await expect(catalog).toHaveAttribute('href', '/prompts#prompt-catalog');
  await expect(page).toHaveURL(stale);

  await search.fill('https://example.invalid/prompts/%70rompt-04-github-documentation-setup/?private=marker#draft');
  const prompt = page.getByRole('link', { name: 'برومبت · إعداد توثيق GitHub', exact: true });
  await search.press('Enter');
  await expect(prompt).toBeFocused();
  await expect(prompt).toHaveAttribute('href', '/prompts/prompt-04-github-documentation-setup');
  await expect(page.getByRole('list', { name: 'الدروس المطابقة' })).toHaveCount(0);
  await expect(page).toHaveURL(stale);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  await prompt.press('Enter');
  await expect(page).toHaveURL('/prompts/prompt-04-github-documentation-setup');
  await expect(page.getByRole('heading', { name: 'إعداد توثيق GitHub', exact: true })).toBeVisible();
  await page.goBack();
  await expect(page).toHaveURL(stale);
  await expect(search).toHaveValue('https://example.invalid/prompts/%70rompt-04-github-documentation-setup/?private=marker#draft');
  await expect(prompt).toBeFocused();
  expect(externalRequests).toEqual([]);
});

test('a known legacy lesson URL resolves to its published lesson without carrying old URL details', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  const missing = '/learn/old-link-recovery-example';
  await page.goto(missing);
  const field = page.getByRole('searchbox', { name: 'اسم الدرس أو رقمه' });
  const list = page.getByRole('list', { name: 'الدروس المطابقة' });
  await field.fill('https://example.invalid/learn/lecture-04-pending/?draft=private#old-section');
  await expect(page.getByRole('status').filter({ hasText: 'الدرس المنشور المقابل للرابط القديم' })).toBeVisible();
  const link = list.getByRole('link');
  await expect(link).toHaveCount(1);
  await expect(link).toHaveAttribute('href', '/learn/git-project-docs');
  await field.press('Enter');
  await expect(link).toBeFocused();
  await expect(page).toHaveURL(missing);
  expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await link.press('Enter');
  await expect(page).toHaveURL('/learn/git-project-docs');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('a known composite legacy URL offers all published choices without assuming which one is wanted', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  const missing = '/learn/group-recovery-example';
  await page.goto(missing);
  const field = page.getByRole('searchbox', { name: 'اسم الدرس أو رقمه' });
  const group = page.getByRole('list', { name: 'الدروس المنشورة من العنوان القديم' });
  for (const query of ['/learn/topic-04', 'https://example.invalid/learn/git-github-user-flow/?draft=private#old']) {
    await field.fill(query);
    await expect(page.getByRole('status').filter({ hasText: 'ما اخترنا واحدًا عنك' })).toBeVisible();
    await expect(group.getByRole('link')).toHaveCount(6);
    await expect(group.getByRole('link').first()).toHaveAttribute('href', '/learn/conceptual-domain-model');
    await expect(group.getByRole('link').last()).toHaveAttribute('href', '/learn/class-diagram-design');
    await field.press('Enter');
    await expect(group.getByRole('link').first()).toBeFocused();
    await expect(page).toHaveURL(missing);
  }
  const choice = group.getByRole('link').last();
  expect((await choice.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await choice.press('Enter');
  await expect(page).toHaveURL('/learn/class-diagram-design');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('Back to a legacy recovery restores the exact selected result without persisting pasted text', async ({ page, context }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  const missing = '/learn/group-recovery-example';
  const pasted = 'https://example.invalid/learn/git-github-user-flow/?draft=private-recovery-marker#old';
  const externalRequests: string[] = [];
  page.on('request', request => {
    if (new URL(request.url()).hostname === 'example.invalid') externalRequests.push(request.url());
  });
  expect((await page.goto(missing))?.status()).toBe(404);
  const field = page.getByRole('searchbox', { name: 'اسم الدرس أو رقمه' });
  await field.fill(pasted);
  const list = page.getByRole('list', { name: 'الدروس المنشورة من العنوان القديم' });
  await field.press('Enter');
  await expect(list.getByRole('link').first()).toBeFocused();
  await page.keyboard.press('Tab');
  const chosen = list.getByRole('link').nth(1);
  await expect(chosen).toBeFocused();
  const destination = await chosen.getAttribute('href');
  await chosen.press('Enter');
  await expect(page).toHaveURL(destination!);
  await expect(page).not.toHaveURL(/private-recovery-marker|#old/);

  await page.goBack();
  await expect(page).toHaveURL(missing);
  await expect(field).toHaveValue(pasted);
  await expect(chosen).toBeFocused();
  await expect(chosen).toBeInViewport();
  await page.keyboard.press('Tab');
  await expect(list.getByRole('link').nth(2)).toBeFocused();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  expect(await page.evaluate(() => JSON.stringify([localStorage, sessionStorage]))).not.toContain('private-recovery-marker');
  expect(externalRequests).toEqual([]);

  const newTab = await context.newPage();
  await newTab.goto(missing);
  await expect(newTab.getByRole('searchbox', { name: 'اسم الدرس أو رقمه' })).toHaveValue('');
  await newTab.close();
});

test('Back from a recovered production lecture keeps the typed number and restores its link', async ({ page }) => {
  const missing = '/learn/production/99';
  await page.goto(missing);
  const field = page.getByRole('searchbox', { name: 'اسم الدرس أو رقمه' });
  await field.fill('محاضرة ٢٠');
  await field.press('Enter');
  const lecture = page.getByRole('link', { name: /محاضرة 20.*يوم العرض/ });
  await expect(lecture).toBeFocused();
  await lecture.press('Enter');
  await expect(page).toHaveURL('/learn/production/20');
  await page.goBack();
  await expect(page).toHaveURL(missing);
  await expect(field).toHaveValue('محاضرة ٢٠');
  await expect(lecture).toBeFocused();
});

test('recovery keeps the same index links when search loads and when no match appears', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  let resume = () => {};
  const pause = new Promise<void>(resolve => { resume = resolve; });
  await page.route(url => url.pathname.includes('/_next/static/chunks/') && url.pathname.endsWith('.js'), async route => {
    await pause;
    await route.continue();
  });
  await page.goto('/learn/missing-link-with-delayed-search', { waitUntil: 'commit' });
  const indexes = page.getByRole('list', { name: 'فهارس استعادة روابط الدورة' });
  const stage = indexes.getByRole('link', { name: 'كل الدروس حسب المرحلة', exact: true });
  const search = page.getByRole('searchbox', { name: 'اسم الدرس أو رقمه', exact: true });
  const expectedIndexHrefs = [
    '/learn#learn-stage-index', '/learn#learn-local-labs', '/learn/examples', '/learn/training-files', '/learn#learn-diagram-sources',
    '/learn/rubric-worksheets', '/learn/production#lectures',
    '/learn/production#production-supplement-directory', '/prompts#prompt-catalog',
  ];
  const hrefs = () => indexes.getByRole('link').evaluateAll(links => links.map(link => link.getAttribute('href')));
  try {
    await expect(search).toHaveCount(0);
    await expect.poll(hrefs).toEqual(expectedIndexHrefs);
    await stage.focus();
    await expect(stage).toBeFocused();
  } finally {
    resume();
  }
  await expect(search).toBeVisible();
  await expect(stage).toHaveAttribute('href', '/learn#learn-stage-index');
  await expect(stage).toBeVisible();
  await search.fill('missing-course-example-xyzzy');
  const noMatchExample=page.getByRole('button',{name:'جرّب «درس ٢٠»',exact:true});
  await expect(noMatchExample).toBeVisible();
  await search.press('Enter');
  await expect(noMatchExample).toBeFocused();
  await expect(search).toHaveValue('missing-course-example-xyzzy');
  await expect(page.getByRole('status').filter({ hasText: 'لم نجد درسًا مطابقًا' })).toBeVisible();
  await expect.poll(hrefs).toEqual(expectedIndexHrefs);
  expect((await stage.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  await stage.press('Enter');
  await expect(page).toHaveURL('/learn#learn-stage-index');
  await expect(page.locator('#learn-stage-index')).toBeFocused();
});

for (const item of [
  { stale: '/learn/REACT-COMPONENTS-STATE', destination: '/learn/react-components-state', kind: 'موضوع أساسي' },
  { stale: '/learn/production/%D9%A2%D9%A0', destination: '/learn/production/20', kind: 'محاضرة إنتاج' },
  { stale: '/prompts/PROMPT-04-GITHUB-DOCUMENTATION-SETUP', destination: '/prompts/prompt-04-github-documentation-setup', kind: 'برومبت' },
]) {
  test(`404 offers an exact current-address recovery for ${item.kind} without auto-opening it`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 780 });
    const stale = item.stale + '?private=synthetic-marker#unverified-part';
    expect((await page.goto(stale))?.status()).toBe(404);
    const field = page.getByRole('searchbox', { name: 'اسم الدرس أو رقمه' });
    const suggestion = page.getByRole('link', { name: new RegExp('^' + item.kind + ' ·') });
    await expect(field).toHaveValue('');
    await expect(suggestion).toHaveAttribute('href', item.destination);
    await expect(suggestion).toHaveAccessibleDescription(/من البداية/);
    await expect(page).toHaveURL(stale);
    await expect(suggestion).not.toBeFocused();
    expect((await suggestion.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await field.fill('zzz-unlisted-example');
    await expect(suggestion).toHaveCount(0);
    await field.press('Escape');
    await field.press('Enter');
    await expect(suggestion).toBeFocused();
    await expect(page).toHaveURL(stale);
    await suggestion.press('Enter');
    await expect(page).toHaveURL(item.destination);
    await page.goBack();
    await expect(page).toHaveURL(stale);
    await expect(suggestion).toBeFocused();
    await expect(field).toHaveValue('');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    expect(await page.evaluate(() => JSON.stringify([localStorage, sessionStorage]))).not.toContain('synthetic-marker');
  });
}

test('a broad recovery query can show more than five matches and return to the chosen result', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  const route = '/learn/need-a-broad-search';
  expect((await page.goto(route))?.status()).toBe(404);
  const search = page.getByRole('searchbox', { name: 'اسم الدرس أو رقمه' });
  const list = page.getByRole('list', { name: 'الدروس المطابقة', exact: true });
  const links = list.getByRole('link');
  const open = page.getByRole('button', { name: 'اعرض كل الدروس المطابقة' });
  const close = page.getByRole('button', { name: 'اعرض أول خمس نتائج فقط' });
  const jump = page.getByRole('button', { name: 'انتقل للنتائج الإضافية' });
  await search.fill('project');
  await expect(links).toHaveCount(5);
  await expect(open).toHaveAttribute('aria-expanded', 'false');
  await expect(jump).toHaveCount(0);
  expect((await open.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await open.press('Enter');
  await expect(close).toBeFocused();
  await expect(close).toHaveAttribute('aria-expanded', 'true');
  expect(await links.count()).toBeGreaterThan(5);
  await expect(search).toHaveValue('project');
  await expect(page).toHaveURL(route);
  const sixth = links.nth(5);
  const target = await sixth.getAttribute('href');
  expect(target).toMatch(/^\/learn\//);
  expect((await jump.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await page.keyboard.press('Tab');
  await expect(jump).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(sixth).toBeFocused();
  await expect(sixth).toBeInViewport();
  await expect(page).toHaveURL(route);
  await expect(search).toHaveValue('project');
  await page.keyboard.press('Tab');
  await expect(links.nth(6)).toBeFocused();
  await page.keyboard.press('Shift+Tab');
  await expect(sixth).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(target!);
  await page.goBack();
  await expect(page).toHaveURL(route);
  await expect(search).toHaveValue('project');
  await expect(close).toHaveAttribute('aria-expanded', 'true');
  await expect(sixth).toBeFocused();
  await expect(sixth).toBeInViewport();
  await page.keyboard.down('Escape');
  try {
    await expect(search).toBeFocused();
    await page.keyboard.down('Escape');
  } finally {
    await page.keyboard.up('Escape');
  }
  await expect(search).toBeInViewport();
  await expect(search).toHaveValue('project');
  await expect(close).toHaveAttribute('aria-expanded', 'true');
  await expect(sixth).toBeVisible();
  await expect(page).toHaveURL(route);
  await close.press('Escape');
  await expect(search).toBeFocused();
  await expect(search).toHaveValue('project');
  await expect(close).toHaveAttribute('aria-expanded', 'true');
  await close.press('Enter');
  await expect(open).toBeFocused();
  await expect(links).toHaveCount(5);
  await expect(jump).toHaveCount(0);
  await open.press('Enter');
  await search.fill('درس ٣١');
  await expect(close).toHaveCount(0);
  await expect(links).toHaveCount(1);
  await expect(jump).toHaveCount(0);
  await search.fill('project');
  await expect(open).toHaveAttribute('aria-expanded', 'false');
  await expect(links).toHaveCount(5);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('no-match examples teach the difference between a core lesson and a production lecture', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 });
  const path = '/learn/missing-example-lookup';
  expect((await page.goto(path))?.status()).toBe(404);
  const search = page.getByRole('searchbox', { name: 'اسم الدرس أو رقمه' });
  for (const example of [
    { input: 'درس ٢٠', href: '/learn/screen-inventory' },
    { input: 'محاضرة ٢٠', href: '/learn/production/20' },
    { input: 'مختبر ٥٢', href: '/learn/vercel-frontend-deployment#next-public-build-proof' },
  ]) {
    await search.fill('no-course-match-xyz');
    await search.press('Enter');
    await expect(page.getByRole('button', { name: 'جرّب «درس ٢٠»', exact: true })).toBeFocused();
    if (example.input === 'محاضرة ٢٠' || example.input === 'مختبر ٥٢') await page.keyboard.press('Tab');
    if (example.input === 'مختبر ٥٢') await page.keyboard.press('Tab');
    const button = page.getByRole('button', { name: 'جرّب «' + example.input + '»' });
    await expect(button).toBeFocused();
    expect((await button.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await page.keyboard.press('Space');
    await expect(search).toBeFocused();
    await expect(search).toHaveValue(example.input);
    await expect(button).toHaveCount(0);
    await expect(page).toHaveURL(path);
    await search.press('Enter');
    await expect(page.locator('a[data-recovery-result]')).toBeFocused();
    await expect(page.locator('a[data-recovery-result]')).toHaveAttribute('href', example.href);
    await expect(page).toHaveURL(path);
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

for (const javaScriptEnabled of [true, false]) {
  test(`the 404 cards use concise names and focus exact index destinations (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 780 } });
    try {
      const page = await context.newPage();
      const missing = '/learn/not-a-real-course-card';
      const nav = page.getByRole('navigation', { name: 'روابط تساعدك تكمل' });
      const targets = [
        ['فهرس الموضوعات', '/#catalog-topic-search', 'catalog-topic-search', 'قبل أزرار البحث والتصفية'],
        ['فهرس محاضرات الإنتاج', '/learn/production#lectures', 'lectures', 'المحاضرات ١٤–٢٠'],
        ['مكتبة البرومبتات', '/prompts#prompt-catalog', 'prompt-catalog', 'الكتالوج'],
        ['خارطة المشروع', '/start#project-path', 'project-path', 'للمرحلة اللي كنت تشتغل عليها'],
      ] as const;
      for (const [name, href, id, description] of targets) {
        expect((await page.goto(missing))?.status()).toBe(404);
        await expect(nav.getByRole('link')).toHaveCount(5);
        const link = nav.getByRole('link', { name, exact: true });
        await expect(link).toHaveAccessibleDescription(new RegExp(description));
        expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        await link.press('Enter');
        await expect(page).toHaveURL(href);
        const target = page.locator(`#${id}`);
        await expect(target).toBeFocused();
        await expect(target).toBeInViewport();
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
      }
      await page.goto(missing);
      const faq = nav.getByRole('link', { name: 'الأسئلة الشائعة', exact: true });
      await expect(faq).toHaveAccessibleDescription(/خطوات عملية/);
      await faq.press('Enter');
      await expect(page).toHaveURL('/faq');
      await expect(page.getByRole('heading', { name: 'الأسئلة الشائعة', level: 1 })).toBeVisible();
    } finally {
      await context.close();
    }
  });
}

for (const [query, href] of [
  ['درس ٣١', '/learn/react-components-state'],
  ['محاضرة ٢٠', '/learn/production/20'],
  ['مختبر ٥٢', '/learn/vercel-frontend-deployment#next-public-build-proof'],
  ['/prompts/prompt-03-prd-review', '/prompts/prompt-03-prd-review'],
] as const) {
  test(`holding Enter after recovery focus never opens a result: ${query}`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 780 });
    const missing = '/learn/missing-held-enter-example';
    await page.goto(missing);
    const search = page.getByRole('searchbox', { name: 'اسم الدرس أو رقمه' });
    const result = page.locator(`[data-recovery-result][href="${href}"]`);
    await search.fill(query);
    await expect(result).toBeVisible();
    await page.evaluate(() => {
      Reflect.set(window, 'recoveryActivations', 0);
      document.addEventListener('click', event => {
        if (event.target instanceof Element && event.target.closest('[data-recovery-result]')) {
          Reflect.set(window, 'recoveryActivations', Reflect.get(window, 'recoveryActivations') + 1);
        }
      }, true);
    });
    await page.keyboard.down('Enter');
    try {
      await expect(result).toBeFocused();
      for (let i = 0; i < 3; i++) {
        await page.keyboard.down('Enter');
        expect(await page.evaluate(() => Reflect.get(window, 'recoveryActivations'))).toBe(0);
        await expect(page).toHaveURL(missing);
        await expect(result).toBeFocused();
        await expect(search).toHaveValue(query);
      }
    } finally {
      await page.keyboard.up('Enter');
    }
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(href);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  });
}

test('holding Enter on the recovery expansion only changes the number of shown results once', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 780 });
  const missing = '/learn/missing-recovery-expansion';
  await page.goto(missing);
  const search = page.getByRole('searchbox', { name: 'اسم الدرس أو رقمه' });
  const list = page.getByRole('list', { name: 'الدروس المطابقة', exact: true });
  const links = list.getByRole('link');
  const open = page.getByRole('button', { name: 'اعرض كل الدروس المطابقة' });
  const close = page.getByRole('button', { name: 'اعرض أول خمس نتائج فقط' });
  await search.fill('project');
  await expect(links).toHaveCount(5);
  await open.focus();
  await page.keyboard.down('Enter');
  try {
    await expect(close).toHaveAttribute('aria-expanded', 'true');
    await expect(close).toBeFocused();
    const fullCount = await links.count();
    expect(fullCount).toBeGreaterThan(5);
    for (let i = 0; i < 3; i++) {
      await page.keyboard.down('Enter');
      await expect(close).toHaveAttribute('aria-expanded', 'true');
      await expect(links).toHaveCount(fullCount);
      await expect(close).toBeFocused();
    }
  } finally {
    await page.keyboard.up('Enter');
  }
  await page.keyboard.press('Enter');
  await expect(open).toHaveAttribute('aria-expanded', 'false');
  await expect(open).toBeFocused();
  await expect(links).toHaveCount(5);
  await expect(search).toHaveValue('project');
  await expect(page).toHaveURL(missing);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});


test('lab recovery resolves only a verified topic lab and restores the exact typed request', async ({ page, context }) => {
  await page.setViewportSize({ width: 320, height: 780 });
  const missing = '/learn/typo-for-lab';
  expect((await page.goto(missing))?.status()).toBe(404);
  const search = page.getByRole('searchbox', { name: 'اسم الدرس أو رقمه' });
  const results = page.locator('a[data-recovery-result]');
  for (const query of ['مختبر ٥٢', 'Lab #52', 'مختبر رقم ۰۵۲']) {
    await search.fill(query);
    await expect(page.getByRole('status')).toContainText('لقينا مختبر التشغيل المحلي للموضوع الأساسي');
    await expect(results).toHaveCount(1);
    await expect(results).toHaveAttribute('href', '/learn/vercel-frontend-deployment#next-public-build-proof');
    await search.press('Enter');
    await expect(results).toBeFocused();
    expect((await results.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await expect(page).toHaveURL(missing);
    await results.press('Escape');
    await expect(search).toBeFocused();
    await expect(search).toHaveValue(query);
  }
  await search.press('Enter');
  await results.press('Enter');
  await expect(page).toHaveURL('/learn/vercel-frontend-deployment#next-public-build-proof');
  await expect(page.locator('#next-public-build-proof')).toBeFocused();
  await expect(page.locator('#next-public-build-proof')).toBeInViewport();
  expect(await page.evaluate(() => localStorage.getItem('ai-agents-reader-place-v1:vercel-frontend-deployment'))).toBeNull();
  await page.goBack();
  await expect(page).toHaveURL(missing);
  await expect(results).toBeFocused();
  await expect(search).toHaveValue('مختبر رقم ۰۵۲');
  await results.press('Escape');
  await search.fill('مختبر ٣١');
  await expect(results).toHaveCount(1);
  await expect(results).toHaveAttribute('href', '/learn/react-components-state#react-list-key-identity');
  await search.press('Enter');
  await expect(results).toBeFocused();
  await results.press('Enter');
  await expect(page).toHaveURL('/learn/react-components-state#react-list-key-identity');
  await expect(page.locator('#react-list-key-identity')).toBeFocused();
  await page.goBack();
  await expect(results).toBeFocused();
  await expect(search).toHaveValue('مختبر ٣١');
  await results.press('Escape');
  await search.fill('مختبر ٣٢');
  await expect(results).toHaveCount(1);
  await expect(results).toHaveAttribute('href', '/learn/tailwind-css-responsive#tailwind-focus-order-proof');
  await search.press('Enter');
  await expect(results).toBeFocused();
  await results.press('Enter');
  await expect(page).toHaveURL('/learn/tailwind-css-responsive#tailwind-focus-order-proof');
  await expect(page.locator('#tailwind-focus-order-proof')).toBeFocused();
  await page.goBack();
  await expect(results).toBeFocused();
  await expect(search).toHaveValue('مختبر ٣٢');
  await results.press('Escape');
  await search.fill('مختبر ٣٣');
  await expect(results).toHaveCount(1);
  await expect(results).toHaveAttribute('href', '/learn/nextjs-app-router#next-navigation-state-example');
  await search.press('Enter');
  await expect(results).toBeFocused();
  await results.press('Enter');
  await expect(page).toHaveURL('/learn/nextjs-app-router#next-navigation-state-example');
  await expect(page.locator('#next-navigation-state-example')).toBeFocused();
  await page.goBack();
  await expect(results).toBeFocused();
  await expect(search).toHaveValue('مختبر ٣٣');
  await results.press('Escape');
  await search.fill('مختبر ٣٤');
  await expect(results).toHaveCount(1);
  await expect(results).toHaveAttribute('href', '/learn/frontend-architecture-planning#frontend-task-readiness-example');
  await search.press('Enter');
  await expect(results).toBeFocused();
  await results.press('Enter');
  await expect(page).toHaveURL('/learn/frontend-architecture-planning#frontend-task-readiness-example');
  await expect(page.locator('#frontend-task-readiness-example')).toBeFocused();
  await page.goBack();
  await expect(results).toBeFocused();
  await expect(search).toHaveValue('مختبر ٣٤');
  await results.press('Escape');
  await search.fill('مختبر ٣٦');
  await expect(results).toHaveCount(1);
  await expect(results).toHaveAttribute('href', '/learn/spec-kit-workflow#spec-trace-local-lab');
  await search.press('Enter');
  await expect(results).toBeFocused();
  await results.press('Enter');
  await expect(page).toHaveURL('/learn/spec-kit-workflow#spec-trace-local-lab');
  await expect(page.locator('#spec-trace-local-lab')).toBeFocused();
  await page.goBack();
  await expect(results).toBeFocused();
  await expect(search).toHaveValue('مختبر ٣٦');
  await results.press('Escape');
  await search.fill('مختبر ٣٧');
  await expect(results).toHaveCount(1);
  await expect(results).toHaveAttribute('href', '/learn/frontend-incremental-implementation#frontend-catalog-local-lab');
  await search.press('Enter');
  await expect(results).toBeFocused();
  await results.press('Enter');
  await expect(page).toHaveURL('/learn/frontend-incremental-implementation#frontend-catalog-local-lab');
  await expect(page.locator('#frontend-catalog-local-lab')).toBeFocused();
  await page.goBack();
  await expect(results).toBeFocused();
  await expect(search).toHaveValue('مختبر ٣٧');
  await results.press('Escape');
  await search.fill('مختبر ٠٢');
  await expect(results).toHaveCount(1);
  await expect(results).toHaveAttribute('href', '/learn/discovery-grill-me#discovery-decision-local-lab');
  await search.press('Enter');
  await expect(results).toBeFocused();
  await results.press('Enter');
  await expect(page).toHaveURL('/learn/discovery-grill-me#discovery-decision-local-lab');
  await expect(page.locator('#discovery-decision-local-lab')).toBeFocused();
  await page.goBack();
  await expect(results).toBeFocused();
  await expect(search).toHaveValue('مختبر ٠٢');
  await results.press('Escape');
  await search.fill('مختبر ٠١');
  await expect(results).toHaveCount(1);
  await expect(results).toHaveAttribute('href', '/learn/project-idea-mvp#mvp-journey-local-lab');
  await search.press('Enter');
  await expect(results).toBeFocused();
  await results.press('Enter');
  await expect(page).toHaveURL('/learn/project-idea-mvp#mvp-journey-local-lab');
  await expect(page.locator('#mvp-journey-local-lab')).toBeFocused();
  await page.goBack();
  await expect(results).toBeFocused();
  await expect(search).toHaveValue('مختبر ٠١');
  await results.press('Escape');
  await search.fill('مختبر ٠٣');
  await expect(results).toHaveCount(1);
  await expect(results).toHaveAttribute('href', '/learn/prd-specification#prd-acceptance-local-lab');
  await search.press('Enter');
  await expect(results).toBeFocused();
  await results.press('Enter');
  await expect(page).toHaveURL('/learn/prd-specification#prd-acceptance-local-lab');
  await expect(page.locator('#prd-acceptance-local-lab')).toBeFocused();
  await page.goBack();
  await expect(results).toBeFocused();
  await expect(search).toHaveValue('مختبر ٠٣');
  await results.press('Escape');
  await search.fill('مختبر ٠٤');
  await expect(results).toHaveCount(1);
  await expect(results).toHaveAttribute('href', '/learn/srs#srs-active-limit-local-lab');
  await search.press('Enter');
  await expect(results).toBeFocused();
  await results.press('Enter');
  await expect(page).toHaveURL('/learn/srs#srs-active-limit-local-lab');
  await expect(page.locator('#srs-active-limit-local-lab')).toBeFocused();
  await page.goBack();
  await expect(results).toBeFocused();
  await expect(search).toHaveValue('مختبر ٠٤');
  await results.press('Escape');
  await search.fill('مختبر ٠٥');
  await expect(results).toHaveCount(1);
  await expect(results).toHaveAttribute('href', '/learn/git-project-docs#git-ignore-history-local-lab');
  await search.press('Enter');
  await expect(results).toBeFocused();
  await results.press('Enter');
  await expect(page).toHaveURL('/learn/git-project-docs#git-ignore-history-local-lab');
  await expect(page.locator('#git-ignore-history-local-lab')).toBeFocused();
  await page.goBack();
  await expect(results).toBeFocused();
  await expect(search).toHaveValue('مختبر ٠٥');
  await results.press('Escape');
  await search.fill('مختبر ٠٨');
  await expect(results).toHaveCount(1);
  await expect(results).toHaveAttribute('href', '/learn/user-flow-modeling#user-flow-coverage-local-lab');
  await search.press('Enter');
  await expect(results).toBeFocused();
  await results.press('Enter');
  await expect(page).toHaveURL('/learn/user-flow-modeling#user-flow-coverage-local-lab');
  await expect(page.locator('#user-flow-coverage-local-lab')).toBeFocused();
  await page.goBack();
  await expect(results).toBeFocused();
  await expect(search).toHaveValue('مختبر ٠٨');
  await results.press('Escape');
  await search.fill('مختبر ٠٩');
  await expect(results).toHaveCount(1);
  await expect(results).toHaveAttribute('href', '/learn/conceptual-domain-model#domain-multiplicity-local-lab');
  await search.press('Enter');
  await expect(results).toBeFocused();
  await results.press('Enter');
  await expect(page).toHaveURL('/learn/conceptual-domain-model#domain-multiplicity-local-lab');
  await expect(page.locator('#domain-multiplicity-local-lab')).toBeFocused();
  await page.goBack();
  await expect(results).toBeFocused();
  await expect(search).toHaveValue('مختبر ٠٩');
  await results.press('Escape');
  await search.fill('مختبر ١١');
  await expect(results).toHaveCount(1);
  await expect(results).toHaveAttribute('href', '/learn/use-case-diagram#use-case-relations-local-lab');
  await search.press('Enter');
  await expect(results).toBeFocused();
  await results.press('Enter');
  await expect(page).toHaveURL('/learn/use-case-diagram#use-case-relations-local-lab');
  await expect(page.locator('#use-case-relations-local-lab')).toBeFocused();
  await page.goBack();
  await expect(results).toBeFocused();
  await expect(search).toHaveValue('مختبر ١١');
  await results.press('Escape');
  await search.fill('مختبر ١٢');
  await expect(results).toHaveCount(1);
  await expect(results).toHaveAttribute('href', '/learn/activity-diagram#activity-join-local-lab');
  await search.press('Enter');
  await expect(results).toBeFocused();
  await results.press('Enter');
  await expect(page).toHaveURL('/learn/activity-diagram#activity-join-local-lab');
  await expect(page.locator('#activity-join-local-lab')).toBeFocused();
  await page.goBack();
  await expect(results).toBeFocused();
  await expect(search).toHaveValue('مختبر ١٢');
  await results.press('Escape');
  await search.fill('مختبر ١٣');
  await expect(results).toHaveCount(1);
  await expect(results).toHaveAttribute('href', '/learn/state-diagram#state-transition-local-lab');
  await search.press('Enter');
  await expect(results).toBeFocused();
  await results.press('Enter');
  await expect(page).toHaveURL('/learn/state-diagram#state-transition-local-lab');
  await expect(page.locator('#state-transition-local-lab')).toBeFocused();
  await page.goBack();
  await expect(results).toBeFocused();
  await expect(search).toHaveValue('مختبر ١٣');
  await results.press('Escape');
  await search.fill('مختبر ١٦');
  await expect(results).toHaveCount(1);
  await expect(results).toHaveAttribute('href', '/learn/sequence-diagram-modeling#sequence-message-local-lab');
  await search.press('Enter');
  await expect(results).toBeFocused();
  await results.press('Enter');
  await expect(page).toHaveURL('/learn/sequence-diagram-modeling#sequence-message-local-lab');
  await expect(page.locator('#sequence-message-local-lab')).toBeFocused();
  await page.goBack();
  await expect(results).toBeFocused();
  await expect(search).toHaveValue('مختبر ١٦');
  await results.press('Escape');
  await search.fill('مختبر ١٧');
  await expect(results).toHaveCount(1);
  await expect(results).toHaveAttribute('href', '/learn/class-diagram-design#class-operation-local-lab');
  await search.press('Enter');
  await expect(results).toBeFocused();
  await results.press('Enter');
  await expect(page).toHaveURL('/learn/class-diagram-design#class-operation-local-lab');
  await expect(page.locator('#class-operation-local-lab')).toBeFocused();
  await page.goBack();
  await expect(results).toBeFocused();
  await expect(search).toHaveValue('مختبر ١٧');
  await results.press('Escape');
  await search.fill('مختبر ١٨');
  await expect(results).toHaveCount(1);
  await expect(results).toHaveAttribute('href', '/learn/ui-ux-roles-navigation#role-navigation-local-lab');
  await search.press('Enter');
  await expect(results).toBeFocused();
  await results.press('Enter');
  await expect(page).toHaveURL('/learn/ui-ux-roles-navigation#role-navigation-local-lab');
  await expect(page.locator('#role-navigation-local-lab')).toBeFocused();
  await page.goBack();
  await expect(results).toBeFocused();
  await expect(search).toHaveValue('مختبر ١٨');
  await results.press('Escape');
  await search.fill('مختبر ١٩');
  await expect(results).toHaveCount(1);
  await expect(results).toHaveAttribute('href', '/learn/ux-blueprint#ux-recovery-local-lab');
  await search.press('Enter');
  await expect(results).toBeFocused();
  await results.press('Enter');
  await expect(page).toHaveURL('/learn/ux-blueprint#ux-recovery-local-lab');
  await expect(page.locator('#ux-recovery-local-lab')).toBeFocused();
  await page.goBack();
  await expect(results).toBeFocused();
  await expect(search).toHaveValue('مختبر ١٩');
  await results.press('Escape');
  await search.fill('مختبر ٢٠');
  await expect(results).toHaveCount(1);
  await expect(results).toHaveAttribute('href', '/learn/screen-inventory#screen-inventory-local-lab');
  await search.press('Enter');
  await expect(results).toBeFocused();
  await results.press('Enter');
  await expect(page).toHaveURL('/learn/screen-inventory#screen-inventory-local-lab');
  await expect(page.locator('#screen-inventory-local-lab')).toBeFocused();
  await page.goBack();
  await expect(results).toBeFocused();
  await expect(search).toHaveValue('مختبر ٢٠');
  await results.press('Escape');
  await search.fill('مختبر ٢١');
  await expect(results).toHaveCount(1);
  await expect(results).toHaveAttribute('href', '/learn/stitch-reference-screen#reference-refinement-local-lab');
  await search.press('Enter');
  await expect(results).toBeFocused();
  await results.press('Enter');
  await expect(page).toHaveURL('/learn/stitch-reference-screen#reference-refinement-local-lab');
  await expect(page.locator('#reference-refinement-local-lab')).toBeFocused();
  await page.goBack();
  await expect(results).toBeFocused();
  await expect(search).toHaveValue('مختبر ٢١');
  await results.press('Escape');
  await search.fill('مختبر ٢٢');
  await expect(results).toHaveCount(1);
  await expect(results).toHaveAttribute('href', '/learn/design-system-rules#design-token-local-lab');
  await search.press('Enter');
  await expect(results).toBeFocused();
  await results.press('Enter');
  await expect(page).toHaveURL('/learn/design-system-rules#design-token-local-lab');
  await expect(page.locator('#design-token-local-lab')).toBeFocused();
  await page.goBack();
  await expect(results).toBeFocused();
  await expect(search).toHaveValue('مختبر ٢٢');
  await results.press('Escape');
  await search.fill('مختبر ٢٣');
  await expect(results).toHaveCount(1);
  await expect(results).toHaveAttribute('href', '/learn/interactive-prototype#prototype-return-local-lab');
  await search.press('Enter');
  await expect(results).toBeFocused();
  await results.press('Enter');
  await expect(page).toHaveURL('/learn/interactive-prototype#prototype-return-local-lab');
  await expect(page.locator('#prototype-return-local-lab')).toBeFocused();
  await page.goBack();
  await expect(results).toBeFocused();
  await expect(search).toHaveValue('مختبر ٢٣');
  await results.press('Escape');
  await search.fill('مختبر ١٥');
  await expect(results).toHaveCount(1);
  await expect(results).toHaveAttribute('href', '/learn/dbml-dbdiagram-io#dbml-relationship-local-lab');
  await search.press('Enter');
  await expect(results).toBeFocused();
  await results.press('Enter');
  await expect(page).toHaveURL('/learn/dbml-dbdiagram-io#dbml-relationship-local-lab');
  await expect(page.locator('#dbml-relationship-local-lab')).toBeFocused();
  await page.goBack();
  await expect(results).toBeFocused();
  await expect(search).toHaveValue('مختبر ١٥');
  await results.press('Escape');
  await search.fill('مختبر ٢٥');
  await expect(results).toHaveCount(1);
  await expect(results).toHaveAttribute('href', '/learn/google-ai-studio#mock-data-review-local-lab');
  await search.press('Enter');
  await expect(results).toBeFocused();
  await results.press('Enter');
  await expect(page).toHaveURL('/learn/google-ai-studio#mock-data-review-local-lab');
  await expect(page.locator('#mock-data-review-local-lab')).toBeFocused();
  await page.goBack();
  await expect(results).toBeFocused();
  await expect(search).toHaveValue('مختبر ٢٥');
  await results.press('Escape');
  await search.fill('مختبر ٢٨');
  await expect(results).toHaveCount(1);
  await expect(results).toHaveAttribute('href', '/learn/stitch-mcp-integration#stitch-handoff-local-lab');
  await search.press('Enter');
  await expect(results).toBeFocused();
  await results.press('Enter');
  await expect(page).toHaveURL('/learn/stitch-mcp-integration#stitch-handoff-local-lab');
  await expect(page.locator('#stitch-handoff-local-lab')).toBeFocused();
  await page.goBack();
  await expect(results).toBeFocused();
  await expect(search).toHaveValue('مختبر ٢٨');
  await results.press('Escape');
  await search.fill('مختبر ٢٩');
  await expect(results).toHaveCount(1);
  await expect(results).toHaveAttribute('href', '/learn/design-md-spec#design-contrast-local-lab');
  await search.press('Enter');
  await expect(results).toBeFocused();
  await results.press('Enter');
  await expect(page).toHaveURL('/learn/design-md-spec#design-contrast-local-lab');
  await expect(page.locator('#design-contrast-local-lab')).toBeFocused();
  await page.goBack();
  await expect(results).toBeFocused();
  await expect(search).toHaveValue('مختبر ٢٩');
  await results.press('Escape');
  for (const [query, href] of [
    ['مختبر ٠٧', '/learn/mermaid-syntax#mermaid-meaning-review-example'],
    ['تمرين ۱۰', '/learn/plantuml#plantuml-role-review-example'],
  ] as const) {
    await search.fill(query);
    await expect(page.getByRole('status')).toContainText('لقينا تمرين مصدر المخطط');
    await expect(results).toHaveCount(1);
    await expect(results).toHaveAttribute('href', href);
    await expect(results).toContainText('تمرين مصدر مخطط للموضوع');
    await search.press('Enter');
    await expect(results).toBeFocused();
    await results.press('Enter');
    await expect(page).toHaveURL(href);
    await expect(page.locator('#' + href.split('#')[1])).toBeFocused();
    await page.goBack();
    await expect(results).toBeFocused();
    await expect(search).toHaveValue(query);
    await results.press('Escape');
  }
  await search.fill('مختبر ٩٩');
  await expect(page.getByRole('status')).toContainText('لا يوجد موضوع بهذا الرقم في المسار الأساسي');
  await expect(results).toHaveCount(1);
  await expect(results).toHaveAttribute('href', '/learn#learn-local-labs');
  await expect(page).toHaveURL(missing);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  const separate = await context.newPage();
  try {
    await separate.goto(missing);
    await expect(separate.getByRole('searchbox', { name: 'اسم الدرس أو رقمه' })).toHaveValue('');
  } finally { await separate.close(); }
});

test('recovery lab index works without scripts from a wrong address', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, viewport: { width: 320, height: 780 }, javaScriptEnabled: false });
  try {
    const page = await context.newPage();
    expect((await page.goto('/learn/typo-for-local-lab'))?.status()).toBe(404);
    const indexes = page.getByRole('list', { name: 'فهارس استعادة روابط الدورة' });
    const labIndex = indexes.getByRole('link', { name: 'فهرس المختبرات المحلية' });
    await expect(labIndex).toHaveAttribute('href', '/learn#learn-local-labs');
    expect((await labIndex.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await labIndex.press('Enter');
    await expect(page).toHaveURL('/learn#learn-local-labs');
    await expect(page.locator('#learn-local-labs')).toBeFocused();
    await expect(page.getByRole('region', { name: 'مختبرات برمجية للتشغيل المحلي (56)' })).toBeVisible();
    await page.goBack();
    await indexes.getByRole('link', { name: 'فهرس مصادر المخططات' }).press('Enter');
    await expect(page).toHaveURL('/learn#learn-diagram-sources');
    await expect(page.locator('#learn-diagram-sources')).toBeFocused();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally { await context.close(); }
});

test('404 finds copy-only code examples directly by full or partial name without downloading',async({page})=>{
  await page.setViewportSize({width:320,height:820});
  const missing='/learn/unpublished-code-reference';
  let downloads=0;
  page.on('download',()=>downloads++);
  expect((await page.goto(missing))?.status()).toBe(404);
  const search=page.getByRole('searchbox',{name:'اسم الدرس أو رقمه'});
  const matches=page.getByRole('list',{name:'أمثلة الكود المطابقة'});
  for(const [query,href] of [
    ['cache_filter_key_lab','/learn/redis-optional-infrastructure#cache-filter-key-proof'],
    ['csv_literal_cells_lab.p','/learn/python-backend-foundation#python-csv-literal-cells-proof'],
    ['read_revalidation_lab.mjs','/learn/frontend-backend-integration#api-read-revalidation-proof'],
    ['json_id_precision_lab','/learn/backend-architecture-api-contracts#api-json-id-precision-proof'],
    ['empty_loop_lab.m','/learn/full-stack-journey-testing#test-empty-loop-proof'],
  ]){
    await search.fill(query);
    await expect(matches.getByRole('link')).toHaveCount(1);
    const link=matches.getByRole('link');
    await expect(link).toHaveAttribute('href',href);
    await expect(link).not.toHaveAttribute('download');
    await expect(page.getByRole('status')).toContainText('مش ملفات تنزيل');
    await search.press('Enter');
    await expect(link).toBeFocused();
    await expect(page).toHaveURL(missing);
    await link.press('Enter');
    await expect(page).toHaveURL(href);
    await expect(page.locator('#'+href.split('#')[1])).toBeFocused();
    await page.goBack();
    await expect(search).toHaveValue(query);
    await expect(link).toBeFocused();
    await link.press('Escape');
    await expect(search).toBeFocused();
  }
  for(const query of ['folder/cache_filter_key_lab.py','/tmp/cache_filter_key_lab','cache_filter_key_lab.js','https://other.invalid/csv_literal_cells_lab.py']){
    await search.fill(query);
    await expect(matches).toHaveCount(0);
  }
  await search.fill('quantity_lab.py');
  await expect(matches).toHaveCount(0);
  await expect(page.locator('a[data-recovery-result][href="/learn/python-backend-foundation#python-type-hints-lab"]')).toBeVisible();
  expect(downloads).toBe(0);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
});

test('scriptless 404 links to the native example index and exact copy-only heading',async({browser,baseURL})=>{
  const context=await browser.newContext({baseURL,javaScriptEnabled:false,viewport:{width:320,height:820}});
  try{
    const page=await context.newPage();
    expect((await page.goto('/learn/missing-example-without-scripts'))?.status()).toBe(404);
    const link=page.getByRole('list',{name:'فهارس استعادة روابط الدورة'}).getByRole('link',{name:'فهرس أمثلة الشرح وأسماء الكود'});
    await expect(link).toHaveAttribute('href','/learn/examples');
    await link.press('Enter');
    await expect(page).toHaveURL('/learn/examples');
    await page.locator('a[data-authored-example="redis-optional-infrastructure#cache-filter-key-proof"]').press('Enter');
    await expect(page).toHaveURL('/learn/redis-optional-infrastructure#cache-filter-key-proof');
    await expect(page.locator('#cache-filter-key-proof')).toBeFocused();
  }finally{await context.close();}
});

test('404 defers the public code index and distinguishes a failed index load from missing examples',async({page})=>{
  await page.setViewportSize({width:320,height:820});
  const requests:string[]=[];
  await page.route('**/course-code-index.json',async route=>{
    requests.push(route.request().url());
    if(requests.length===1)await route.abort();
    else await route.continue();
  });
  await page.goto('/learn/missing-code-fixture');
  const search=page.getByRole('searchbox',{name:'اسم الدرس أو رقمه'});
  await expect(search).toBeVisible();
  expect(requests).toEqual([]);
  await search.fill('cache_filter_key_lab');
  const status=page.getByRole('status');
  await expect(status).toContainText('النتيجة غير مؤكّدة');
  await expect(page.getByRole('list',{name:'أمثلة الكود المطابقة'})).toHaveCount(0);
  await expect(page.getByRole('link',{name:'افتح فهرس أمثلة الشرح',exact:true})).toHaveAttribute('href','/learn/examples');
  await page.getByRole('button',{name:'أعد تحميل فهرس أسماء الكود'}).press('Enter');
  const result=page.getByRole('list',{name:'أمثلة الكود المطابقة'}).getByRole('link');
  await expect(result).toHaveAttribute('href','/learn/redis-optional-infrastructure#cache-filter-key-proof');
  expect(requests).toHaveLength(2);
  expect(requests.every(url=>new URL(url).pathname==='/course-code-index.json'&&new URL(url).search==='')).toBe(true);
  await expect(search).toHaveValue('cache_filter_key_lab');
});

test('404 code index reload and temporary directory fallback preserve keyboard position and the query',async({page})=>{
  await page.setViewportSize({width:320,height:820});
  let attempts=0;
  let releaseFirst=()=>{},releaseRetry=()=>{};
  const firstGate=new Promise<void>(resolve=>{releaseFirst=resolve;});
  const retryGate=new Promise<void>(resolve=>{releaseRetry=resolve;});
  await page.route('**/course-code-index.json',async route=>{
    attempts++;
    expect(new URL(route.request().url()).search).toBe('');
    if(attempts===1){await firstGate;await route.abort();}
    else{await retryGate;await route.continue();}
  });
  try{
    const path='/learn/missing-code-keyboard-fixture';
    await page.goto(path);
    const search=page.getByRole('searchbox',{name:'اسم الدرس أو رقمه'});
    const status=page.getByRole('status');
    const fallback=page.getByRole('link',{name:'افتح فهرس أمثلة الشرح',exact:true});
    const retry=page.getByRole('button',{name:'أعد تحميل فهرس أسماء الكود'});
    const query='cache_filter_key_lab';
    await search.fill(query);
    await expect(status).toContainText('جارٍ تحميل فهرس أسماء الكود العامة');
    await search.press('Enter');
    await expect(fallback).toBeFocused({timeout:1200});
    await expect(page).toHaveURL(path);
    releaseFirst();
    await expect(status).toContainText('النتيجة غير مؤكّدة');
    await retry.press('Enter');
    await expect(status).toContainText('جارٍ تحميل فهرس أسماء الكود العامة');
    await expect(retry).toHaveCount(0);
    await expect(search).toBeFocused({timeout:1200});
    await expect(search).toHaveValue(query);
    await fallback.focus();
    await expect(fallback).toBeFocused();
    releaseRetry();
    const actual=page.getByRole('list',{name:'أمثلة الكود المطابقة'}).getByRole('link');
    await expect(actual).toHaveAttribute('href','/learn/redis-optional-infrastructure#cache-filter-key-proof');
    await expect(fallback).toHaveCount(0);
    await expect(search).toBeFocused({timeout:1200});
    await search.press('Enter');
    await expect(actual).toBeFocused();
    await expect(page).toHaveURL(path);
    await actual.press('Enter');
    await expect(page).toHaveURL('/learn/redis-optional-infrastructure#cache-filter-key-proof');
    expect(attempts).toBe(2);
  }finally{releaseFirst();releaseRetry();}
});

test('an asynchronously loaded code index does not take focus from a permanent recovery link',async({page})=>{
  let release=()=>{};
  const gate=new Promise<void>(resolve=>{release=resolve;});
  await page.route('**/course-code-index.json',async route=>{await gate;await route.continue();});
  try{
    await page.goto('/learn/missing-code-index-focus-fixture');
    const search=page.getByRole('searchbox',{name:'اسم الدرس أو رقمه'});
    await search.fill('cache_filter_key_lab');
    await expect(page.getByRole('status')).toContainText('جارٍ تحميل فهرس أسماء الكود العامة');
    const permanent=page.getByRole('list',{name:'فهارس استعادة روابط الدورة'}).getByRole('link',{name:'كل الدروس حسب المرحلة'});
    await permanent.focus();
    release();
    await expect(page.getByRole('list',{name:'أمثلة الكود المطابقة'}).getByRole('link')).toBeVisible();
    await expect(permanent).toBeFocused();
    await expect(search).toHaveValue('cache_filter_key_lab');
  }finally{release();}
});
