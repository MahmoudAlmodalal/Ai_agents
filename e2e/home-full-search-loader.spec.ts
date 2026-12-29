import { test, expect } from '@playwright/test';

test.use({ serviceWorkers: 'block' });

// These tests read intercepted chunk bodies asynchronously. Settle the
// handlers before Playwright disposes the response/context on teardown.
// Gated routes are released by each test's finally block.
test.afterEach(async ({ page }) => {
  await page.unrouteAll({ behavior: 'wait' });
});

test('cold full-text search reports loading and failure without a false zero, then retries locally', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 820 });
  let requested = 0;
  let blocked = true;
  let release: () => void = () => {};
  const gate = new Promise<void>(resolve => { release = resolve; });
  await page.route('**/_next/static/chunks/**/*.js', async route => {
    const response = await route.fetch();
    if (response.ok() && (await response.text()).includes('Missing authored search body:')) {
      requested += 1;
      await gate;
      if (blocked) return route.abort();
    }
    await route.fulfill({ response });
  });
  try {
    await page.goto('/');
    const toggle = page.locator('.site-header-sub button[aria-label="البحث"]');
    await expect(toggle).toHaveAttribute('aria-keyshortcuts', 'Alt+/');
    expect(requested).toBe(0);
    const live = page.locator('#catalog-result-status');
    await expect(live).toHaveAttribute('aria-live', 'polite');
    await expect(live).toHaveAttribute('aria-atomic', 'true');
    const liveNode = await live.elementHandle();
    await toggle.press('Enter');
    const search = page.getByRole('searchbox', { name: 'ابحث في المواضيع' });
    await search.fill('#31');
    await expect(page.locator('#topics article.topic-card h3 a')).toHaveAttribute('href', '/learn/react-components-state');
    expect(requested).toBe(0);
    await search.fill('TOKEN_UNDECIDED');
    await expect.poll(() => requested).toBeGreaterThan(0);
    await expect(page.getByText('جارٍ تجهيز نصوص البحث الكامل…', { exact: true })).toBeVisible();
    await expect(page.locator('#active-filter-bar')).toContainText('عدد النتائج غير مؤكّد');
    await expect(live).toHaveText('جارٍ تجهيز البحث الكامل؛ عدد النتائج غير مؤكّد');
    await expect(page.getByRole('heading', { name: 'جارٍ تجهيز نصوص البحث الكامل…', exact: true })).toBeVisible();
    await expect(live).not.toContainText('TOKEN_UNDECIDED');
    await expect(page.getByText('لم نعثر على نتائج مطابقة', { exact: true })).toHaveCount(0);
    // A slow full-text lookup cannot overwrite a deliberate numeric lookup.
    await search.fill('مختبر ٥٢');
    await expect(page.locator('#topics article.topic-card h3 a')).toHaveAttribute('href', '/learn/vercel-frontend-deployment');
    release();
    await expect(page.getByText('تعذّر تحميل نصوص البحث الكامل', { exact: true })).toHaveCount(0);
    await search.fill('TOKEN_UNDECIDED');
    await expect(page.getByText('تعذّر تحميل نصوص البحث الكامل', { exact: true })).toBeVisible();
    await expect(live).toHaveText('تعذّر تحميل البحث الكامل؛ عدد النتائج غير مؤكّد');
    await expect(page.getByRole('heading', { name: 'تعذّر تحميل نصوص البحث الكامل', exact: true })).toBeVisible();
    await expect(search).toHaveValue('TOKEN_UNDECIDED');
    await expect(search).toBeFocused();
    await expect(page.getByText('لم نعثر على نتائج مطابقة', { exact: true })).toHaveCount(0);
    blocked = false;
    await page.getByRole('button', { name: 'جرّب تحميل البحث مرة ثانية' }).press('Enter');
    await expect(page.locator('#topics article.topic-card h3 a')).toHaveAttribute('href', '/learn/agent-skills');
    await expect(live).toHaveText('نتائج التصفية: 1 من 58 موضوعًا');
    expect(await liveNode!.evaluate(el => el === document.getElementById('catalog-result-status'))).toBe(true);
    await expect(page.locator('#active-filter-bar')).toBeFocused();
    await expect(search).toHaveValue('TOKEN_UNDECIDED');
    await expect(page.getByText('تعذّر تحميل نصوص البحث الكامل', { exact: true })).toHaveCount(0);
    const afterRetry = requested;
    await search.fill('');
    await search.fill('QA-07');
    await expect(page.locator('#topics article.topic-card h3 a')).toHaveAttribute('href', '/learn/integrated-project-qa');
    expect(requested).toBe(afterRetry);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    release();
  }
});

test('exact metadata shortcuts and canonical pasted paths remain usable when the full index will not load', async ({ page, context }) => {
  await page.setViewportSize({ width: 320, height: 820 });
  let blocked = true;
  let requests = 0;
  const externalRequests: string[] = [];
  page.on('request', request => {
    if (request.url().includes('example.invalid')) externalRequests.push(request.url());
  });
  await page.route('**/_next/static/chunks/**/*.js', async route => {
    const response = await route.fetch();
    if (response.ok() && (await response.text()).includes('Missing authored search body:')) {
      requests += 1;
      if (blocked) return route.abort();
    }
    await route.fulfill({ response });
  });
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/');
  const toggle = page.locator('.site-header-sub button[aria-label="البحث"]');
  await expect(toggle).toHaveAttribute('aria-keyshortcuts', 'Alt+/');
  await toggle.press('Enter');
  const search = page.getByRole('searchbox', { name: 'ابحث في المواضيع' });
  const privateLink = 'https://example.invalid/learn/%72eact-components-state/?token=private#draft';
  await search.fill(privateLink);
  await expect(page.locator('#topics article.topic-card h3 a')).toHaveAttribute('href', '/learn/react-components-state');
  expect(requests).toBe(0);
  await page.getByRole('button', { name: 'نسخ رابط نتائج البحث' }).press('Enter');
  await expect(page.getByText('تم نسخ رابط النتائج.', { exact: true })).toBeVisible();
  const shared = await page.evaluate(() => navigator.clipboard.readText());
  expect(new URLSearchParams(new URL(shared).hash.slice(1)).get('topic-search')).toBe('/learn/react-components-state');
  expect(shared).not.toMatch(/example\.invalid|token|private|draft/);
  expect(externalRequests).toEqual([]);
  await expect(search).toHaveValue(privateLink);
  await search.fill('/learn/nonexistent-course-topic');
  await expect(page.getByText('لم نعثر على نتائج مطابقة', { exact: true })).toBeVisible();
  expect(requests).toBe(0);
  // A unique metadata item can be opened while search remains unverified.
  await search.fill('react-components-state');
  const shortcut = page.locator('#catalog-exact-metadata-shortcut');
  await expect(shortcut).toHaveAttribute('href', '/learn/react-components-state');
  await expect(shortcut).toHaveAccessibleDescription(/مش نتيجة بحث كامل/);
  await expect(page.locator('#active-filter-bar')).toContainText('عدد النتائج غير مؤكّد');
  expect((await shortcut.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await shortcut.press('Enter');
  await expect(page).toHaveURL('/learn/react-components-state');
  await page.goBack();
  await expect(shortcut).toBeFocused();
  // Reopen the search if mobile state was restored closed.
  if (!(await search.isVisible())) await toggle.press('Enter');
  await expect(search).toHaveValue('react-components-state');
  await search.fill('TOKEN_UNDECIDED');
  await expect(shortcut).toHaveCount(0);
  await expect(page.getByText('تعذّر تحميل نصوص البحث الكامل', { exact: true })).toBeVisible();
  await search.fill('docs/SRS.md');
  await expect(shortcut).toHaveAttribute('href', '/learn/srs#reader-outputs');
  await expect(shortcut).not.toHaveAttribute('download');
  await expect(shortcut).toHaveAccessibleDescription(/ولا ينزّل ملفًا/);
  await shortcut.press('Enter');
  await expect(page).toHaveURL('/learn/srs#reader-outputs');
  await expect(page.locator('#reader-outputs')).toBeFocused();
  blocked = false;
  await page.goBack();
  const exactOutput = page.locator('[data-catalog-result="srs:outputs"]');
  await expect(exactOutput).toHaveAttribute('href', '/learn/srs#reader-outputs');
  await expect(exactOutput).toBeFocused();
  await expect(page.getByText('تعذّر تحميل نصوص البحث الكامل', { exact: true })).toHaveCount(0);
  expect(externalRequests).toEqual([]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('a metadata shortcut outside favorites keeps the current filters and the saved records', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 820 });
  await page.addInitScript(() => {
    if (localStorage.getItem('engineering_guide_bookmarks') === null) {
      localStorage.setItem('engineering_guide_bookmarks', JSON.stringify(['project-idea-mvp']));
    }
  });
  await page.route('**/_next/static/chunks/**/*.js', async route => {
    const response = await route.fetch();
    if (response.ok() && (await response.text()).includes('Missing authored search body:')) return route.abort();
    await route.fulfill({ response });
  });
  await page.goto('/');
  const favorites = page.getByRole('button', { name: 'عرض المفضلة', exact: true });
  await expect(favorites).toHaveAccessibleDescription('عدد المفضلة: 1');
  await favorites.press('Enter');
  const diagrams = page.getByRole('group', { name: 'تصفية حسب نوع المحتوى' }).getByRole('button', { name: 'مخططات', exact: true });
  await diagrams.press('Enter');
  const toggle = page.locator('.site-header-sub button[aria-label="البحث"]');
  await toggle.press('Enter');
  const search = page.getByRole('searchbox', { name: 'ابحث في المواضيع' });
  await search.fill('react-components-state');
  const shortcut = page.locator('#catalog-exact-metadata-shortcut');
  await expect(shortcut).toHaveAttribute('href', '/learn/react-components-state');
  await expect(shortcut).toHaveAccessibleDescription(/خارج الفلاتر أو المفضلة/);
  await expect(page.locator('#active-filter-bar')).toContainText('عدد النتائج غير مؤكّد');
  await expect(page.getByRole('button', { name: 'نسخ رابط نتائج البحث' })).toHaveCount(0);
  await shortcut.press('Enter');
  await expect(page).toHaveURL('/learn/react-components-state');
  await page.goBack();
  await expect(shortcut).toBeFocused();
  await expect(diagrams).toHaveAttribute('aria-pressed', 'true');
  await expect(favorites).toHaveAttribute('aria-pressed', 'true');
  expect(await page.evaluate(() => localStorage.getItem('engineering_guide_bookmarks'))).toBe('["project-idea-mvp"]');
  if (!(await search.isVisible())) await toggle.press('Enter');
  await expect(search).toHaveValue('react-components-state');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

for (const scenario of [
  { query: 'user-flow-modeling', target: '#topics', moveFocus: false, fail: false },
  { query: 'no-matching-topic-xyz', target: '#catalog-empty-results-title', moveFocus: false, fail: false },
  { query: 'user-flow-modeling', target: '#topics', moveFocus: true, fail: false },
  { query: 'user-flow-modeling', target: '#catalog-full-search-title', moveFocus: false, fail: true },
]) {
  test(`exiting favorites during deferred search preserves focus (${scenario.query}, move=${scenario.moveFocus}, fail=${scenario.fail})`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    await page.addInitScript(() => localStorage.setItem('engineering_guide_bookmarks', '["project-idea-mvp"]'));
    let release = () => {};
    const gate = new Promise<void>(resolve => { release = resolve; });
    let requested = false;
    await page.route('**/_next/static/chunks/**/*.js', async route => {
      const response = await route.fetch();
      if (response.ok() && (await response.text()).includes('Missing authored search body:')) {
        requested = true;
        await gate;
        if (scenario.fail) return route.abort();
      }
      await route.fulfill({ response });
    });
    try {
      await page.goto('/');
      const favorites = page.getByRole('button', { name: 'عرض المفضلة', exact: true });
      await expect(favorites).toHaveAccessibleDescription('عدد المفضلة: 1');
      await favorites.press('Enter');
      const diagrams = page.getByRole('group', { name: 'تصفية حسب نوع المحتوى' }).getByRole('button', { name: 'مخططات', exact: true });
      await diagrams.press('Enter');
      await page.getByRole('button', { name: 'البحث', exact: true }).press('Enter');
      const search = page.getByRole('searchbox', { name: 'ابحث في المواضيع' });
      await search.fill(scenario.query);
      await expect.poll(() => requested).toBe(true);
      await expect(page.getByText('جارٍ تجهيز نصوص البحث الكامل…', { exact: true })).toBeVisible();
      await page.getByRole('button', { name: 'اطلع من عرض المفضلة', exact: true }).press('Enter');
      const status = page.locator('#active-filter-bar');
      await expect(status).toBeFocused();
      await expect(status).toContainText('عدد النتائج غير مؤكّد');
      if (scenario.moveFocus) await search.focus();
      release();
      if (scenario.fail) await expect(page.getByText('تعذّر تحميل نصوص البحث الكامل', { exact: true })).toBeVisible();
      await expect(page.locator(scenario.target)).toBeVisible();
      await expect(scenario.moveFocus ? search : scenario.fail ? status : page.locator(scenario.target)).toBeFocused();
      await expect(search).toHaveValue(scenario.query);
      await expect(diagrams).toHaveAttribute('aria-pressed', 'true');
      await expect(favorites).toHaveAttribute('aria-pressed', 'false');
      expect(await page.evaluate(() => localStorage.getItem('engineering_guide_bookmarks'))).toBe('["project-idea-mvp"]');
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      release();
    }
  });
}

test('multiple authored output choices survive an unavailable full-text index without pretending complete results', async({page})=>{
  await page.setViewportSize({width:320,height:820});
  let blocked=true;
  let requests=0;
  await page.addInitScript(()=>{
    if(localStorage.getItem('engineering_guide_bookmarks')===null)
      localStorage.setItem('engineering_guide_bookmarks',JSON.stringify(['project-idea-mvp']));
  });
  await page.route('**/_next/static/chunks/**/*.js',async route=>{
    const response=await route.fetch();
    if(response.ok() && (await response.text()).includes('Missing authored search body:')){
      requests++;
      if(blocked)return route.abort();
    }
    await route.fulfill({response});
  });
  await page.goto('/');
  const toggle=page.locator('.site-header-sub button[aria-label="البحث"]');
  await expect(toggle).toBeEnabled();
  await toggle.press('Enter');
  const search=page.getByRole('searchbox',{name:'ابحث في المواضيع'});
  const list=page.getByRole('list',{name:'مخرجات مطابقة من الفهرس العام'});
  const links=list.getByRole('link');
  await search.fill('«docs/TEST_RESULTS.MD»،');
  await expect(page.getByText('تعذّر تحميل نصوص البحث الكامل',{exact:true})).toBeVisible();
  expect(requests).toBeGreaterThan(0);
  await expect(links).toHaveCount(2);
  await expect(links.first()).toHaveAttribute('href','/learn/full-stack-journey-testing#reader-outputs');
  await expect(links.last()).toHaveAttribute('href','/learn/project-handoff-package#reader-outputs');
  await expect(links.last()).toHaveAccessibleDescription(/مش نتائج بحث كامل/);
  expect((await links.last().boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await expect(page.locator('#active-filter-bar')).toContainText('عدد النتائج غير مؤكّد');
  await expect(page.getByText('لم نعثر على نتائج مطابقة',{exact:true})).toHaveCount(0);
  await links.last().press('Enter');
  await expect(page).toHaveURL('/learn/project-handoff-package#reader-outputs');
  await expect(page.locator('#reader-outputs')).toBeFocused();
  await page.goBack();
  await expect(links.last()).toBeFocused();
  if(!await search.isVisible()) await toggle.press('Enter');
  await expect(search).toHaveValue('«docs/TEST_RESULTS.MD»،');
  await search.fill('README.md');
  await expect(links).toHaveCount(4);
  await search.fill('docs/diagrams/README.md');
  await expect(links).toHaveCount(0);
  await expect(page.locator('#catalog-exact-metadata-shortcut')).toHaveAttribute('href','/learn/mermaid-syntax#reader-outputs');
  await search.fill('other/README.md');
  await expect(page.locator('#catalog-exact-metadata-shortcut')).toHaveCount(0);
  await expect(links).toHaveCount(0);
  await expect(page.locator('#active-filter-bar')).toContainText('عدد النتائج غير مؤكّد');

  const favorites=page.getByRole('button',{name:'عرض المفضلة',exact:true});
  await favorites.press('Enter');
  // Filters and favorites remain in place; metadata choices explicitly say
  // they are from the public catalog, not complete or in the current scope.
  const diagrams=page.getByRole('group',{name:'تصفية حسب نوع المحتوى'}).getByRole('button',{name:'مخططات',exact:true});
  await diagrams.press('Enter');
  if(!await search.isVisible()) await toggle.press('Enter');
  await search.fill('docs/TEST_RESULTS.md');
  await expect(links).toHaveCount(2);
  await expect(links.last()).toHaveAccessibleDescription(/خارج الفلاتر أو المفضلة/);
  await links.last().press('Enter');
  await expect(page).toHaveURL('/learn/project-handoff-package#reader-outputs');
  await page.goBack();
  await expect(links.last()).toBeFocused();
  await expect(diagrams).toHaveAttribute('aria-pressed','true');
  await expect(favorites).toHaveAttribute('aria-pressed','true');
  expect(await page.evaluate(()=>localStorage.getItem('engineering_guide_bookmarks'))).toBe('["project-idea-mvp"]');
  if(!await search.isVisible()) await toggle.press('Enter');
  await expect(search).toHaveValue('docs/TEST_RESULTS.md');
  // Return from the second choice once the body index is available, this time
  // without filters so the corresponding card exists.
  await favorites.press('Enter');
  const allContent=page.getByRole('group',{name:'تصفية حسب نوع المحتوى'}).getByRole('button',{name:'الكل',exact:true});
  await allContent.press('Enter');
  await expect(allContent).toHaveAttribute('aria-pressed','true');
  if(!await search.isVisible()) await toggle.press('Enter');
  await search.fill('docs/TEST_RESULTS.md');
  await expect(links).toHaveCount(2);
  await links.last().press('Enter');
  await expect(page).toHaveURL('/learn/project-handoff-package#reader-outputs');
  blocked=false;
  await page.goBack();
  await expect(page.locator('[data-catalog-result="project-handoff-package:outputs"]')).toBeFocused();
  await expect(page.getByText('تعذّر تحميل نصوص البحث الكامل',{exact:true})).toHaveCount(0);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
});
