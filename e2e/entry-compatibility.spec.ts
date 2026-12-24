import { test, expect } from '@playwright/test';

test('historical User Flow save keeps its content meaning, not its mislabeled PRD title', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => localStorage.setItem('engineering_guide_bookmarks', JSON.stringify(['topic-03', 'topic-05', 'unknown-historical-topic'])));
  await page.reload();
  const flow = page.locator('article.topic-card').filter({ has: page.locator('a[href="/learn/user-flow-modeling"]') });
  await expect(flow.getByRole('button', { name: 'إزالة من المفضلة', exact: true })).toBeVisible();
  await expect(page.getByRole('region', { name: 'محفوظات تحتاج اختيارًا' })).toContainText('topic-05');
  await expect(page.getByRole('region', { name: 'محفوظات تحتاج اختيارًا' })).toContainText('unknown-historical-topic');
  await page.locator('article.topic-card').first().getByRole('button', { name: 'حفظ في المفضلة', exact: true }).click();
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('engineering_guide_bookmarks') || '[]')))
    .toEqual(['user-flow-modeling', 'topic-05', 'unknown-historical-topic', 'project-idea-mvp']);
  const expandBtn = page.getByRole('button', { name: /عرض باقي المواضيع/ });
  await expandBtn.click();
  await expect(page.locator('article.topic-card')).toHaveCount(58);
  await expect(page.getByText('المحاضرة الرابعة — بانتظار اعتماد المحتوى', { exact: true })).toHaveCount(0);
});

test('ambiguous recent history survives subsequent reading and the five-item display limit', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => localStorage.setItem('engineering_guide_recently_viewed', JSON.stringify([
    'topic-06', 'unknown-historical-recent', 'project-idea-mvp', 'discovery-grill-me', 'prd-specification', 'srs', 'git-project-docs',
  ])));
  await page.goto('/learn/user-flow-modeling');
  await expect(page.getByRole('button', { name: 'حفظ في المفضلة', exact: true })).toBeVisible();
  await expect.poll(() => page.evaluate(() => JSON.parse(localStorage.getItem('engineering_guide_recently_viewed') || '[]')))
    .toEqual(['user-flow-modeling', 'project-idea-mvp', 'discovery-grill-me', 'prd-specification', 'srs', 'topic-06', 'unknown-historical-recent']);
  await page.goto('/');
  await expect(page.getByRole('region', { name: 'محفوظات تحتاج اختيارًا' })).toContainText('طبقات النظام');
});

for (const width of [390, 768, 1024, 1366, 1440]) {
  test(`entry question explains both answers and opens the first topic with a keyboard at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');
    const setup = page.getByRole('button', { name: 'أثبت وكيل البرمجة وSkills وMCP أولًا', exact: true });
    await expect(setup).toBeEnabled({ timeout: 15000 });
    await setup.focus();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('status').filter({ hasText: 'تأتي أدوات التنفيذ عند بدء كود الفرونت' })).toBeVisible();
    await expect(setup).toHaveAttribute('aria-pressed', 'true');
    await page.getByRole('button', { name: 'أفهم المشكلة والمستخدم وأحدد نطاق النسخة الأولى', exact: true }).click();
    await expect(page.getByRole('status').filter({ hasText: 'صحيح. ابدأ بسياق مشروعك' })).toBeVisible();
    await expect(page.getByText('المدة الرسمية للبرنامج: 40 ساعة.', { exact: false })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    const first = page.getByRole('link', { name: 'ابدأ بالموضوع الأول', exact: true });
    await first.focus();
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/\/learn\/project-idea-mvp\/?$/);
  });
}

test('Start and About describe the same Full-Stack program and postpone execution setup', async ({ page }) => {
  await page.goto('/start');
  await expect(page.getByRole('main')).toContainText('40 ساعة');
  await expect(page.getByRole('main')).toContainText('Full-Stack');
  await expect(page.getByRole('main')).toContainText('لا يلزم تثبيت وكيل أو Skills أو MCP للبدء');
  await expect(page.getByRole('region', { name: 'مسار مشروعك' }).getByRole('listitem')).toHaveCount(58);
  await page.getByRole('link', { name: 'ابدأ بالموضوع الأول', exact: true }).click();
  await expect(page).toHaveURL(/\/learn\/project-idea-mvp\/?$/);
  await page.goto('/about');
  await expect(page.getByRole('main')).toContainText('40 ساعة');
  await expect(page.getByRole('main')).toContainText('Full-Stack');
  await expect(page.getByRole('main')).toContainText('BorrowHub مثال اختياري');
});

test('old lecture and reference URLs reach available topics and references', async ({ page }) => {
  await page.goto('/lectures/04-pending');
  await expect(page).toHaveURL(/\/learn\/git-project-docs\/?$/);
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Git');
  await page.goto('/learn/borrowhub-reference');
  await expect(page).toHaveURL(/\/faq\/?$/);
  await page.goto('/learn/prompt-library');
  await expect(page).toHaveURL(/\/prompts\/?$/);
  await page.goto('/roadmap');
  await expect(page).toHaveURL(/\/start#project-path$/);
  await page.goto('/roadmap/20');
  await expect(page).toHaveURL(/\/learn\/project-demo-day\/?$/);
  await page.goto('/roadmap/2');
  await expect(page).toHaveURL(/\/start#project-path$/);
  await expect(page.getByRole('region', { name: 'مسار مشروعك' }).getByRole('listitem')).toHaveCount(58);
});

test('prototype-like unknown persisted strings in bookmarks and history do not crash homepage and survive new save/view', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => {
    localStorage.setItem('engineering_guide_bookmarks', JSON.stringify(['__proto__', 'constructor']));
    localStorage.setItem('engineering_guide_recently_viewed', JSON.stringify(['toString', 'topic-06']));
  });
  await page.reload();

  // Homepage remains usable
  await expect(page.locator('article.topic-card').first()).toBeVisible();
  const expandBtn = page.getByRole('button', { name: /عرض باقي المواضيع/ });
  await expandBtn.click();
  await expect(page.locator('article.topic-card')).toHaveCount(58);

  // Explicit unresolved state for prototype-like unknown IDs
  const unresolvedSection = page.getByRole('region', { name: 'محفوظات تحتاج اختيارًا' });
  await expect(unresolvedSection).toBeVisible();
  await expect(unresolvedSection).toContainText('__proto__');
  await expect(unresolvedSection).toContainText('constructor');
  await expect(unresolvedSection).toContainText('toString');
  await expect(unresolvedSection).toContainText('عنصر قديم غير معروف');
  await expect(unresolvedSection).toContainText('تعذرت المطابقة؛ ما زال المعرّف محفوظًا على هذا الجهاز.');

  // Original identifiers survive a new bookmark save
  const firstCard = page.locator('article.topic-card').first();
  await firstCard.getByRole('button', { name: 'حفظ في المفضلة', exact: true }).click();
  const savedBookmarks = await page.evaluate(() => JSON.parse(localStorage.getItem('engineering_guide_bookmarks') || '[]'));
  expect(savedBookmarks).toContain('__proto__');
  expect(savedBookmarks).toContain('constructor');
  expect(savedBookmarks).toContain('project-idea-mvp');

  // Original identifiers survive a new topic view
  await page.goto('/learn/user-flow-modeling');
  await expect(page.getByRole('button', { name: 'حفظ في المفضلة', exact: true })).toBeVisible();
  await expect.poll(() => page.evaluate(() => JSON.parse(localStorage.getItem('engineering_guide_recently_viewed') || '[]')))
    .toEqual(expect.arrayContaining(['user-flow-modeling', 'topic-06', 'toString']));

  // Navigating back preserves unresolved state and usable homepage
  await page.goto('/');
  await expect(page.locator('article.topic-card').first()).toBeVisible();
  await expect(page.getByRole('region', { name: 'محفوظات تحتاج اختيارًا' })).toContainText('toString');
});

test('topic search accepts copied slugs and punctuation variants without losing the canonical links', async ({ page }) => {
  await page.setViewportSize({ width: 1024, height: 850 });
  await page.goto('/');
  const search = page.getByRole('searchbox', { name: 'ابحث في المواضيع' });
  const userFlow = page.locator('article.topic-card').filter({ has: page.locator('h3 a[href="/learn/user-flow-modeling"]') });
  const erd = page.locator('article.topic-card').filter({ has: page.locator('h3 a[href="/learn/relational-erd-design"]') });

  await search.fill('E.R.D.');
  await expect(erd).toBeVisible();
  await search.fill('user-flow-modeling');
  await expect(userFlow).toBeVisible();
  await search.fill('user-flow');
  await expect(userFlow).toBeVisible();
  const link = userFlow.locator('h3').getByRole('link');
  await link.focus();
  await link.press('Enter');
  await expect(page).toHaveURL(/\/learn\/user-flow-modeling$/);
});

test('Alt+/ focuses desktop search, typing stays put, and Enter jumps to matching results', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto('/');
  const input = page.getByRole('searchbox', { name: 'ابحث في المواضيع' });
  await expect(input).toHaveAttribute('aria-keyshortcuts', 'Alt+/');
  await expect(page.locator('.site-header-sub kbd')).toHaveText('Alt+/');
  await page.keyboard.press('Alt+/');
  await expect(input).toBeFocused();
  await input.fill('user-flow');
  await expect(input).toBeFocused();
  await expect(input).toBeInViewport();
  await input.press('Enter');
  const results = page.getByRole('group', { name: 'نتائج تصفية المواضيع' });
  await expect(results).toBeFocused();
  await expect(results).toContainText('user-flow');
});

test('mobile Escape closes search, returns focus, and retains the search text', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  const toggle = page.getByRole('button', { name: 'البحث', exact: true });
  const search = page.getByRole('searchbox', { name: 'ابحث في المواضيع' });
  await toggle.click();
  await expect(search).toBeFocused();
  await search.pressSequentially('PK/FK');
  await expect(search).toHaveValue('PK/FK');
  await search.press('Escape');
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  await expect(toggle).toBeFocused();
  await toggle.press('Enter');
  await expect(search).toHaveValue('PK/FK');
  await page.getByRole('button', { name: 'اعرض النتائج' }).click();
  await expect(page.getByRole('group', { name: 'نتائج تصفية المواضيع' })).toBeFocused();
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
});


test('the server-rendered catalog does not advertise an unavailable search shortcut', async ({ browser }) => {
  const staticContext = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 1280, height: 900 } });
  try {
    const page = await staticContext.newPage();
    await page.goto('/');
    const search = page.getByRole('searchbox', { name: 'ابحث في المواضيع' });
    await expect(search).toBeVisible();
    await expect(search).not.toHaveAttribute('aria-keyshortcuts');
    await expect(page.locator('.site-header-sub kbd')).toHaveCount(0);
    await expect(page.getByRole('link', { name: /اختيار فكرة المشروع/ }).first()).toBeVisible();
  } finally {
    await staticContext.close();
  }
});

test('without JavaScript the catalog gives keyboard paths to both course indexes', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    for (const [name, href, target] of [
      ['تصفّح الدروس حسب المرحلة', '/learn#learn-stage-index', '#learn-stage-index'],
      ['تصفّح محاضرات الإنتاج السبع', '/learn/production#lectures', '#lectures'],
    ]) {
      await page.goto('/');
      await expect(page.getByText(/البحث والتصفية في هذه الصفحة ما بيشتغلوا/)).toBeVisible();
      const link = page.getByRole('link', { name, exact: true });
      expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await link.press('Enter');
      await expect(page).toHaveURL(href);
      await expect(page.locator(target)).toBeFocused();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    }
  } finally {
    await context.close();
  }
});

test('the introductory answer marks the chosen option and offers a concrete next action', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 844 });
  await page.goto('/start');
  const question = page.getByRole('region', { name: 'سؤال الانطلاق: ما أول خطوة لبناء مشروعك؟' });
  await expect(question.getByRole('link')).toHaveCount(0);
  const setup = question.getByRole('button', { name: 'أثبت وكيل البرمجة وSkills وMCP أولًا', exact: true });
  await expect(setup).toBeEnabled();
  await setup.press('Enter');
  await expect(setup).toBeFocused();
  await expect(setup.getByText('✓ اختيارك')).toBeVisible();
  await expect(question.getByRole('link')).toHaveAttribute('href', '/start#project-path');

  const code = question.getByRole('button', { name: 'أطلب من AI بناء التطبيق كاملًا', exact: true });
  await code.press('Enter');
  await expect(setup).toHaveAttribute('aria-pressed', 'false');
  await expect(code).toHaveAttribute('aria-pressed', 'true');
  await expect(question.getByRole('link')).toHaveAttribute('href', '/learn/project-idea-mvp#borrowhub-example-title');

  await question.getByRole('button', { name: 'أفهم المشكلة والمستخدم وأحدد نطاق النسخة الأولى', exact: true }).press('Enter');
  const next = question.getByRole('link', { name: 'اكتب أول مسودة لسياق مشروعك' });
  await expect(next).toHaveAttribute('href', '/templates#starter-project-context');
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
  await next.press('Enter');
  await expect(page).toHaveURL('/templates#starter-project-context');
  const draft = page.locator('#starter-project-context');
  await expect(draft).toBeFocused();
  await expect(draft.locator('..')).toHaveAttribute('open', '');
});

test('mobile home search opens a production lecture only when asked for a lecture', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/');
  const toggle = page.getByRole('button', { name: 'البحث', exact: true });
  await expect(toggle).toBeEnabled();
  await toggle.press('Enter');
  const input = page.getByRole('searchbox', { name: 'ابحث في المواضيع' });
  await input.fill('درس ٢٠');
  const topic = page.locator('article.topic-card h3 a[href="/learn/screen-inventory"]');
  await expect(topic).toBeVisible();
  await expect(page.locator('#production-lecture-search-result')).toHaveCount(0);
  await input.fill('محاضرة ۲۰');
  const badge = page.locator('.filter-toolbar .type-row');
  await expect(badge.getByText('محاضرة واحدة', { exact: true })).toBeVisible();
  await expect(badge.getByText('نتيجة البحث: محاضرة واحدة من مسار الإنتاج', { exact: true })).toBeAttached();
  await expect(badge).not.toContainText('0/58');
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  const results = page.getByRole('region', { name: 'محاضرة من مسار الإنتاج' });
  const lecture = results.getByRole('link', { name: /محاضرة 20.*يوم العرض/ });
  await expect(topic).toHaveCount(0);
  await expect(lecture).toHaveAttribute('href', '/learn/production/20');
  await input.press('Enter');
  await expect(lecture).toBeFocused();
  await expect(lecture).toBeInViewport();
  await expect(page).toHaveURL('/');
  await lecture.press('Enter');
  await expect(page).toHaveURL(/\/learn\/production\/20$/);
  await page.goBack();
  await expect(page).toHaveURL('/');
  await expect(lecture).toBeFocused();
  await expect(lecture).toBeInViewport();
  await expect(topic).toHaveCount(0);
  await toggle.press('Enter');
  await expect(input).toHaveValue('محاضرة ۲۰');
  await input.fill('درس ٢٠');
  await expect(topic).toBeVisible();
  await expect(lecture).toHaveCount(0);
});

test('the entry question reveals an explanation and next action without JavaScript on both pages', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    for (const path of ['/', '/start']) {
      await page.goto(path);
      const area = page.getByRole('region', { name: 'سؤال الانطلاق: ما أول خطوة لبناء مشروعك؟' });
      await expect(area.getByRole('button')).toHaveCount(0);
      const options = area.locator('details');
      await expect(options).toHaveCount(3);
      await expect(area.locator('details[open]')).toHaveCount(0);
      const start = area.getByText('أفهم المشكلة والمستخدم وأحدد نطاق النسخة الأولى', { exact: true });
      const setup = area.getByText('أثبت وكيل البرمجة وSkills وMCP أولًا', { exact: true });
      expect((await start.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await setup.press('Enter');
      await expect(setup).toBeFocused();
      await expect(setup.locator('..')).toContainText('دون تثبيتها');
      await expect(setup.locator('..').getByRole('link')).toHaveAttribute('href', '/start#project-path');
      await start.press('Enter');
      await expect(start).toBeFocused();
      await expect(start.locator('..')).toContainText('قبل صياغة PRD');
      await expect(setup.locator('..')).not.toHaveAttribute('open', '');
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
      await start.locator('..').getByRole('link', { name: 'اكتب أول مسودة لسياق مشروعك' }).press('Enter');
      await expect(page).toHaveURL('/templates#starter-project-context');
      await expect(page.locator('#starter-project-context')).toBeInViewport();
    }
  } finally {
    await context.close();
  }
});

test('starting the entry exercise before scripts load preserves the open choice and keyboard focus', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  let releaseScripts!: () => void;
  const scriptsReady = new Promise<void>(resolve => { releaseScripts = resolve; });
  await page.route('**/_next/**', async route => {
    if (route.request().resourceType() === 'script') await scriptsReady;
    await route.continue();
  });
  try {
    await page.goto('/start', { waitUntil: 'commit' });
    const area = page.getByRole('region', { name: 'سؤال الانطلاق: ما أول خطوة لبناء مشروعك؟' });
    const first = area.getByText('أفهم المشكلة والمستخدم وأحدد نطاق النسخة الأولى', { exact: true });
    await first.press('Enter');
    await expect(first.locator('..')).toHaveAttribute('open', '');
    const anotherReadyControl = page.getByRole('tablist', { name: 'خطوات تحويل الفكرة إلى مشروع' }).getByRole('tab').first();
    await expect(anotherReadyControl).toBeDisabled();
    releaseScripts();
    await expect(anotherReadyControl).toBeEnabled();
    await expect(first).toBeFocused();
    await expect(first.locator('..').getByRole('link', { name: 'اكتب أول مسودة لسياق مشروعك' })).toBeVisible();
  } finally {
    releaseScripts();
  }
});

test('returning from a filtered topic restores the lookup and exact keyboard opener', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/');
  const input = page.getByRole('searchbox', { name: 'ابحث في المواضيع' });
  const button = page.getByRole('button', { name: 'البحث', exact: true });
  await expect(button).toBeEnabled();
  await button.press('Enter');
  await expect(input).toBeVisible();
  await input.fill('discovery-grill-me');
  await input.press('Enter');
  const grid = page.getByRole('group', { name: 'المواضيع', exact: true });
  const link = grid.getByRole('link', { name: 'قراءة الموضوع كاملاً' });
  await expect(link).toHaveAttribute('href', '/learn/discovery-grill-me');
  await link.press('Enter');
  await expect(page).toHaveURL('/learn/discovery-grill-me');
  await page.goBack();
  await expect(page).toHaveURL('/');
  await expect(link).toBeFocused();
  await expect(link).toBeInViewport();
  await expect(grid.locator('.topic-card')).toHaveCount(1);
  if (await button.isVisible()) await button.press('Enter');
  await expect(input).toHaveValue('discovery-grill-me');
});

for (const width of [320, 1280]) {
  test(`catalog Escape leaves composition and modified shortcuts untouched at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 850 });
    await page.goto('/');
    const mobile = width === 320;
    const toggle = page.getByRole('button', { name: 'البحث', exact: true });
    const input = page.getByRole('searchbox', { name: 'ابحث في المواضيع' });
    if (mobile) {
      await expect(toggle).toHaveAttribute('aria-keyshortcuts', 'Alt+/');
      await toggle.press('Enter');
    } else {
      await expect(input).toHaveAttribute('aria-keyshortcuts', 'Alt+/');
    }
    await expect(input).toHaveAccessibleDescription(mobile ? /Escape يغلق خانة البحث بدون مسح العبارة/ : /Escape يمسح عبارة البحث فقط/);
    await input.fill('E.R.D.');
    const target = page.locator('article.topic-card h3 a[href="/learn/relational-erd-design"]');
    await expect(target).toBeVisible();
    const optionsToCheck: Pick<KeyboardEventInit, 'isComposing' | 'keyCode' | 'ctrlKey' | 'altKey' | 'metaKey' | 'shiftKey'>[] = [
      { isComposing: true }, { keyCode: 229 }, { ctrlKey: true },
      { altKey: true }, { metaKey: true }, { shiftKey: true },
    ];
    for (const keyOptions of optionsToCheck) {
      const allowed = await input.evaluate((field, options) => field.dispatchEvent(new KeyboardEvent('keydown', {
        key: 'Escape', bubbles: true, cancelable: true, ...options,
      })), keyOptions);
      expect(allowed, JSON.stringify(keyOptions)).toBe(true);
      await expect(input).toBeFocused();
      await expect(input).toHaveValue('E.R.D.');
      await expect(target).toBeVisible();
      if (mobile) await expect(toggle).toHaveAttribute('aria-expanded', 'true');
    }
    // A repeated plain key remains inert; the next deliberate press operates normally.
    expect(await input.evaluate(field => field.dispatchEvent(new KeyboardEvent('keydown', {
      key: 'Escape', repeat: true, bubbles: true, cancelable: true,
    })))).toBe(false);
    await expect(input).toHaveValue('E.R.D.');
    await expect(input).toBeFocused();
    await input.press('Escape');
    if (mobile) {
      await expect(toggle).toBeFocused();
      await expect(toggle).toHaveAttribute('aria-expanded', 'false');
      await toggle.press('Enter');
      await expect(input).toHaveValue('E.R.D.');
    } else {
      await expect(input).toHaveValue('');
      await expect(input).toBeFocused();
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
  });
}
