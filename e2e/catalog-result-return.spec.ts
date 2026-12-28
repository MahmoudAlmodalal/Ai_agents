import { expect, test } from '@playwright/test';
import { LOCAL_LABS } from '../src/data/localLabs';

test('Back restores an expanded catalog at the exact lesson link without changing the URL', async ({ page, context }) => {
  await page.setViewportSize({ width: 320, height: 820 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const catalog = page.getByRole('group', { name: 'المواضيع', exact: true });
  const cards = catalog.locator('article.topic-card');
  await expect(cards).toHaveCount(9);
  await page.getByRole('button', { name: /^عرض باقي المواضيع/ }).press('Enter');
  await expect(cards).toHaveCount(58);
  const target = catalog.locator('[data-catalog-result="react-components-state:read"]');
  await target.press('Enter');
  await expect(page).toHaveURL('/learn/react-components-state');
  await page.goBack();
  await expect(page).toHaveURL('/');
  await expect(cards).toHaveCount(58);
  await expect(target).toBeFocused();
  await expect(target).toBeInViewport();
  await expect(page.getByRole('button', { name: 'طي القائمة والعودة للمواضيع التأسيسية الأولى' })).toHaveAttribute('aria-expanded', 'true');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  const separate = await context.newPage();
  try {
    await separate.goto('/');
    await expect(separate.getByRole('group', { name: 'المواضيع', exact: true }).locator('article.topic-card')).toHaveCount(9);
  } finally {
    await separate.close();
  }
});

test('Back from a filtered result keeps the query but does not put it in the URL', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 820 });
  await page.goto('/');
  const searchButton = page.getByRole('button', { name: 'البحث', exact: true });
  await expect(searchButton).toHaveAttribute('aria-keyshortcuts', 'Alt+/');
  await searchButton.press('Enter');
  const query = page.getByRole('searchbox', { name: 'ابحث في المواضيع', exact: true });
  await query.fill('درس ٣١');
  const target = page.locator('[data-catalog-result="react-components-state:title"]');
  await target.press('Enter');
  await expect(page).toHaveURL('/learn/react-components-state');
  await page.goBack();
  await expect(page).toHaveURL('/');
  await expect(target).toBeFocused();
  await expect(page.locator('#topics article.topic-card')).toHaveCount(1);
  await searchButton.press('Enter');
  await expect(query).toHaveValue('درس ٣١');
});

for (const path of [
  ['قسم', 'المرحلة التأسيسية', 'أكواد', 'اعرض النتائج بدون فلتر القسم', false, true],
  ['نوع', 'الواجهات والفرونت إند', 'مخططات', 'اعرض النتائج بدون فلتر نوع المحتوى', true, false],
  ['الاثنان', 'المرحلة التأسيسية', 'مخططات', 'اعرض نتائج البحث بدون فلتر القسم والنوع', false, false],
] as const) {
  test(`catalog recovery removes only necessary filters: ${path[0]}`, async ({ page }) => {
    const [, category, type, action, keepCategory, keepType] = path;
    await page.setViewportSize({ width: 320, height: 800 });
    await page.goto('/');
    await expect(page.getByRole('button', { name: 'البحث', exact: true })).toHaveAttribute('aria-keyshortcuts', 'Alt+/');
    const categories = page.getByRole('group', { name: 'تصفية حسب قسم الموضوع' });
    const selectedCategory = categories.getByRole('button', { name: new RegExp('^' + category) });
    const selectedType = page.getByRole('group', { name: 'تصفية حسب نوع المحتوى' }).getByRole('button', { name: type, exact: true });
    await selectedCategory.press('Enter');
    await selectedType.press('Enter');
    await page.getByRole('button', { name: 'البحث', exact: true }).press('Enter');
    const query = page.getByRole('searchbox', { name: 'ابحث في المواضيع', exact: true });
    await query.fill('درس ٣١');
    const recover = page.getByRole('button', { name: action, exact: true });
    await expect(recover).toBeVisible();
    expect((await recover.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await recover.press('Enter');
    const grid = page.getByRole('group', { name: 'المواضيع', exact: true });
    await expect(grid).toBeFocused();
    await expect(selectedCategory).toHaveAttribute('aria-pressed', String(keepCategory));
    await expect(selectedType).toHaveAttribute('aria-pressed', String(keepType));
    await expect(query).toHaveValue('درس ٣١');
    const target = grid.locator('[data-catalog-result="react-components-state:title"]');
    await target.press('Enter');
    await expect(page).toHaveURL('/learn/react-components-state');
    await page.goBack();
    await expect(page).toHaveURL('/');
    await expect(target).toBeFocused();
    await expect(selectedCategory).toHaveAttribute('aria-pressed', String(keepCategory));
    await expect(selectedType).toHaveAttribute('aria-pressed', String(keepType));
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  });
}

test('a hidden exact lesson is recoverable even when related lessons are already shown', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/');
  const open = page.getByRole('button', { name: 'البحث', exact: true });
  await expect(open).toHaveAttribute('aria-keyshortcuts', 'Alt+/');
  const category = page.getByRole('group', { name: 'تصفية حسب قسم الموضوع' }).getByRole('button', { name: /^الواجهات والفرونت إند/ });
  const type = page.getByRole('group', { name: 'تصفية حسب نوع المحتوى' }).getByRole('button', { name: 'مخططات', exact: true });
  await category.press('Enter');
  await type.press('Enter');
  await open.press('Enter');
  const input = page.getByRole('searchbox', { name: 'ابحث في المواضيع', exact: true });
  await input.fill('screen-inventory');
  const grid = page.getByRole('group', { name: 'المواضيع', exact: true });
  await expect(grid.locator('[data-catalog-result="ux-blueprint:title"]')).toBeVisible();
  const exact = grid.locator('[data-catalog-result="screen-inventory:title"]');
  await expect(exact).toHaveCount(0);
  const notice = page.getByRole('complementary', { name: 'الدرس المطابق مخفي بفلتر' });
  await expect(notice).toContainText('مخبّيه فلتر نوع المحتوى');
  const show = notice.getByRole('button', { name: 'اعرض الدرس المطابق مع إبقاء البحث', exact: true });
  expect((await show.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await show.press('Enter');
  await expect(grid).toBeFocused();
  await expect(grid.locator('article.topic-card h3 a').first()).toHaveAttribute('href', '/learn/screen-inventory');
  await expect(notice).toHaveCount(0);
  await expect(input).toHaveValue('screen-inventory');
  await expect(category).toHaveAttribute('aria-pressed', 'true');
  await expect(type).toHaveAttribute('aria-pressed', 'false');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('a filter that hides the output lesson can be removed without resetting the section or filename', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/');
  const open = page.getByRole('button', { name: 'البحث', exact: true });
  await expect(open).toHaveAttribute('aria-keyshortcuts', 'Alt+/');
  const category = page.getByRole('group', { name: 'تصفية حسب قسم الموضوع' }).getByRole('button', { name: /^الواجهات والفرونت إند/ });
  const type = page.getByRole('group', { name: 'تصفية حسب نوع المحتوى' }).getByRole('button', { name: 'مخططات', exact: true });
  await category.press('Enter');
  await type.press('Enter');
  await open.press('Enter');
  const input = page.getByRole('searchbox', { name: 'ابحث في المواضيع', exact: true });
  const query = '«docs/SCREEN_INVENTORY.MD»،';
  await input.fill(query);
  const grid = page.getByRole('group', { name: 'المواضيع', exact: true });
  await expect(grid.locator('[data-catalog-result="ux-blueprint:title"]')).toBeVisible();
  const exact = grid.locator('[data-catalog-result="screen-inventory:title"]');
  await expect(exact).toHaveCount(0);
  const notice = page.getByRole('complementary', { name: 'الدرس المطابق مخفي بفلتر' });
  await expect(notice).toContainText('من مخرجات درس');
  await expect(notice.locator('code bdi[dir="ltr"]')).toHaveText('docs/SCREEN_INVENTORY.md');
  await expect(notice).toContainText('مخبّيه فلتر نوع المحتوى');
  const show = notice.getByRole('button', { name: 'اعرض الدرس المطابق مع إبقاء البحث', exact: true });
  expect((await show.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await show.press('Enter');
  await expect(grid).toBeFocused();
  await expect(grid.locator('article.topic-card h3 a').first()).toHaveAttribute('href', '/learn/screen-inventory');
  await expect(notice).toHaveCount(0);
  await expect(input).toHaveValue(query);
  await expect(category).toHaveAttribute('aria-pressed', 'true');
  await expect(type).toHaveAttribute('aria-pressed', 'false');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('mobile no-match recovery reopens the original search without clearing it', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/');
  const searchOpener = page.getByRole('button', { name: 'البحث', exact: true });
  await expect(searchOpener).toBeEnabled();
  await searchOpener.press('Enter');
  const query = page.getByRole('searchbox', { name: 'ابحث في المواضيع', exact: true });
  await query.fill('zz-no-matching-lesson-zz');
  await query.press('Enter');
  await expect(query).toBeHidden();
  await expect(page.getByText('لم نعثر على نتائج مطابقة', { exact: true })).toBeVisible();
  const edit = page.getByRole('button', { name: 'ارجع لتعديل البحث' });
  await expect(edit).toBeVisible();
  expect((await edit.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await edit.press('Enter');
  await expect(query).toBeFocused();
  await expect(query).toHaveValue('zz-no-matching-lesson-zz');
  await expect(page).toHaveURL('/');
  await query.fill('درس ٣١');
  const match = page.locator('[data-catalog-result="react-components-state:title"]');
  await match.press('Enter');
  await expect(page).toHaveURL('/learn/react-components-state');
});

for (const hasAnotherFavorite of [true, false]) {
  test(`Back from a removed favorite focuses only what remains (another favorite ${hasAnotherFavorite})`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 820 });
    const kept = hasAnotherFavorite ? ['project-idea-mvp'] : [];
    await page.addInitScript(initial => {
      if (localStorage.getItem('engineering_guide_bookmarks') === null) {
        localStorage.setItem('engineering_guide_bookmarks', JSON.stringify(initial));
      }
    }, ['react-components-state', ...kept]);
    await page.goto('/');
    const favorites = page.getByRole('button', { name: 'عرض المفضلة', exact: true });
    // press() can target the server-rendered disabled control before hydration.
    // Wait for the same readiness visible to a keyboard user.
    await expect(favorites).toBeEnabled();
    await favorites.press('Enter');
    await expect(favorites).toHaveAttribute('aria-pressed', 'true');
    const removed = page.locator('[data-catalog-result="react-components-state:title"]');
    await expect(removed).toBeVisible();
    await removed.press('Enter');
    await expect(page).toHaveURL('/learn/react-components-state');
    const tools = page.getByRole('group', { name: 'أدوات قراءة الموضوع', exact: true });
    await tools.getByRole('button', { name: 'إزالة من المفضلة', exact: true }).press('Enter');
    await expect(tools.getByRole('button', { name: 'حفظ في المفضلة', exact: true })).toBeVisible();
    await page.goBack();
    await expect(page).toHaveURL('/');
    await expect(favorites).toHaveAttribute('aria-pressed', 'true');
    await expect(removed).toHaveCount(0);
    const destination = hasAnotherFavorite
      ? page.locator('[data-catalog-result="project-idea-mvp:title"]')
      : page.getByRole('heading', { name: 'قائمة المفضلة فارغة حالياً', exact: true });
    await expect(destination).toBeFocused();
    await expect(destination).toBeInViewport();
    expect(await page.evaluate(() => JSON.parse(localStorage.getItem('engineering_guide_bookmarks')!))).toEqual(kept);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  });
}


for (const [path, label, phrase] of [
  ['/learn#learn-stage-index', 'تصفّح الدروس حسب المرحلة', 'unmatched-private-stage-example-182'],
  ['/templates#project-drafts-file-index', 'افتح فهرس أسماء المسودات', 'docs/unmatched-private-file-example-182.md'],
]) {
  test(`Back from ${path} restores the empty search and exact shortcut locally`, async ({ page, context }) => {
    await page.setViewportSize({ width: 320, height: 820 });
    await page.goto('/');
    const searchButton = page.getByRole('button', { name: 'البحث', exact: true });
    await expect(searchButton).toHaveAttribute('aria-keyshortcuts', 'Alt+/');
    const category = page.getByRole('group', { name: 'تصفية حسب قسم الموضوع' }).getByRole('button', { name: /^الواجهات والفرونت إند/ });
    const kind = page.getByRole('group', { name: 'تصفية حسب نوع المحتوى' }).getByRole('button', { name: 'مخططات', exact: true });
    await category.press('Enter');
    await kind.press('Enter');
    await searchButton.press('Enter');
    const search = page.getByRole('searchbox', { name: 'ابحث في المواضيع', exact: true });
    await search.fill(phrase);
    const shortcut = page.getByRole('link', { name: label, exact: true });
    await expect(shortcut).toHaveAttribute('href', path);
    expect((await shortcut.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await shortcut.press('Enter');
    await expect(page).toHaveURL(path);
    await expect(page.locator(path.slice(path.indexOf('#')))).toBeFocused();
    await page.goBack();
    await expect(page).toHaveURL('/');
    await expect(shortcut).toBeFocused();
    await expect(shortcut).toBeInViewport();
    await expect(category).toHaveAttribute('aria-pressed', 'true');
    await expect(kind).toHaveAttribute('aria-pressed', 'true');
    if (!await search.isVisible()) await searchButton.press('Enter');
    await expect(search).toHaveValue(phrase);
    expect(await page.evaluate(() => JSON.stringify([history.state, { ...localStorage }, { ...sessionStorage }]))).not.toContain(phrase);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    const fresh = await context.newPage();
    try {
      await fresh.setViewportSize({ width: 320, height: 820 });
      await fresh.goto('/');
      const open = fresh.getByRole('button', { name: 'البحث', exact: true });
      await expect(open).toHaveAttribute('aria-keyshortcuts', 'Alt+/');
      await open.press('Enter');
      await expect(fresh.getByRole('searchbox', { name: 'ابحث في المواضيع', exact: true })).toHaveValue('');
    } finally {
      await fresh.close();
    }
  });
}

test('a matching favorite does not hide the exact lesson outside favorites', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.addInitScript(() => localStorage.setItem('engineering_guide_bookmarks', JSON.stringify(['ux-blueprint'])));
  await page.goto('/');
  const open = page.getByRole('button', { name: 'البحث', exact: true });
  await expect(open).toHaveAttribute('aria-keyshortcuts', 'Alt+/');
  const favorites = page.getByRole('button', { name: 'عرض المفضلة', exact: true });
  const category = page.getByRole('group', { name: 'تصفية حسب قسم الموضوع' }).getByRole('button', { name: /^الواجهات والفرونت إند/ });
  await category.press('Enter');
  await favorites.press('Enter');
  await expect(favorites).toHaveAttribute('aria-pressed', 'true');
  await expect(category).toHaveAttribute('aria-pressed', 'true');
  await open.press('Enter');
  const input = page.getByRole('searchbox', { name: 'ابحث في المواضيع', exact: true });
  await input.fill('screen-inventory');
  const grid = page.getByRole('group', { name: 'المواضيع', exact: true });
  await expect(grid.locator('[data-catalog-result="ux-blueprint:title"]')).toBeVisible();
  await expect(grid.locator('[data-catalog-result="screen-inventory:title"]')).toHaveCount(0);
  const notice = page.getByRole('complementary', { name: 'الدرس المطابق مخفي بفلتر' });
  await expect(notice).toContainText('مخبّيه عرض المفضلة فقط');
  await expect(notice).toContainText('ما بيمسح أي درس حفظته');
  const reveal = notice.getByRole('button', { name: 'اعرض الدرس المطابق مع إبقاء البحث', exact: true });
  expect((await reveal.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await reveal.press('Enter');
  await expect(grid).toBeFocused();
  await expect(grid.locator('article.topic-card h3 a').first()).toHaveAttribute('href', '/learn/screen-inventory');
  await expect(notice).toHaveCount(0);
  await expect(input).toHaveValue('screen-inventory');
  await expect(category).toHaveAttribute('aria-pressed', 'true');
  await expect(favorites).toHaveAttribute('aria-pressed', 'false');
  expect(await page.evaluate(() => localStorage.getItem('engineering_guide_bookmarks'))).toBe('["ux-blueprint"]');
  await expect(page).toHaveURL('/');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

for (const saved of [[], ['react-components-state']]) {
  test(`an exact production lecture stays reachable from favorites (${saved.length} saved)`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 820 });
    await page.addInitScript(initial => {
      if (localStorage.getItem('engineering_guide_bookmarks') === null) {
        localStorage.setItem('engineering_guide_bookmarks', JSON.stringify(initial));
      }
    }, saved);
    await page.goto('/');
    const searchButton = page.getByRole('button', { name: 'البحث', exact: true });
    await expect(searchButton).toHaveAttribute('aria-keyshortcuts', 'Alt+/');
    const favorites = page.getByRole('button', { name: 'عرض المفضلة', exact: true });
    await favorites.press('Enter');
    await searchButton.press('Enter');
    const query = page.getByRole('searchbox', { name: 'ابحث في المواضيع', exact: true });
    await query.fill('محاضرة ٢٠');
    await query.press('Enter');
    const outside = page.getByRole('complementary', { name: 'محاضرة مطابقة خارج قائمة المفضلة' });
    const lecture = outside.getByRole('link', { name: /^محاضرة 20/ });
    await expect(lecture).toBeFocused();
    await expect(lecture).toHaveAttribute('href', '/learn/production/20');
    expect((await lecture.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await expect(page.locator('#topics article.topic-card')).toHaveCount(0);
    await expect(favorites).toHaveAttribute('aria-pressed', 'true');
    await lecture.press('Enter');
    await expect(page).toHaveURL('/learn/production/20');
    await page.goBack();
    await expect(page).toHaveURL('/');
    await expect(lecture).toBeFocused();
    await expect(favorites).toHaveAttribute('aria-pressed', 'true');
    expect(await page.evaluate(() => JSON.parse(localStorage.getItem('engineering_guide_bookmarks')!))).toEqual(saved);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);

    await outside.getByRole('button', { name: 'ارجع لتعديل البحث', exact: true }).press('Enter');
    await expect(query).toBeFocused();
    await expect(query).toHaveValue('محاضرة ٢٠');
    await query.fill('درس ٢٠');
    await expect(outside).toHaveCount(0);
    await expect(favorites).toHaveAttribute('aria-pressed', 'true');
  });
}

test('leaving a search preview for the lesson or print options restores the original catalog button', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 820 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const searchButton = page.getByRole('button', { name: 'البحث', exact: true });
  await expect(searchButton).toHaveAttribute('aria-keyshortcuts', 'Alt+/');
  const category = page.getByRole('group', { name: 'تصفية حسب قسم الموضوع' }).getByRole('button', { name: /^الواجهات والفرونت إند/ });
  await category.press('Enter');
  await searchButton.press('Enter');
  const query = page.getByRole('searchbox', { name: 'ابحث في المواضيع', exact: true });
  await query.fill('درس ٣١');
  const card = page.locator('#topics article.topic-card');
  await expect(card).toHaveCount(1);
  const preview = card.getByRole('button', { name: 'معاينة سريعة' });
  const dialog = page.getByRole('dialog');
  for (const [name, path] of [
    ['قراءة الموضوع كاملاً', '/learn/react-components-state'],
    ['افتح الدرس الكامل للطباعة', '/learn/react-components-state#reader-print'],
  ]) {
    await preview.press('Enter');
    await dialog.getByRole('link', { name, exact: true }).press('Enter');
    await expect(page).toHaveURL(path);
    if (path.endsWith('#reader-print')) await expect(page.getByRole('group', { name: 'طباعة هذا الدرس' })).toBeFocused();
    await page.goBack();
    await expect(page).toHaveURL('/');
    await expect(dialog).toHaveCount(0);
    await expect(card).toHaveCount(1);
    await expect(preview).toBeFocused();
    await expect(preview).toBeInViewport();
    await expect(category).toHaveAttribute('aria-pressed', 'true');
  }
  if (!await query.isVisible()) await searchButton.press('Enter');
  await expect(query).toHaveValue('درس ٣١');
  expect(await page.evaluate(() => JSON.stringify([history.state, { ...localStorage }, { ...sessionStorage }]))).not.toContain('درس ٣١');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('favorite buttons identify their own lessons and do not switch the neighboring favorite', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 820 });
  await page.goto('/');
  const catalog = page.getByRole('group', { name: 'المواضيع', exact: true });
  const cards = catalog.locator('article.topic-card');
  const first = cards.nth(0);
  const second = cards.nth(1);
  const firstTitle = (await first.getByRole('heading', { level: 3 }).innerText()).trim();
  const secondTitle = (await second.getByRole('heading', { level: 3 }).innerText()).trim();
  expect(firstTitle).not.toBe(secondTitle);
  const firstFavorite = first.getByRole('button', { name: /المفضلة/ });
  const secondFavorite = second.getByRole('button', { name: /المفضلة/ });
  const scope = 'المفضلة بتضيف رابط الدرس لقائمتك، وما بتحفظ نسخة للقراءة بدون نت.';
  await expect(firstFavorite).toHaveAccessibleDescription(`${firstTitle} ${scope}`);
  await expect(secondFavorite).toHaveAccessibleDescription(`${secondTitle} ${scope}`);
  for (const button of [firstFavorite, secondFavorite]) {
    expect((await button.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await expect(button).toHaveAttribute('aria-pressed', 'false');
  }
  await firstFavorite.focus();
  await page.keyboard.down('Enter');
  try {
    await expect(firstFavorite).toHaveAttribute('aria-pressed', 'true');
    for (let i = 0; i < 3; i++) {
      await page.keyboard.down('Enter');
      await expect(firstFavorite).toHaveAttribute('aria-pressed', 'true');
    }
  } finally {
    await page.keyboard.up('Enter');
  }
  await firstFavorite.press('Enter');
  await expect(firstFavorite).toHaveAttribute('aria-pressed', 'false');
  await firstFavorite.press('Space');
  await expect(firstFavorite).toHaveAttribute('aria-pressed', 'true');
  await expect(firstFavorite).toBeFocused();
  await expect(firstFavorite).toHaveAccessibleDescription(`${firstTitle} ${scope}`);
  await expect(secondFavorite).toHaveAttribute('aria-pressed', 'false');
  await expect(page).toHaveURL('/');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});


test('home catalog shows only indexed lab shortcuts and returns to a searched lab card', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 820 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const catalog = page.getByRole('group', { name: 'المواضيع', exact: true });
  await page.getByRole('button', { name: /^عرض باقي المواضيع/ }).press('Enter');
  await expect(catalog.locator('article.topic-card')).toHaveCount(58);
  const links = catalog.locator('a[data-catalog-result$=":lab"]');
  await expect(links).toHaveCount(56);
  for (const lab of LOCAL_LABS) {
    const link = catalog.locator(`a[data-catalog-result="${lab.slug}:lab"]`);
    await expect(link).toHaveAttribute('href', '/learn/' + lab.slug + '#' + lab.anchor);
    await expect(link).toHaveAccessibleDescription(/لا يشغّل الكود ولا ينزّل ملفًا/);
    const box = (await link.boundingBox())!;
    expect(box.height).toBeGreaterThanOrEqual(44);
    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.x + box.width).toBeLessThanOrEqual(320);
  }
  await expect(catalog.locator('[data-catalog-result="mermaid-syntax:lab"]')).toHaveCount(0);
  const searchButton = page.getByRole('button', { name: 'البحث', exact: true });
  await expect(searchButton).toHaveAttribute('aria-keyshortcuts', 'Alt+/');
  await searchButton.press('Enter');
  const input = page.getByRole('searchbox', { name: 'ابحث في المواضيع', exact: true });
  await input.fill('مختبر ٢٩');
  await expect(catalog.locator('article.topic-card')).toHaveCount(1);
  const target = catalog.getByRole('link', { name: 'افتح مختبر التشغيل المحلي للموضوع 29', exact: true });
  await target.press('Enter');
  await expect(page).toHaveURL('/learn/design-md-spec#design-contrast-local-lab');
  const heading = page.locator('#design-contrast-local-lab');
  await expect(heading).toBeFocused();
  await expect(heading).toBeInViewport();
  expect(await page.evaluate(() => localStorage.getItem('ai-agents-reader-place-v1:design-md-spec'))).toBeNull();
  await page.goBack();
  await expect(page).toHaveURL('/');
  await expect(target).toBeFocused();
  await expect(target).toBeInViewport();
  await expect(catalog.locator('article.topic-card')).toHaveCount(1);
  await searchButton.press('Enter');
  await expect(input).toHaveValue('مختبر ٢٩');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('a visible home lab shortcut is a native link before JavaScript', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/');
    const link = page.getByRole('link', { name: 'افتح مختبر التشغيل المحلي للموضوع 06', exact: true });
    await expect(link).toHaveAttribute('href', '/learn/github-docs-collaboration#github-local-remote-lab');
    expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await link.press('Enter');
    await expect(page).toHaveURL('/learn/github-docs-collaboration#github-local-remote-lab');
    await expect(page.locator('#github-local-remote-lab')).toBeFocused();
    await expect(page.locator('#github-local-remote-lab')).toBeInViewport();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});
