import { expect, test } from '@playwright/test';

for (const route of ['/', '/diagrams', '/models']) {
  test(`one main landmark and working skip link at ${route}`, async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 800 });
    await page.goto(route);
    const main = page.getByRole('main');
    await expect(main).toHaveCount(1);
    await expect(main).toHaveId('main-content');
    await expect(main.getByRole('heading', { level: 1 })).toBeVisible();
    await expect(page.getByRole('banner')).toHaveCount(1);
    await expect(page.getByRole('contentinfo')).toHaveCount(1);

    await page.keyboard.press('Tab');
    const skip = page.getByRole('link', { name: 'تخطي إلى المحتوى الرئيسي' });
    await expect(skip).toBeFocused();
    await expect(skip).toBeInViewport();
    expect((await skip.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await page.keyboard.press('Enter');
    await expect(main).toBeFocused();
    await expect(page).toHaveURL(/#main-content$/);

    await page.keyboard.press('Tab');
    expect(await page.evaluate(() => Boolean(document.activeElement?.closest('#main-content')))).toBe(true);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  });
}

test('topic filters expose selection state, a live result count and visible keyboard focus', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto('/');
  const categories = page.getByRole('group', { name: 'تصفية حسب قسم الموضوع' });
  const types = page.getByRole('group', { name: 'تصفية حسب نوع المحتوى' });
  const architecture = categories.getByRole('button', { name: /المعمارية والنمذجة/ });
  const diagrams = types.getByRole('button', { name: 'مخططات', exact: true });
  await expect(categories.getByRole('button', { name: /كافة الأقسام/ })).toHaveAttribute('aria-pressed', 'true');
  await expect(types.getByRole('button', { name: 'الكل', exact: true })).toHaveAttribute('aria-pressed', 'true');

  for (const filter of [architecture, diagrams]) {
    expect((await filter.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await expect(filter).toHaveAttribute('aria-pressed', 'false');
    await filter.focus();
    await filter.press('Enter');
    await expect(filter).toHaveAttribute('aria-pressed', 'true');
  }
  await expect(page.locator('.filter-toolbar [aria-live=polite]')).toContainText(/نتائج التصفية: [1-9][0-9]* من 58 موضوعًا/);
  const bar = page.getByRole('group', { name: 'نتائج تصفية المواضيع' });
  await expect(bar).toBeInViewport();
  await expect.poll(() => bar.evaluate((target) => {
    const toolbar = document.querySelector('.filter-toolbar');
    return target.getBoundingClientRect().top - (toolbar?.getBoundingClientRect().bottom ?? 0);
  })).toBeGreaterThanOrEqual(0);

  const favorite = categories.getByRole('button', { name: /المفضلة/ });
  const headerFavorite = page.getByRole('button', { name: 'عرض المفضلة', exact: true });
  await favorite.focus();
  await favorite.press('Enter');
  await expect(favorite).toHaveAttribute('aria-pressed', 'true');
  await expect(headerFavorite).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('.filter-toolbar [aria-live=polite]')).toContainText('المفضلة:');
  await page.getByRole('button', { name: 'مسح فلاتر المواضيع' }).click();
  await expect(favorite).toHaveAttribute('aria-pressed', 'false');
  await expect(headerFavorite).toHaveAttribute('aria-pressed', 'false');
  await expect(bar).toHaveCount(0);
});

test('the comparison table scrolls by keyboard and exposes row and column headers', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto('/models');
  const comparison = page.getByRole('region', { name: 'جدول الموديلات قابل للتمرير' });
  const table = comparison.getByRole('table', { name: /جدول المقارنة الكامل/ });
  await expect(table.getByRole('columnheader', { name: 'التكلفة' })).toBeVisible();
  await expect(table.getByRole('rowheader', { name: /Gemini 2.5 Pro/ })).toContainText('إصدار قديم');
  await comparison.focus();
  await expect(comparison).toBeFocused();
  await expect(comparison).toHaveAccessibleDescription(/حرّكه بالأسهم/);
  const initial = await comparison.evaluate((element) => element.scrollLeft);
  await comparison.press('ArrowLeft');
  await expect.poll(() => comparison.evaluate((element) => element.scrollLeft)).not.toBe(initial);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test.describe('server-rendered catalog without JavaScript', () => {
  test.use({ javaScriptEnabled: false, viewport: { width: 375, height: 812 } });

  test('the skip link reaches the lesson before the scriptless navigation menu', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    await page.goto('/learn/project-idea-mvp');
    await page.keyboard.press('Tab');
    const skip = page.getByRole('link', { name: 'تخطي إلى المحتوى الرئيسي' });
    await expect(skip).toBeFocused();
    expect((await skip.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await page.keyboard.press('Enter');
    const main = page.getByRole('main');
    await expect(main).toBeFocused();
    await expect(main.getByRole('heading', { level: 1 })).toBeInViewport();
    await page.keyboard.press('Tab');
    expect(await page.evaluate(() => Boolean(document.activeElement?.closest('#main-content')))).toBe(true);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  });

  test('the native index below the nine lessons opens with JavaScript off', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    await page.goto('/');
    const actions = page.locator('#catalog-list-actions');
    await expect(actions.getByRole('button')).toHaveCount(0);
    await actions.getByRole('link', { name: 'مسار التعلم الشامل', exact: true }).press('Enter');
    await expect(page).toHaveURL('/learn#learn-stage-index');
    await expect(page.locator('#learn-stage-index')).toBeInViewport();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  });

  test('foundational cards are visible and can open a full lesson', async ({ page }) => {
    await page.goto('/');
    const grid = page.getByRole('group', { name: 'المواضيع', exact: true });
    await expect(grid.locator('article.topic-card')).toHaveCount(9);
    const first = grid.locator('article.topic-card').first();
    await expect(first).toBeVisible();
    expect(await first.evaluate((card) => {
      for (let element: Element | null = card; element; element = element.parentElement) {
        const style = getComputedStyle(element);
        if (Number(style.opacity) === 0 || style.visibility === 'hidden') return false;
      }
      return true;
    })).toBe(true);
    const listActions = page.locator('#catalog-list-actions');
    await expect(listActions.getByRole('button')).toHaveCount(0);
    await expect(listActions.getByRole('link', { name: 'مسار التعلم الشامل', exact: true })).toHaveAttribute('href', '/learn#learn-stage-index');
    await first.getByRole('link', { name: 'قراءة الموضوع كاملاً' }).click();
    await expect(page).toHaveURL(/\/learn\/project-idea-mvp\/?$/);
    await expect(page.getByRole('heading', { level: 1 })).toContainText('اختيار فكرة المشروع وتحديد MVP');
  });
});

test('expanding and collapsing the catalog moves keyboard focus with reduced motion', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const grid = page.getByRole('group', { name: 'المواضيع', exact: true });
  const cards = grid.locator('article.topic-card');
  const expand = page.getByRole('button', { name: /عرض باقي المواضيع/ });
  await expect(expand).toHaveAttribute('aria-expanded', 'false');
  await expect(expand).toHaveAttribute('aria-controls', 'topics');
  await expect(cards).toHaveCount(9);
  await expand.press('Enter');
  await expect(cards).toHaveCount(58);
  const firstNew = cards.nth(9).getByRole('heading', { level: 3 }).getByRole('link');
  await expect(firstNew).toBeFocused();
  await expect(firstNew).toBeInViewport();
  const collapse = page.getByRole('button', { name: /طي القائمة والعودة/ });
  await expect(collapse).toHaveAttribute('aria-expanded', 'true');
  await collapse.press('Enter');
  await expect(cards).toHaveCount(9);
  await expect(grid).toBeFocused();
  await expect(cards.first()).toBeInViewport();
});

test('the list has a native stage index while hydration is delayed', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  let release!: () => void;
  const gate = new Promise<void>(resolve => { release = resolve; });
  await page.route('**/_next/static/**/*.js', async route => { await gate; await route.continue(); });
  try {
    await page.goto('/', { waitUntil: 'commit' });
    const actions = page.locator('#catalog-list-actions');
    const index = actions.getByRole('link', { name: 'مسار التعلم الشامل', exact: true });
    await expect(index).toHaveAttribute('href', '/learn#learn-stage-index');
    expect((await index.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await expect(actions.getByRole('button')).toHaveCount(0);
    await index.focus();
    release();
    const expand = actions.getByRole('button', { name: /عرض باقي المواضيع/ });
    await expect(expand).toBeVisible();
    await expect(index).toBeFocused();
    expect((await expand.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await expand.press('Enter');
    const grid = page.locator('#topics');
    await expect(grid.locator('article.topic-card')).toHaveCount(58);
    await expect(grid.locator('article.topic-card').nth(9).locator('h3 a')).toBeFocused();
    const collapse = actions.getByRole('button', { name: /طي القائمة والعودة/ });
    expect((await collapse.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await collapse.press('Enter');
    await expect(grid.locator('article.topic-card')).toHaveCount(9);
    await expect(grid).toBeFocused();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    release();
  }
});

for (const javaScriptEnabled of [true, false]) {
  test.describe(`footer index and return (scripts ${javaScriptEnabled})`, () => {
    test.use({ javaScriptEnabled, viewport: { width: 320, height: 800 }, reducedMotion: 'reduce' });
    test('both course indexes and the return-to-content link work by keyboard', async ({ page }) => {
      await page.goto('/about');
      const footer = page.getByRole('contentinfo');
      const links = footer.getByRole('link');
      for (const link of await links.all()) {
        const bounds = (await link.boundingBox())!;
        expect(bounds.height).toBeGreaterThanOrEqual(44);
        expect(bounds.width).toBeGreaterThanOrEqual(44);
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
      await footer.getByRole('link', { name: 'فهرس مواضيع التعلم (٥٨ موضوعًا)', exact: true }).press('Enter');
      await expect(page).toHaveURL('/learn#learn-stage-index');
      await expect(page.locator('#learn-stage-index')).toBeFocused();
      await expect(page.locator('#learn-stage-index')).toBeInViewport();
      await footer.getByRole('link', { name: 'فهرس محاضرات الإنتاج (١٤–٢٠)', exact: true }).press('Enter');
      await expect(page).toHaveURL('/learn/production#lectures');
      await expect(page.locator('#lectures')).toBeFocused();
      await expect(page.locator('#lectures')).toBeInViewport();
      const top = footer.getByRole('link', { name: 'العودة لبداية المحتوى', exact: true });
      await top.press('Enter');
      await expect(page).toHaveURL('/learn/production#main-content');
      const main = page.getByRole('main');
      await expect(main).toBeFocused();
      await expect(main.getByRole('heading', { level: 1 })).toBeInViewport();
      await page.keyboard.press('Tab');
      expect(await page.evaluate(() => Boolean(document.activeElement?.closest('#main-content')))).toBe(true);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    });
  });
}
