import { expect, test } from '@playwright/test';

test('copies only public search filters and restores the same results on a fresh visit', async ({ page, context, browser }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/');
  const search = page.getByRole('searchbox', { name: 'ابحث في المواضيع' });
  await search.fill('user-flow');
  await page.getByRole('button', { name: /المعمارية والنمذجة/ }).click();
  await page.getByRole('button', { name: 'مخططات', exact: true }).click();
  const bar = page.getByRole('group', { name: 'نتائج تصفية المواضيع' });
  await expect(bar).toContainText('المعمارية والنمذجة');
  await expect(bar).toContainText('نوع: مخططات');
  await expect(page.locator('article.topic-card h3 a[href="/learn/user-flow-modeling"]')).toBeVisible();
  const initialResults = await page.locator('article.topic-card h3 a').evaluateAll((links) => links.map((link) => link.getAttribute('href')));
  expect(initialResults.length).toBeGreaterThan(0);
  await expect(page).toHaveURL(/\/$/);

  const copy = bar.getByRole('button', { name: 'نسخ رابط نتائج البحث' });
  await expect(copy).toBeEnabled();
  await copy.focus();
  await copy.press('Enter');
  await expect(bar.getByRole('status')).toHaveText('تم نسخ رابط النتائج.');
  const copied = await page.evaluate(() => navigator.clipboard.readText());
  const url = new URL(copied);
  expect(url.origin).toBe(new URL(page.url()).origin);
  expect(url.search).toBe('');
  const publicFilters = new URLSearchParams(url.hash.slice(1));
  expect(Object.fromEntries(publicFilters)).toEqual({ 'topic-search': 'user-flow', category: 'architecture', type: 'diagram' });
  await expect(page).toHaveURL(/\/$/);

  const fresh = await browser.newContext({ viewport: { width: 360, height: 800 } });
  try {
    const recipient = await fresh.newPage();
    await recipient.goto(copied);
    const targetBar = recipient.getByRole('group', { name: 'نتائج تصفية المواضيع' });
    await expect(targetBar).toContainText('user-flow');
    await expect(targetBar).toContainText('المعمارية والنمذجة');
    await expect(targetBar).toBeInViewport();
    await expect(targetBar).toBeFocused();
    // The shared URL and focus can be restored before the full search index arrives.
    // Compare the complete result list after it renders, not the loading state.
    await expect.poll(() => recipient.locator('article.topic-card h3 a').evaluateAll((links) => links.map((link) => link.getAttribute('href')))).toEqual(initialResults);
    await recipient.reload();
    await expect(targetBar).toContainText('نوع: مخططات');
    const reset = targetBar.getByRole('button', { name: 'إعادة ضبط البحث والفلاتر' });
    await expect(reset).toBeEnabled();
    await reset.focus();
    await recipient.keyboard.press('Enter');
    await expect(recipient).toHaveURL(/\/$/);
    await expect(targetBar).toHaveCount(0);
    await expect(recipient.getByRole('group', { name: 'المواضيع', exact: true })).toBeFocused();
  } finally {
    await fresh.close();
  }
});

test('failed clipboard shows a selectable link and never shares favorite-only results', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', { value: { writeText: () => Promise.reject(new Error('Denied')) } });
  });
  await page.goto('/');
  await page.getByRole('searchbox', { name: 'ابحث في المواضيع' }).fill('E.R.D.');
  const bar = page.getByRole('group', { name: 'نتائج تصفية المواضيع' });
  await bar.getByRole('button', { name: 'نسخ رابط نتائج البحث' }).click();
  await expect(bar.getByRole('status')).toContainText('تعذر النسخ التلقائي');
  const manual = bar.getByRole('textbox', { name: 'رابط نتائج البحث للنسخ اليدوي' });
  await expect(manual).toBeFocused();
  await expect(manual).toHaveValue(/#topic-search=E.R.D./);
  const selection = await manual.evaluate((element: HTMLInputElement) => [element.selectionStart, element.selectionEnd, element.value.length]);
  expect(selection).toEqual([0, selection[2], selection[2]]);
  await page.locator('.category-row').getByRole('button', { name: /المفضلة/ }).click();
  await expect(bar.getByRole('button', { name: 'نسخ رابط نتائج البحث' })).toHaveCount(0);
});


test('delayed clipboard feedback never interrupts typing or reports a stale search', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.addInitScript(() => {
    const requests: { text: string; reject: () => void }[] = [];
    Object.defineProperty(window, 'copyRequests', { value: requests });
    Object.defineProperty(navigator, 'clipboard', {
      value: {
        writeText: (text: string) => new Promise<void>((_resolve, reject) => {
          requests.push({ text, reject: () => reject(new Error('Denied')) });
        }),
      },
    });
  });
  const pendingRequests = () => page.evaluate(() => {
    return (window as unknown as { copyRequests: { text: string }[] }).copyRequests.map(({ text }) => new URLSearchParams(new URL(text).hash.slice(1)).get('topic-search'));
  });
  const reject = (index: number) => page.evaluate(i => {
    (window as unknown as { copyRequests: { reject: () => void }[] }).copyRequests[i].reject();
  }, index);
  await page.goto('/');
  await page.getByRole('button', { name: 'البحث', exact: true }).click();
  const search = page.getByRole('searchbox', { name: 'ابحث في المواضيع' });
  const bar = page.getByRole('group', { name: 'نتائج تصفية المواضيع' });
  const copy = bar.getByRole('button', { name: 'نسخ رابط نتائج البحث' });
  const status = bar.getByRole('status');
  const manual = bar.getByRole('textbox', { name: 'رابط نتائج البحث للنسخ اليدوي' });
  await search.fill('user-flow');
  await copy.focus();
  await page.keyboard.press('Enter');
  await expect(copy).toHaveAttribute('aria-disabled', 'true');
  await expect(status).toHaveText('جارٍ نسخ الرابط…');
  await expect(copy).toBeFocused();
  await page.keyboard.press('Enter');
  await expect.poll(pendingRequests).toEqual(['user-flow']);

  await search.fill('E.R.D.');
  await search.fill('user-flow');
  await reject(0);
  await expect(copy).toBeEnabled();
  await expect(status).toBeEmpty();
  await expect(manual).toHaveCount(0);
  await expect(search).toBeFocused();

  await copy.focus();
  await page.keyboard.press('Enter');
  await expect.poll(pendingRequests).toEqual(['user-flow', 'user-flow']);
  await search.focus();
  await reject(1);
  await expect(status).toContainText('الرابط متاح للنسخ اليدوي');
  await expect(search).toBeFocused();
  const select = bar.getByRole('button', { name: 'تحديد الرابط للنسخ' });
  await select.focus();
  await page.keyboard.press('Enter');
  await expect(manual).toBeFocused();
  expect(await manual.evaluate((input: HTMLInputElement) => input.value.slice(input.selectionStart ?? 0, input.selectionEnd ?? 0))).toContain('#topic-search=user-flow');
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
});

test('favorites do not look empty when a search or filter merely hides saved topics', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  const toggle = page.getByRole('button', { name: 'عرض المفضلة', exact: true });
  const empty = page.getByRole('heading', { name: 'قائمة المفضلة فارغة حالياً' });
  const filtered = page.getByRole('heading', { name: 'لا توجد مواضيع مفضلة مطابقة' });
  const categoryFavorite = page.getByRole('group', { name: 'تصفية حسب قسم الموضوع' }).getByRole('button', { name: 'المفضلة', exact: true });

  await expect(toggle).toHaveAccessibleDescription('عدد المفضلة: 0');
  await expect(categoryFavorite).toHaveAccessibleDescription('عدد المفضلة: 0');
  await toggle.click();
  await expect(empty).toBeVisible();
  await page.getByRole('button', { name: 'استعراض كافة المواضيع' }).click();
  const card = page.locator('article.topic-card').filter({ has: page.getByRole('link', { name: /اختيار فكرة المشروع وتحديد MVP/ }) }).first();
  await card.getByRole('button', { name: 'حفظ في المفضلة' }).click();
  await expect(card.getByRole('button', { name: 'إزالة من المفضلة' })).toBeVisible();
  await expect(toggle).toHaveAccessibleDescription('عدد المفضلة: 1');
  await expect(categoryFavorite).toHaveAccessibleDescription('عدد المفضلة: 1');
  await toggle.click();
  await expect(card).toBeVisible();

  await page.getByRole('button', { name: 'البحث', exact: true }).click();
  await page.getByRole('searchbox', { name: 'ابحث في المواضيع' }).fill('zzzz-nonmatching');
  await expect(filtered).toBeVisible();
  await expect(empty).toHaveCount(0);
  await expect(page.getByText('مواضيعك المفضلة ما زالت محفوظة.', { exact: false })).toBeVisible();
  const recover = page.getByRole('button', { name: 'مسح البحث والفلاتر وعرض المفضلة', exact: true });
  await recover.focus();
  await recover.press('Enter');
  await expect(toggle).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByRole('group', { name: 'المواضيع', exact: true })).toBeFocused();
  await expect(card.getByRole('button', { name: 'إزالة من المفضلة' })).toBeVisible();

  await page.getByRole('group', { name: 'تصفية حسب نوع المحتوى' }).getByRole('button', { name: 'مخططات', exact: true }).click();
  await expect(filtered).toBeVisible();
  await expect(page.getByText('لا توجد نتائج مع الفلاتر الحالية.', { exact: false })).toBeVisible();
  await page.getByRole('button', { name: 'إزالة الفلاتر وعرض المفضلة', exact: true }).click();
  await expect(card).toBeVisible();
  expect(JSON.parse(await page.evaluate(() => localStorage.getItem('engineering_guide_bookmarks')) ?? '[]')).toEqual(['project-idea-mvp']);
});

test('a blocked favorites read reports uncertainty in the list, both badges and the filter count', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.addInitScript(() => {
    const getItem = Storage.prototype.getItem;
    Storage.prototype.getItem = function (key: string) {
      if (key === 'engineering_guide_bookmarks') throw new DOMException('Storage blocked', 'SecurityError');
      return getItem.call(this, key);
    };
  });
  await page.goto('/');
  const favorite = page.getByRole('button', { name: 'عرض المفضلة', exact: true });
  const categoryFavorite = page.getByRole('group', { name: 'تصفية حسب قسم الموضوع' }).getByRole('button', { name: 'المفضلة', exact: true });
  for (const control of [favorite, categoryFavorite]) {
    await expect(control).toHaveAccessibleDescription('عدد المفضلة غير مؤكّد');
    await expect(control.locator('span[aria-hidden="true"]')).toHaveText('؟');
  }
  await favorite.press('Enter');
  await expect(page.getByRole('heading', { name: 'تعذّر التحقق من المفضلة' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'قائمة المفضلة فارغة حالياً' })).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'اطلع من عرض المفضلة', exact: true }).locator('..').getByText('المفضلة: العدد غير مؤكّد')).toBeVisible();
  await expect(page.getByText('عدد نتائج المفضلة غير مؤكّد', { exact: true })).toHaveCount(1);
  await expect(page.locator('#active-filter-bar')).toContainText('عدد المواضيع المفضلة المطابقة غير مؤكّد');
  await expect(page.locator('#active-filter-bar')).not.toContainText('0 من أصل');
  const categoryBadges=page.locator('#topic-category-options button:not([aria-label="المفضلة"]) span:last-child');
  expect(await categoryBadges.count()).toBeGreaterThan(1);
  for(const badge of await categoryBadges.all()) await expect(badge).toHaveText('؟');

  await expect(page.getByText(/المفضلة: 0 محفوظة/)).toHaveCount(0);
  await expect(favorite).toBeFocused();
  await page.getByRole('button',{name:'اطلع من عرض المفضلة',exact:true}).press('Enter');
  await expect(page.locator('#catalog-result-status')).toHaveText('نتائج التصفية: 58 من 58 موضوعًا');
  await expect(categoryBadges.first()).toHaveText('58');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('explicit lesson numbers select one canonical lesson and survive sharing', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto('/');
  const searchButton = page.locator('.site-header-sub button[aria-label="البحث"]');
  await expect(searchButton).toHaveAttribute('aria-keyshortcuts', 'Alt+/');
  await searchButton.press('Enter');
  const input = page.getByRole('searchbox', { name: 'ابحث في المواضيع' });
  const cards = page.locator('#topics article.topic-card h3 a');
  await input.fill('درس ۰۳۱');
  await expect(cards).toHaveCount(1);
  await expect(cards).toHaveAttribute('href', '/learn/react-components-state');
  const bar = page.getByRole('group', { name: 'نتائج تصفية المواضيع' });
  await expect(bar).toContainText('بحث برقم الدرس');

  await bar.getByRole('button', { name: 'نسخ رابط نتائج البحث' }).press('Enter');
  await expect(bar.getByRole('status')).toHaveText('تم نسخ رابط النتائج.');
  const shared = await page.evaluate(() => navigator.clipboard.readText());
  expect(new URLSearchParams(new URL(shared).hash.slice(1)).get('topic-search')).toBe('درس ۰۳۱');
  const recipient = await context.newPage();
  await recipient.goto(shared);
  const received = recipient.locator('#topics article.topic-card h3 a');
  await expect(received).toHaveCount(1);
  await expect(received).toHaveAttribute('href', '/learn/react-components-state');

  await input.fill('#99');
  await expect(cards).toHaveCount(0);
  await expect(bar).toContainText('بحث برقم الدرس');
  await input.fill('E.R.D.');
  await expect(page.locator('#topics h3 a[href="/learn/relational-erd-design"]')).toBeVisible();
  await expect(bar).not.toContainText('بحث برقم الدرس');
});

test('a shared production lecture opens the same result without carrying private favorites', async ({ page, context, browser }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/');
  const idea = page.locator('article.topic-card').filter({ has: page.getByRole('link', { name: /اختيار فكرة المشروع وتحديد MVP/ }) }).first();
  await idea.getByRole('button', { name: 'حفظ في المفضلة' }).click();
  await expect(idea.getByRole('button', { name: 'إزالة من المفضلة' })).toBeVisible();
  const input = page.getByRole('searchbox', { name: 'ابحث في المواضيع' });
  await input.fill('محاضرة ۲۰');
  const bar = page.getByRole('group', { name: 'نتائج تصفية المواضيع' });
  const copy = bar.getByRole('button', { name: 'نسخ رابط نتائج البحث' });
  await copy.press('Enter');
  await expect(bar.getByRole('status')).toHaveText('تم نسخ رابط النتائج.');
  const shared = await page.evaluate(() => navigator.clipboard.readText());
  const url = new URL(shared);
  expect(url.search).toBe('');
  expect(Object.fromEntries(new URLSearchParams(url.hash.slice(1)))).toEqual({ 'topic-search': 'محاضرة ۲۰' });

  const fresh = await browser.newContext({ viewport: { width: 320, height: 800 } });
  try {
    const recipient = await fresh.newPage();
    await recipient.goto(shared);
    const receivedBar = recipient.getByRole('group', { name: 'نتائج تصفية المواضيع' });
    const lecture = recipient.getByRole('region', { name: 'محاضرة من مسار الإنتاج' }).getByRole('link', { name: /محاضرة 20.*يوم العرض/ });
    await expect(receivedBar).toBeFocused();
    await expect(lecture).toHaveAttribute('href', '/learn/production/20');
    await expect(recipient.locator('article.topic-card h3 a[href="/learn/screen-inventory"]')).toHaveCount(0);
    await expect(recipient).toHaveURL(shared);
    expect(await recipient.evaluate(() => localStorage.getItem('engineering_guide_bookmarks'))).toBeNull();
  } finally {
    await fresh.close();
  }

  const favorites = page.getByRole('button', { name: 'عرض المفضلة', exact: true });
  await favorites.press('Enter');
  await expect(favorites).toHaveAttribute('aria-pressed', 'true');
  await expect(copy).toHaveCount(0);
  await expect(page.getByRole('region', { name: 'محاضرة من مسار الإنتاج' })).toHaveCount(0);
  await page.getByRole('button', { name: 'مسح البحث والفلاتر وعرض المفضلة', exact: true }).press('Enter');
  await expect(idea.getByRole('button', { name: 'إزالة من المفضلة' })).toBeVisible();
});

test('removing a favorite by keyboard focuses the following title, then the empty-state heading', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 820 });
  await page.goto('/');
  await expect(page.getByRole('button', { name: 'البحث', exact: true })).toHaveAttribute('aria-keyshortcuts', 'Alt+/');
  const cards = page.locator('article.topic-card');
  const first = cards.nth(0);
  const second = cards.nth(1);
  for (const card of [first, second]) {
    const save = card.getByRole('button', { name: 'حفظ في المفضلة', exact: true });
    await save.press('Enter');
    await expect(card.getByRole('button', { name: 'إزالة من المفضلة', exact: true })).toBeFocused();
  }
  const toggle = page.getByRole('button', { name: 'عرض المفضلة', exact: true });
  await toggle.press('Enter');
  await expect(cards).toHaveCount(2);
  const remainingHref = await second.locator('h3 a').getAttribute('href');
  await first.getByRole('button', { name: 'إزالة من المفضلة', exact: true }).press('Enter');
  await expect(cards).toHaveCount(1);
  const remainingTitle = cards.first().locator('h3 a');
  await expect(remainingTitle).toHaveAttribute('href', remainingHref!);
  await expect(remainingTitle).toBeFocused();
  await expect(remainingTitle).toBeInViewport();

  await cards.first().getByRole('button', { name: 'إزالة من المفضلة', exact: true }).press('Enter');
  const empty = page.getByRole('heading', { name: 'قائمة المفضلة فارغة حالياً', exact: true });
  await expect(empty).toBeFocused();
  await expect(empty).toBeInViewport();
  await page.keyboard.press('Tab');
  const recover = page.getByRole('button', { name: 'استعراض كافة المواضيع', exact: true });
  await expect(recover).toBeFocused();
  await recover.press('Enter');
  await expect(page.getByRole('group', { name: 'المواضيع', exact: true })).toBeFocused();
});

test('removing the last visible favorite keeps other saved topics and the current query', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 820 });
  await page.goto('/');
  await expect(page.getByRole('button', { name: 'البحث', exact: true })).toHaveAttribute('aria-keyshortcuts', 'Alt+/');
  const cards = page.locator('article.topic-card');
  await cards.nth(0).getByRole('button', { name: 'حفظ في المفضلة', exact: true }).press('Enter');
  await cards.nth(1).getByRole('button', { name: 'حفظ في المفضلة', exact: true }).press('Enter');
  const favorite = page.getByRole('button', { name: 'عرض المفضلة', exact: true });
  await favorite.press('Enter');
  const opener = page.getByRole('button', { name: 'البحث', exact: true });
  await expect(opener).toHaveAttribute('aria-keyshortcuts', 'Alt+/');
  await opener.press('Enter');
  const input = page.getByRole('searchbox', { name: 'ابحث في المواضيع', exact: true });
  await input.fill('درس ١');
  await expect(cards).toHaveCount(1);
  await cards.first().getByRole('button', { name: 'إزالة من المفضلة', exact: true }).press('Enter');
  await expect(page.getByRole('heading', { name: 'لا توجد مواضيع مفضلة مطابقة', exact: true })).toBeFocused();
  await expect(input).toHaveValue('درس ١');
  await expect(favorite).toHaveAttribute('aria-pressed', 'true');
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('engineering_guide_bookmarks') ?? '[]'));
  expect(saved).toHaveLength(1);
  expect(saved).not.toContain('project-idea-mvp');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('button', { name: 'مسح البحث والفلاتر وعرض المفضلة', exact: true })).toBeFocused();
});

test('hidden catalog matches can be revealed without losing the query or favorites scope', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.addInitScript(() => localStorage.setItem('engineering_guide_bookmarks', JSON.stringify(['project-idea-mvp'])));
  await page.goto('/');
  const toggle = page.getByRole('button', { name: 'عرض المفضلة', exact: true });
  await expect(toggle).toBeEnabled();
  await toggle.press('Enter');
  await expect(toggle).toHaveAttribute('aria-pressed', 'true');
  const searchOpener = page.getByRole('button', { name: 'البحث', exact: true });
  await expect(searchOpener).toBeEnabled();
  await searchOpener.press('Enter');
  const search = page.getByRole('searchbox', { name: 'ابحث في المواضيع' });
  const diagrams = page.getByRole('group', { name: 'تصفية حسب نوع المحتوى' }).getByRole('button', { name: 'مخططات', exact: true });
  await diagrams.press('Enter');
  const reveal = page.getByRole('button', { name: 'اعرض النتائج بدون فلتر نوع المحتوى', exact: true });
  await search.fill('مصطلح-تجريبي-مش-موجود');
  await expect(reveal).toHaveCount(0);
  await search.fill('درس ١');
  await expect(reveal).toBeVisible();
  expect((await reveal.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await reveal.press('Enter');
  await expect(page.getByRole('group', { name: 'المواضيع', exact: true })).toBeFocused();
  await expect(search).toHaveValue('درس ١');
  await expect(diagrams).toHaveAttribute('aria-pressed', 'false');
  await expect(toggle).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('article.topic-card h3 a')).toHaveAttribute('href', '/learn/project-idea-mvp');
  expect(await page.evaluate(() => localStorage.getItem('engineering_guide_bookmarks'))).toBe('["project-idea-mvp"]');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('searching outside favorites preserves the query, current content filter and stored bookmarks', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.addInitScript(() => localStorage.setItem('engineering_guide_bookmarks', JSON.stringify(['project-idea-mvp'])));
  await page.goto('/');
  const favorites = page.getByRole('button', { name: 'عرض المفضلة', exact: true });
  await expect(favorites).toBeEnabled();
  await favorites.press('Enter');
  await expect(favorites).toHaveAttribute('aria-pressed', 'true');
  const searchOpener = page.getByRole('button', { name: 'البحث', exact: true });
  await expect(searchOpener).toBeEnabled();
  await searchOpener.press('Enter');
  const search = page.getByRole('searchbox', { name: 'ابحث في المواضيع' });
  const diagrams = page.getByRole('group', { name: 'تصفية حسب نوع المحتوى' }).getByRole('button', { name: 'مخططات', exact: true });
  const outside = page.getByRole('button', { name: 'اعرض النتائج خارج المفضلة', exact: true });
  await diagrams.press('Enter');
  await search.fill('مصطلح-تجريبي-مش-موجود');
  await expect(outside).toHaveCount(0);
  await search.fill('درس ١');
  await expect(outside).toHaveCount(0);
  await search.fill('user-flow-modeling');
  await expect(page.getByRole('heading', { name: 'لا توجد مواضيع مفضلة مطابقة' })).toBeVisible();
  await expect(outside).toBeVisible();
  expect((await outside.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await outside.press('Enter');
  await expect(page.getByRole('group', { name: 'المواضيع', exact: true })).toBeFocused();
  await expect(search).toHaveValue('user-flow-modeling');
  await expect(diagrams).toHaveAttribute('aria-pressed', 'true');
  await expect(favorites).toHaveAttribute('aria-pressed', 'false');
  await expect(page.locator('article.topic-card h3 a[href="/learn/user-flow-modeling"]')).toBeVisible();
  expect(await page.evaluate(() => localStorage.getItem('engineering_guide_bookmarks'))).toBe('["project-idea-mvp"]');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('closing a preview after removing its favorite restores focus to the next card or empty state', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 820 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.addInitScript(() => localStorage.setItem('engineering_guide_bookmarks', JSON.stringify(['project-idea-mvp', 'discovery-grill-me'])));
  await page.goto('/');
  const favorite = page.getByRole('button', { name: 'عرض المفضلة', exact: true });
  await expect(favorite).toBeEnabled();
  await favorite.press('Enter');
  const cards = page.locator('article.topic-card');
  await expect(cards).toHaveCount(2);
  const nextTitle = await cards.nth(1).locator('h3 a').getAttribute('href');
  const dialog = page.getByRole('dialog');
  for (const count of [1, 0]) {
    await cards.first().getByRole('button', { name: 'معاينة سريعة' }).press('Enter');
    const remove = dialog.getByRole('button', { name: 'إزالة من المفضلة', exact: true });
    await remove.press('Enter');
    await expect(dialog.getByRole('button', { name: 'حفظ في المفضلة', exact: true })).toBeFocused();
    await expect(cards).toHaveCount(count);
    await page.keyboard.press('Escape');
    await expect(dialog).toHaveCount(0);
    if (count) {
      const title = cards.first().locator('h3 a');
      await expect(title).toHaveAttribute('href', nextTitle!);
      await expect(title).toBeFocused();
      await expect(title).toBeInViewport();
    } else {
      const empty = page.getByRole('heading', { name: 'قائمة المفضلة فارغة حالياً', exact: true });
      await expect(empty).toBeFocused();
      await expect(empty).toBeInViewport();
      await page.keyboard.press('Tab');
      await expect(page.getByRole('button', { name: 'استعراض كافة المواضيع' })).toBeFocused();
    }
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('preview neighbors follow course order without changing the favorites list', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 820 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const saved = ['project-idea-mvp', 'prd-specification'];
  await page.addInitScript(slugs => localStorage.setItem('engineering_guide_bookmarks', JSON.stringify(slugs)), saved);
  await page.goto('/');
  const favorites = page.getByRole('button', { name: 'عرض المفضلة', exact: true });
  await expect(favorites).toBeEnabled();
  await favorites.press('Enter');
  const cards = page.locator('article.topic-card');
  await expect(cards).toHaveCount(2);
  await expect(cards.nth(1).locator('h3 a')).toHaveAttribute('href', '/learn/prd-specification');
  const opener = cards.first().getByRole('button', { name: 'معاينة سريعة' });
  await opener.press('Enter');
  const dialog = page.getByRole('dialog');
  const prev = dialog.getByRole('button', { name: 'السابق في المسار', exact: true });
  const next = dialog.getByRole('button', { name: 'التالي في المسار', exact: true });
  await expect(prev).toBeDisabled();
  await expect(prev.locator('#preview-prev-destination')).toHaveCount(0);
  await expect(next).toHaveAccessibleDescription(/موضوع 02: .*Grill Me.*مش حسب الفلتر الحالي/);
  await expect(next.locator('#preview-next-destination')).toBeInViewport();
  await expect(next.locator('#preview-next-destination bdi').first()).toHaveText('02');
  await expect(dialog.locator('#preview-course-order')).toBeInViewport();
  await next.press('Enter');
  await expect(dialog).toHaveAccessibleName(/Grill Me/);
  await expect(next).toBeFocused();
  await expect(prev).toHaveAccessibleDescription(/موضوع 01: اختيار فكرة المشروع/);
  await expect(next).toHaveAccessibleDescription(/موضوع 03: .*PRD/);
  await expect(dialog.getByRole('button', { name: 'حفظ في المفضلة', exact: true })).toBeVisible();
  for (const control of [prev, next]) {
    await expect(control).toBeInViewport();
    const rect = (await control.boundingBox())!;
    expect(rect.height).toBeGreaterThanOrEqual(44);
    expect(rect.width).toBeGreaterThanOrEqual(44);
  }
  expect((await prev.boundingBox())!.x).toBeGreaterThan((await next.boundingBox())!.x);
  await expect(prev.locator('[aria-hidden="true"]')).toHaveText('→');
  await expect(next.locator('[aria-hidden="true"]')).toHaveText('←');
  await page.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0);
  await expect(opener).toBeFocused();
  await expect(favorites).toHaveAttribute('aria-pressed', 'true');
  await expect(cards).toHaveCount(2);
  expect(await page.evaluate(() => localStorage.getItem('engineering_guide_bookmarks'))).toBe(JSON.stringify(saved));
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('a blocked search link selection can be retried or dismissed without resetting the search', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', { value: { writeText: () => Promise.reject(new Error('Denied')) } });
    const select = HTMLInputElement.prototype.select;
    HTMLInputElement.prototype.select = function () {
      if (this.readOnly && this.value.includes('#topic-search=') && !Reflect.get(window, 'allowSearchLinkSelection')) {
        throw new DOMException('Test selection denied', 'InvalidStateError');
      }
      select.call(this);
    };
  });
  await page.goto('/');
  const searchOpener = page.getByRole('button', { name: 'البحث', exact: true });
  await expect(searchOpener).toBeEnabled();
  await searchOpener.press('Enter');
  const search = page.getByRole('searchbox', { name: 'ابحث في المواضيع' });
  await search.fill('user-flow');
  const diagrams = page.getByRole('button', { name: 'مخططات', exact: true });
  await diagrams.press('Enter');
  const bar = page.getByRole('group', { name: 'نتائج تصفية المواضيع' });
  const copy = bar.getByRole('button', { name: 'نسخ رابط نتائج البحث', exact: true });
  const field = bar.getByRole('textbox', { name: 'رابط نتائج البحث للنسخ اليدوي', exact: true });
  const pick = bar.getByRole('button', { name: 'تحديد الرابط للنسخ', exact: true });
  const close = bar.getByRole('button', { name: 'إغلاق النسخ اليدوي', exact: true });
  const status = bar.getByRole('status');
  await copy.press('Enter');
  await expect(field).toBeFocused();
  await expect(status).toHaveText(/تعذّر تحديد الرابط تلقائيًا/);
  const value = new URL(await field.inputValue());
  expect(value.search).toBe('');
  expect(Object.fromEntries(new URLSearchParams(value.hash.slice(1)))).toEqual({ 'topic-search': 'user-flow', type: 'diagram' });
  for (const control of [field, pick, close]) expect((await control.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await page.evaluate(() => Reflect.set(window, 'allowSearchLinkSelection', true));
  await pick.press('Enter');
  await expect(field).toBeFocused();
  expect(await field.evaluate(input => (input as HTMLInputElement).selectionEnd)).toBe(value.href.length);
  await expect(status).not.toContainText('تعذّر تحديد الرابط');
  await page.keyboard.press('Escape');
  await expect(copy).toBeFocused();
  await expect(field).toHaveCount(0);
  await expect(status).toBeEmpty();

  await copy.press('Enter');
  await expect(field).toBeFocused();
  await close.press('Enter');
  await expect(copy).toBeFocused();
  await expect(field).toHaveCount(0);
  await expect(search).toHaveValue('user-flow');
  await expect(diagrams).toHaveAttribute('aria-pressed', 'true');
  await expect(page).toHaveURL('/');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

for (const [query, result] of [
  ['user-flow-modeling', 'topics'],
  ['no-matching-topic-xyz', 'catalog-empty-results-title'],
  ['محاضرة ٢٠', 'production-lecture-search-result'],
] as const) {
  test(`the favorites banner exits to the current result without clearing "${query}"`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.addInitScript(() => localStorage.setItem('engineering_guide_bookmarks', '["project-idea-mvp"]'));
    await page.goto('/');
    const open = page.getByRole('button', { name: 'البحث', exact: true });
    await expect(open).toHaveAttribute('aria-keyshortcuts', 'Alt+/');
    const favorites = page.getByRole('button', { name: 'عرض المفضلة', exact: true });
    await favorites.press('Enter');
    await open.press('Enter');
    const search = page.getByRole('searchbox', { name: 'ابحث في المواضيع' });
    const diagrams = page.getByRole('group', { name: 'تصفية حسب نوع المحتوى' }).getByRole('button', { name: 'مخططات', exact: true });
    await diagrams.press('Enter');
    await search.fill(query);
    const exit = page.getByRole('button', { name: 'اطلع من عرض المفضلة', exact: true });
    await expect(exit).toHaveAccessibleDescription(/ما بيمسح المحفوظات.*البحث وفلاتر القسم والنوع/);
    const box = (await exit.boundingBox())!;
    expect(box.height).toBeGreaterThanOrEqual(44);
    expect(box.width).toBeGreaterThanOrEqual(44);
    await exit.press('Enter');
    await expect(exit).toHaveCount(0);
    const target = page.locator(`#${result}`);
    await expect(target).toBeFocused();
    await expect(target).toBeInViewport();
    if (result === 'topics') await expect(target.locator('h3 a[href="/learn/user-flow-modeling"]')).toBeVisible();
    if (result === 'production-lecture-search-result') await expect(target).toHaveAttribute('href', '/learn/production/20');
    await expect(search).toHaveValue(query);
    await expect(diagrams).toHaveAttribute('aria-pressed', 'true');
    await expect(favorites).toHaveAttribute('aria-pressed', 'false');
    expect(await page.evaluate(() => localStorage.getItem('engineering_guide_bookmarks'))).toBe('["project-idea-mvp"]');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  });
}

test('toolbar reset clears a shared search and focuses the full results without altering favorites', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  const fixture = JSON.stringify(['user-flow-modeling']);
  await page.addInitScript(value => localStorage.setItem('engineering_guide_bookmarks', value), fixture);
  await page.goto('/#topic-search=user-flow&category=architecture&type=diagram');
  const bar = page.getByRole('group', { name: 'نتائج تصفية المواضيع' });
  await expect(bar).toContainText('نوع: مخططات');
  await expect(bar).toContainText('user-flow');
  await expect(bar).toContainText('المعمارية والنمذجة');
  const reset = page.getByRole('button', { name: 'مسح بحث المواضيع والفلاتر', exact: true });
  await reset.press('Enter');
  await expect(page).toHaveURL('/');
  await expect(bar).toHaveCount(0);
  await expect(reset).toHaveCount(0);
  const results = page.getByRole('group', { name: 'المواضيع', exact: true });
  await expect(results).toBeFocused();
  await expect(results).toBeInViewport();
  await expect(results.locator('article.topic-card h3 a').first()).toHaveAttribute('href', '/learn/project-idea-mvp');
  const before = await page.evaluate(() => localStorage.getItem('engineering_guide_bookmarks'));
  expect(before).toBe(fixture);
  await page.keyboard.press('Tab');
  expect(await results.evaluate(el => el.contains(document.activeElement))).toBe(true);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('manual search sharing stays usable across clipboard retries and a dismissal wins over a late reply', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.addInitScript(() => {
    const requests: { text: string; finish: (success: boolean) => void }[] = [];
    Reflect.set(window, 'manualShareRequests', requests);
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: (text: string) => new Promise<void>((resolve, reject) => {
        requests.push({ text, finish: success => success ? resolve() : reject(new Error('Synthetic denial')) });
      }) },
    });
  });
  const pending = () => page.evaluate(() => (Reflect.get(window, 'manualShareRequests') as { text: string }[]).map(item => item.text));
  const finish = (index: number, success: boolean) => page.evaluate(({ index, success }) => {
    (Reflect.get(window, 'manualShareRequests') as { finish: (value: boolean) => void }[])[index].finish(success);
  }, { index, success });

  await page.goto('/');
  const searchOpener = page.getByRole('button', { name: 'البحث', exact: true });
  await expect(searchOpener).toBeEnabled();
  await searchOpener.press('Enter');
  const search = page.getByRole('searchbox', { name: 'ابحث في المواضيع' });
  await search.fill('user-flow');
  const diagrams = page.getByRole('button', { name: 'مخططات', exact: true });
  await diagrams.press('Enter');
  const bar = page.getByRole('group', { name: 'نتائج تصفية المواضيع' });
  const copy = bar.getByRole('button', { name: 'نسخ رابط نتائج البحث', exact: true });
  const manual = bar.getByRole('textbox', { name: 'رابط نتائج البحث للنسخ اليدوي', exact: true });
  const status = bar.getByRole('status');
  const pick = bar.getByRole('button', { name: 'تحديد الرابط للنسخ', exact: true });

  await copy.press('Enter');
  await expect.poll(async () => (await pending()).length).toBe(1);
  await finish(0, false);
  await expect(manual).toBeFocused();
  const expected = new URL('/', page.url());
  expected.hash = 'topic-search=user-flow&type=diagram';
  await expect(manual).toHaveValue(expected.href);

  await copy.press('Enter');
  await expect(copy).toHaveAttribute('aria-disabled', 'true');
  await expect(manual).toHaveValue(expected.href);
  await expect.poll(pending).toEqual([expected.href, expected.href]);
  await pick.press('Enter');
  await expect(manual).toBeFocused();
  await manual.evaluate((field: HTMLInputElement) => field.setSelectionRange(2, 9));
  await finish(1, true);
  await expect(status).toHaveText('تم نسخ رابط النتائج.');
  await expect(manual).toBeFocused();
  expect(await manual.evaluate((field: HTMLInputElement) => [field.selectionStart, field.selectionEnd])).toEqual([2, 9]);

  await copy.press('Enter');
  await expect.poll(pending).toEqual([expected.href, expected.href, expected.href]);
  await manual.focus();
  await page.keyboard.press('Escape');
  await expect(manual).toHaveCount(0);
  await expect(copy).toBeFocused();
  await expect(copy).toHaveAttribute('aria-disabled', 'true');
  await page.keyboard.press('Enter');
  await expect.poll(async () => (await pending()).length).toBe(3);
  await finish(2, false);
  await expect(copy).toBeEnabled();
  await expect(manual).toHaveCount(0);
  await expect(status).toBeEmpty();
  await expect(search).toHaveValue('user-flow');
  await expect(diagrams).toHaveAttribute('aria-pressed', 'true');
  await expect(page).toHaveURL('/');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('holding Enter on share writes a search link once until a new key press', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.addInitScript(() => {
    const writes: string[] = [];
    Reflect.set(window, 'heldShareWrites', writes);
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: async (value: string) => { writes.push(value); } },
    });
  });
  await page.goto('/');
  const searchOpener = page.getByRole('button', { name: 'البحث', exact: true });
  await expect(searchOpener).toBeEnabled();
  await searchOpener.press('Enter');
  const search = page.getByRole('searchbox', { name: 'ابحث في المواضيع' });
  await search.fill('user-flow');
  const bar = page.getByRole('group', { name: 'نتائج تصفية المواضيع' });
  const copy = bar.getByRole('button', { name: 'نسخ رابط نتائج البحث', exact: true });
  const expected = new URL('/', page.url());
  expected.hash = 'topic-search=user-flow';
  const writes = () => page.evaluate((): string[] => Reflect.get(window, 'heldShareWrites'));
  await copy.focus();
  await page.keyboard.down('Enter');
  await expect(bar.getByRole('status')).toHaveText('تم نسخ رابط النتائج.');
  await expect(copy).not.toHaveAttribute('aria-disabled', 'true');
  expect(await writes()).toEqual([expected.href]);
  await page.keyboard.down('Enter');
  await page.keyboard.down('Enter');
  await page.keyboard.up('Enter');
  expect(await writes()).toEqual([expected.href]);
  await expect(copy).toBeFocused();
  await page.keyboard.press('Enter');
  await expect.poll(writes).toEqual([expected.href, expected.href]);
  await expect(search).toHaveValue('user-flow');
  await expect(page).toHaveURL('/');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});


test('explicit lab search shares the exact result and distinguishes missing labs from missing topics', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/');
  const searchButton = page.locator('.site-header-sub button[aria-label="البحث"]');
  await expect(searchButton).toHaveAttribute('aria-keyshortcuts', 'Alt+/');
  await searchButton.press('Enter');
  const input = page.getByRole('searchbox', { name: 'ابحث في المواضيع' });
  const cards = page.locator('#topics article.topic-card');
  const bar = page.getByRole('group', { name: 'نتائج تصفية المواضيع' });
  await input.fill('مختبر ۰۵۲');
  await expect(cards).toHaveCount(1);
  await expect(bar).toContainText('بحث برقم المختبر');
  const lab = cards.getByRole('link', { name: 'افتح مختبر التشغيل المحلي للموضوع 52' });
  await expect(lab).toHaveAttribute('href', '/learn/vercel-frontend-deployment#next-public-build-proof');
  await expect(page).toHaveURL('/');
  await bar.getByRole('button', { name: 'نسخ رابط نتائج البحث' }).press('Enter');
  await expect(bar.getByRole('status')).toHaveText('تم نسخ رابط النتائج.');
  const shared = await page.evaluate(() => navigator.clipboard.readText());
  expect(new URLSearchParams(new URL(shared).hash.slice(1)).get('topic-search')).toBe('مختبر ۰۵۲');
  const recipient = await context.newPage();
  try {
    await recipient.goto(shared);
    await expect(recipient.locator('#topics article.topic-card')).toHaveCount(1);
    await expect(recipient.locator('#topics [data-catalog-result="vercel-frontend-deployment:lab"]')).toHaveAttribute('href', '/learn/vercel-frontend-deployment#next-public-build-proof');
  } finally {
    await recipient.close();
  }
  await input.fill('Lab #36');
  await expect(cards).toHaveCount(1);
  await expect(cards.getByRole('link', { name: 'افتح مختبر التشغيل المحلي للموضوع 36' })).toHaveAttribute('href', '/learn/spec-kit-workflow#spec-trace-local-lab');
  await input.fill('Lab #37');
  await expect(cards).toHaveCount(1);
  await expect(cards.getByRole('link', { name: 'افتح مختبر التشغيل المحلي للموضوع 37' })).toHaveAttribute('href', '/learn/frontend-incremental-implementation#frontend-catalog-local-lab');
  await input.fill('Lab #02');
  await expect(cards).toHaveCount(1);
  await expect(cards.getByRole('link', { name: 'افتح مختبر التشغيل المحلي للموضوع 02' })).toHaveAttribute('href', '/learn/discovery-grill-me#discovery-decision-local-lab');
  await input.fill('Lab #01');
  await expect(cards).toHaveCount(1);
  await expect(cards.getByRole('link', { name: 'افتح مختبر التشغيل المحلي للموضوع 01' })).toHaveAttribute('href', '/learn/project-idea-mvp#mvp-journey-local-lab');
  await input.fill('Lab #03');
  await expect(cards).toHaveCount(1);
  await expect(cards.getByRole('link', { name: 'افتح مختبر التشغيل المحلي للموضوع 03' })).toHaveAttribute('href', '/learn/prd-specification#prd-acceptance-local-lab');
  await input.fill('Lab #04');
  await expect(cards).toHaveCount(1);
  await expect(cards.getByRole('link', { name: 'افتح مختبر التشغيل المحلي للموضوع 04' })).toHaveAttribute('href', '/learn/srs#srs-active-limit-local-lab');
  await input.fill('Lab #05');
  await expect(cards).toHaveCount(1);
  await expect(cards.getByRole('link', { name: 'افتح مختبر التشغيل المحلي للموضوع 05' })).toHaveAttribute('href', '/learn/git-project-docs#git-ignore-history-local-lab');
  await input.fill('Lab #08');
  await expect(cards).toHaveCount(1);
  await expect(cards.getByRole('link', { name: 'افتح مختبر التشغيل المحلي للموضوع 08' })).toHaveAttribute('href', '/learn/user-flow-modeling#user-flow-coverage-local-lab');
  await input.fill('Lab #09');
  await expect(cards).toHaveCount(1);
  await expect(cards.getByRole('link', { name: 'افتح مختبر التشغيل المحلي للموضوع 09' })).toHaveAttribute('href', '/learn/conceptual-domain-model#domain-multiplicity-local-lab');
  await input.fill('Lab #11');
  await expect(cards).toHaveCount(1);
  await expect(cards.getByRole('link', { name: 'افتح مختبر التشغيل المحلي للموضوع 11' })).toHaveAttribute('href', '/learn/use-case-diagram#use-case-relations-local-lab');
  await input.fill('Lab #12');
  await expect(cards).toHaveCount(1);
  await expect(cards.getByRole('link', { name: 'افتح مختبر التشغيل المحلي للموضوع 12' })).toHaveAttribute('href', '/learn/activity-diagram#activity-join-local-lab');
  await input.fill('Lab #13');
  await expect(cards).toHaveCount(1);
  await expect(cards.getByRole('link', { name: 'افتح مختبر التشغيل المحلي للموضوع 13' })).toHaveAttribute('href', '/learn/state-diagram#state-transition-local-lab');
  await input.fill('Lab #16');
  await expect(cards).toHaveCount(1);
  await expect(cards.getByRole('link', { name: 'افتح مختبر التشغيل المحلي للموضوع 16' })).toHaveAttribute('href', '/learn/sequence-diagram-modeling#sequence-message-local-lab');
  await input.fill('Lab #17');
  await expect(cards).toHaveCount(1);
  await expect(cards.getByRole('link', { name: 'افتح مختبر التشغيل المحلي للموضوع 17' })).toHaveAttribute('href', '/learn/class-diagram-design#class-operation-local-lab');
  await input.fill('Lab #18');
  await expect(cards).toHaveCount(1);
  await expect(cards.getByRole('link', { name: 'افتح مختبر التشغيل المحلي للموضوع 18' })).toHaveAttribute('href', '/learn/ui-ux-roles-navigation#role-navigation-local-lab');
  await input.fill('Lab #19');
  await expect(cards).toHaveCount(1);
  await expect(cards.getByRole('link', { name: 'افتح مختبر التشغيل المحلي للموضوع 19' })).toHaveAttribute('href', '/learn/ux-blueprint#ux-recovery-local-lab');
  await input.fill('Lab #20');
  await expect(cards).toHaveCount(1);
  await expect(cards.getByRole('link', { name: 'افتح مختبر التشغيل المحلي للموضوع 20' })).toHaveAttribute('href', '/learn/screen-inventory#screen-inventory-local-lab');
  await input.fill('Lab #21');
  await expect(cards).toHaveCount(1);
  await expect(cards.getByRole('link', { name: 'افتح مختبر التشغيل المحلي للموضوع 21' })).toHaveAttribute('href', '/learn/stitch-reference-screen#reference-refinement-local-lab');
  await input.fill('Lab #22');
  await expect(cards).toHaveCount(1);
  await expect(cards.getByRole('link', { name: 'افتح مختبر التشغيل المحلي للموضوع 22' })).toHaveAttribute('href', '/learn/design-system-rules#design-token-local-lab');
  await input.fill('Lab #23');
  await expect(cards).toHaveCount(1);
  await expect(cards.getByRole('link', { name: 'افتح مختبر التشغيل المحلي للموضوع 23' })).toHaveAttribute('href', '/learn/interactive-prototype#prototype-return-local-lab');
  await input.fill('Lab #15');
  await expect(cards).toHaveCount(1);
  await expect(cards.getByRole('link', { name: 'افتح مختبر التشغيل المحلي للموضوع 15' })).toHaveAttribute('href', '/learn/dbml-dbdiagram-io#dbml-relationship-local-lab');
  await input.fill('Lab #25');
  await expect(cards).toHaveCount(1);
  await expect(cards.getByRole('link', { name: 'افتح مختبر التشغيل المحلي للموضوع 25' })).toHaveAttribute('href', '/learn/google-ai-studio#mock-data-review-local-lab');
  await input.fill('Lab #28');
  await expect(cards).toHaveCount(1);
  await expect(cards.getByRole('link', { name: 'افتح مختبر التشغيل المحلي للموضوع 28' })).toHaveAttribute('href', '/learn/stitch-mcp-integration#stitch-handoff-local-lab');
  await input.fill('Lab #29');
  await expect(cards).toHaveCount(1);
  await expect(cards.getByRole('link', { name: 'افتح مختبر التشغيل المحلي للموضوع 29' })).toHaveAttribute('href', '/learn/design-md-spec#design-contrast-local-lab');
  for (const [query, number, href] of [
    ['Lab #07', '07', '/learn/mermaid-syntax#mermaid-meaning-review-example'],
    ['تمرين ۱۰', '10', '/learn/plantuml#plantuml-role-review-example'],
  ] as const) {
    await input.fill(query);
    await expect(cards).toHaveCount(1);
    await expect(bar).toContainText('بحث برقم تمرين المصدر');
    const source = cards.getByRole('link', { name: 'افتح تمرين مصدر المخطط للموضوع ' + number });
    await expect(source).toHaveAttribute('href', href);
    await expect(source).toHaveAccessibleDescription(/ليس مختبر تشغيل برمجيًا/);
    await expect(cards.locator('[data-catalog-result$=":lab"]')).toHaveCount(0);
    await bar.getByRole('button', { name: 'نسخ رابط نتائج البحث' }).press('Enter');
    await expect(bar.getByRole('status')).toHaveText('تم نسخ رابط النتائج.');
    const sharedSource = await page.evaluate(() => navigator.clipboard.readText());
    const other = await context.newPage();
    try {
      await other.goto(sharedSource);
      await expect(other.locator('#topics [data-catalog-result$=":diagram-source"]')).toHaveAttribute('href', href);
    } finally { await other.close(); }
    await source.press('Enter');
    await expect(page).toHaveURL(href);
    await expect(page.locator('#' + href.split('#')[1])).toBeFocused();
    await page.goBack();
    await expect(source).toBeFocused();
    await searchButton.press('Enter');
    await expect(input).toHaveValue(query);
  }
  await input.fill('مختبر ٩٩');
  await expect(page.getByRole('heading', { name: 'لا يوجد موضوع بهذا الرقم في المسار الأساسي' })).toBeVisible();
  await expect(cards).toHaveCount(0);
  await input.fill('محاضرة ٢٠');
  await expect(bar).toContainText('بحث برقم محاضرة الإنتاج');
  await expect(page.locator('#production-lecture-search-result')).toHaveAttribute('href', '/learn/production/20');
  await input.fill('درس ٣٢');
  await expect(bar).toContainText('بحث برقم الدرس');
  await expect(cards.locator('h3 a')).toHaveAttribute('href', '/learn/tailwind-css-responsive');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('a lab search hidden by a filter or empty favorites can be recovered without discarding the query', async ({ page }) => {
  await page.setViewportSize({ width: 1024, height: 800 });
  await page.goto('/');
  const input = page.getByRole('searchbox', { name: 'ابحث في المواضيع' });
  await expect(input).toHaveAttribute('aria-keyshortcuts', 'Alt+/');
  const categories = page.getByRole('group', { name: 'تصفية حسب قسم الموضوع' });
  await categories.getByRole('button', { name: /المرحلة التأسيسية/ }).press('Enter');
  await input.fill('مختبر ٥٢');
  await expect(page.locator('#topics article.topic-card')).toHaveCount(0);
  await expect(page.getByText('في نتائج مطابقة، بس فلتر القسم أو نوع المحتوى مخبّيها.', { exact: false })).toBeVisible();
  await page.getByRole('button', { name: 'اعرض النتائج بدون فلتر القسم', exact: true }).press('Enter');
  const lab = page.locator('#topics [data-catalog-result="vercel-frontend-deployment:lab"]');
  await expect(lab).toBeVisible();
  await expect(input).toHaveValue('مختبر ٥٢');
  const favorites = page.getByRole('button', { name: 'عرض المفضلة', exact: true });
  await favorites.press('Enter');
  await expect(lab).toHaveCount(0);
  await page.getByRole('button', { name: 'اعرض النتائج خارج المفضلة', exact: true }).press('Enter');
  await expect(lab).toBeVisible();
  await expect(input).toHaveValue('مختبر ٥٢');
  await expect(favorites).toHaveAttribute('aria-pressed', 'false');
});
