import { expect, test, type Page } from '@playwright/test';

async function expectUnavailableCatalog(page: Page) {
  const header = page.locator('.site-header-sub');
  for (const name of ['البحث', 'عرض المفضلة', 'القارئ الصوتي', 'تبديل النمط']) {
    await expect(header.getByRole('button', { name, exact: true })).toBeDisabled();
  }
  // The desktop-only print action must not claim to work before handlers exist.
  await expect(header.locator('button[aria-label="طباعة كملف PDF"]')).toBeDisabled();
  const filters = page.locator('.filter-toolbar');
  for (const button of await filters.locator('button').all()) {
    await expect(button).toBeDisabled();
  }
  const cards = page.locator('#topics article.topic-card');
  await expect(cards.first()).toBeVisible();
  const cardButtons = cards.locator('button');
  expect(await cardButtons.count()).toBeGreaterThan(0);
  for (const button of await cardButtons.all()) await expect(button).toBeDisabled();
  const hero = page.locator('.home-hero-actions');
  await expect(hero.getByRole('button', { name: 'معاينة سريعة' })).toBeDisabled();
  await expect(hero.getByRole('link', { name: 'ابدأ بالموضوع الأول' })).toHaveAttribute('href', '/learn/project-idea-mvp');
  const first = cards.first();
  await expect(first.getByRole('link', { name: /قراءة الموضوع كاملاً/ })).toHaveAttribute('href', '/learn/project-idea-mvp');
  await expect(first.getByRole('link', { name: 'افتح الموضوع 01 للطباعة' })).toHaveAttribute('href', '/learn/project-idea-mvp#reader-print');
  await expect(header.getByText(/معاينات الدروس/)).toBeVisible();
  await expect(header.getByText(/البحث التفاعلي بحاجة إلى JavaScript/)).toBeVisible();
  await expect(header.getByText(/الطباعة من قائمة المتصفح/)).toBeVisible();
  const browse = header.getByRole('link', { name: 'استعرض عناوين المواضيع', exact: true });
  await expect(browse).toBeVisible();
  await browse.press('Enter');
  await expect(page).toHaveURL('/#topics');
  await expect(page.locator('#topics')).toBeFocused();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
}

test('without JavaScript the catalog offers native links instead of enabled dead header and filter actions', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/');
    await expectUnavailableCatalog(page);
    await page.locator('#topics h3 a[href="/learn/project-idea-mvp"]').press('Enter');
    await expect(page).toHaveURL('/learn/project-idea-mvp');
  } finally { await context.close(); }
});

test('under delayed JavaScript catalog controls activate only when ready and navigation remains native', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  let release = () => {};
  const gate = new Promise<void>(resolve => { release = resolve; });
  await page.route(/\/_next\/static\/chunks\/.*\.js(?:\?|$)/, async route => {
    await gate;
    await route.continue();
  });
  try {
    await page.goto('/', { waitUntil: 'commit' });
    await expectUnavailableCatalog(page);
    const header = page.locator('.site-header-sub');
    const browse = header.getByRole('link', { name: 'استعرض عناوين المواضيع', exact: true });
    await browse.focus();
    await expect(browse).toBeFocused();
    release();
    const toggle = header.getByRole('button', { name: 'البحث', exact: true });
    await expect(toggle).toBeEnabled();
    await expect(header.getByText(/البحث التفاعلي بحاجة إلى JavaScript/)).toHaveCount(0);
    await expect(browse).toBeFocused();
    await expect(browse).toBeVisible();
    await expect(header.getByText(/البحث والتصفية متاحان الآن/)).toBeVisible();
    await page.keyboard.press('Tab');
    await expect(browse).toBeHidden();
    await expect(header.getByRole('button', { name: 'القارئ الصوتي', exact: true })).toBeEnabled();
    await expect(header.locator('button[aria-label="طباعة كملف PDF"]')).toBeEnabled();
    const heroPreview = page.locator('.home-hero-actions').getByRole('button', { name: 'معاينة سريعة' });
    await expect(heroPreview).toBeEnabled();
    await heroPreview.press('Enter');
    const dialog = page.getByRole('dialog', { name: 'اختيار فكرة المشروع وتحديد MVP' });
    await expect(dialog).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(heroPreview).toBeFocused();
    const cards = page.locator('#topics article.topic-card');
    const first = cards.first();
    const cardBookmark = first.getByRole('button', { name: 'حفظ في المفضلة' });
    await expect(cardBookmark).toBeEnabled();
    await cardBookmark.press('Enter');
    const removeBookmark = first.getByRole('button', { name: 'إزالة من المفضلة' });
    await expect(removeBookmark).toBeFocused();
    await expect.poll(() => page.evaluate(() => localStorage.getItem('engineering_guide_bookmarks'))).toBe('["project-idea-mvp"]');
    await removeBookmark.press('Enter');
    await expect(cardBookmark).toBeFocused();
    await expect.poll(() => page.evaluate(() => localStorage.getItem('engineering_guide_bookmarks'))).toBe('[]');
    await expect(first.getByRole('button', { name: /الاستماع الصوتي للموضوع/ })).toBeEnabled();
    const cardPreview = first.getByRole('button', { name: 'معاينة سريعة' });
    await expect(cardPreview).toBeEnabled();
    await cardPreview.press('Enter');
    await expect(dialog).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(cardPreview).toBeFocused();
    const diagram = cards.getByRole('button', { name: /عرض المخطط البياني للموضوع/ }).first();
    await expect(diagram).toBeEnabled();
    await diagram.press('Enter');
    await expect(page.getByRole('dialog').getByRole('region', { name: 'المخطط الهندسي التفاعلي' })).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(diagram).toBeFocused();
    const favorites = header.getByRole('button', { name: 'عرض المفضلة', exact: true });
    await expect(favorites).toBeEnabled();
    await favorites.press('Enter');
    await expect(favorites).toHaveAttribute('aria-pressed', 'true');
    await favorites.press('Enter');
    await expect(favorites).toHaveAttribute('aria-pressed', 'false');
    await toggle.press('Enter');
    const search = header.getByRole('searchbox', { name: 'ابحث في المواضيع' });
    await expect(search).toBeFocused();
    await search.fill('درس ٣١');
    await expect(page.locator('#topics article.topic-card h3 a')).toHaveAttribute('href', '/learn/react-components-state');
    await search.fill('');
    const expand = page.locator('button[aria-controls="topic-category-options topic-content-type-options"]');
    await expect(expand).toHaveAccessibleName('إظهار كل الفلاتر');
    await expect(expand).toBeEnabled();
    await expand.press('Enter');
    await expect(expand).toHaveAttribute('aria-expanded', 'true');
    await expect(expand).toHaveAccessibleName('طي الفلاتر');
    const diagrams = page.getByRole('group', { name: 'تصفية حسب نوع المحتوى' }).getByRole('button', { name: 'مخططات', exact: true });
    await diagrams.press('Enter');
    await expect(diagrams).toHaveAttribute('aria-pressed', 'true');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally { release(); }
});

test('desktop catalog print remains available after activation', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.addInitScript(() => {
    window.print = () => { document.documentElement.dataset.testPrint = 'called'; };
  });
  await page.goto('/');
  const header = page.locator('.site-header-sub');
  const print = header.getByRole('button', { name: 'طباعة كملف PDF', exact: true });
  await expect(print).toBeEnabled();
  await print.press('Enter');
  await expect(page.locator('html')).toHaveAttribute('data-test-print', 'called');
  await expect(print).toBeFocused();
  await expect(header.getByRole('searchbox', { name: 'ابحث في المواضيع' })).toBeEnabled();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(1280);
});
