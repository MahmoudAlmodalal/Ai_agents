import { expect, test } from '@playwright/test';

for (const width of [320, 1024]) {
  test(`catalog search follows input direction while the controls stay clear (${width}px)`, async ({ page }) => {
    await page.setViewportSize({ width, height: 820 });
    await page.goto('/');
    const subheader = page.locator('.site-header-sub');
    // The advertised shortcut confirms the client search actions are ready.
    if (width === 320) {
      const open = subheader.getByRole('button', { name: 'البحث', exact: true });
      await expect(open).toHaveAttribute('aria-keyshortcuts', 'Alt+/');
      await open.press('Enter');
    }
    const search = subheader.getByRole('search', { name: 'بحث المواضيع' });
    const input = search.getByRole('searchbox', { name: 'ابحث في المواضيع' });
    if (width >= 768) await expect(input).toHaveAttribute('aria-keyshortcuts', 'Alt+/');
    await expect(input).toHaveAttribute('dir', 'auto');
    const clear = search.getByRole('button', { name: 'مسح عبارة البحث', exact: true });
    const icon = search.locator('svg').first();
    let originalClearSize: { width: number; height: number } | undefined;

    for (const [query, direction] of [['user-flow · مخطط', 'ltr'], ['مخطط · user-flow', 'rtl']] as const) {
      await input.fill(query);
      await expect(input).toHaveValue(query);
      await expect(input).toHaveCSS('direction', direction);
      await expect(input).toHaveCSS('text-align', 'start');
      await expect(search).toHaveCSS('direction', 'rtl');
      const inputBox = (await input.boundingBox())!;
      const iconBox = (await icon.boundingBox())!;
      const clearBox = (await clear.boundingBox())!;
      expect(iconBox.x).toBeGreaterThanOrEqual(inputBox.x + inputBox.width);
      expect(clearBox.x + clearBox.width).toBeLessThanOrEqual(inputBox.x);
      expect(clearBox.width).toBeGreaterThanOrEqual(44);
      expect(clearBox.height).toBeGreaterThanOrEqual(44);
      const clearSize = { width: clearBox.width, height: clearBox.height };
      if (originalClearSize) expect(clearSize).toEqual(originalClearSize);
      originalClearSize = clearSize;
      await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    }

    await clear.press('Enter');
    await expect(input).toBeFocused();
    await expect(input).toHaveValue('');
    await expect(clear).toHaveCount(0);
    await input.fill('user-flow');
    await expect(page.locator('article.topic-card h3 a[href="/learn/user-flow-modeling"]')).toBeVisible();
  });
}

test('an unmatched home query can lead to the native stage index', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/');
  const subheader = page.locator('.site-header-sub');
  const open = subheader.getByRole('button', { name: 'البحث', exact: true });
  await expect(open).toHaveAttribute('aria-keyshortcuts', 'Alt+/');
  await open.press('Enter');
  const search = subheader.getByRole('searchbox', { name: 'ابحث في المواضيع' });
  await search.fill('no-such-course-phrase-xyzzy');
  const link = page.getByRole('link', { name: 'تصفّح الدروس حسب المرحلة', exact: true });
  await expect(link).toBeVisible();
  expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await expect(search).toHaveValue('no-such-course-phrase-xyzzy');
  await link.press('Enter');
  await expect(page).toHaveURL('/learn#learn-stage-index');
  await expect(page.locator('#learn-stage-index')).toBeFocused();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('a missing Markdown filename points to the draft index without sending the query', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/');
  const subheader = page.locator('.site-header-sub');
  const open = subheader.getByRole('button', { name: 'البحث', exact: true });
  await expect(open).toHaveAttribute('aria-keyshortcuts', 'Alt+/');
  await open.press('Enter');
  const search = subheader.getByRole('searchbox', { name: 'ابحث في المواضيع' });
  const query = '`docs/not-a-course-file-xyzzy.MD`';
  await search.fill(query);
  const fileIndex = page.getByRole('link', { name: 'افتح فهرس أسماء المسودات', exact: true });
  await expect(fileIndex).toBeVisible();
  await expect(fileIndex).toHaveAttribute('href', '/templates#project-drafts-file-index');
  expect((await fileIndex.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await expect(search).toHaveValue(query);
  await fileIndex.press('Enter');
  await expect(page).toHaveURL('/templates#project-drafts-file-index');
  await expect(page.locator('#project-drafts-file-index')).toBeFocused();
  await expect(page.getByRole('list', { name: 'أسماء مسودات المشروع' }).getByRole('link')).toHaveCount(6);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('an exact lesson slug leads the catalog without hiding other matches', async ({ page }) => {
  await page.setViewportSize({ width: 1024, height: 820 });
  await page.goto('/');
  const search = page.locator('.site-header-sub').getByRole('searchbox', { name: 'ابحث في المواضيع' });
  await expect(search).toHaveAttribute('aria-keyshortcuts', 'Alt+/');
  const cards = page.locator('article.topic-card h3 a');
  await search.fill('use-case-diagram');
  await expect(cards.first()).toHaveAttribute('href', '/learn/use-case-diagram');
  await expect(cards.nth(1)).toHaveAttribute('href', '/learn/plantuml');
  await expect(page).toHaveURL('/');
  await cards.first().press('Enter');
  await expect(page).toHaveURL('/learn/use-case-diagram');
});

test('a pasted Markdown output leads to the authoring lesson, not only lessons that mention it', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 820 });
  await page.goto('/');
  const subheader = page.locator('.site-header-sub');
  const open = subheader.getByRole('button', { name: 'البحث', exact: true });
  await expect(open).toHaveAttribute('aria-keyshortcuts', 'Alt+/');
  await open.press('Enter');
  const search = subheader.getByRole('searchbox', { name: 'ابحث في المواضيع' });
  const cards = page.locator('article.topic-card');
  for (const value of ['«docs/SRS.MD»،', 'SRS.md']) {
    await search.fill(value);
    await expect(cards.first().getByRole('heading').getByRole('link')).toHaveAttribute('href', '/learn/srs');
    const match = cards.first().getByText('اسم الملف من مخرجات الدرس:', { exact: true }).locator('..');
    await expect(match.locator('bdi[dir="ltr"]')).toHaveText('docs/SRS.md');
    expect(await cards.count()).toBeGreaterThan(1);
    await expect(cards.nth(1).getByText('اسم الملف من مخرجات الدرس:', { exact: true })).toHaveCount(0);
    await expect(search).toHaveValue(value);
    await expect(page).toHaveURL('/');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  }
  await search.fill('use-case-diagram');
  await expect(cards.first().getByRole('heading').getByRole('link')).toHaveAttribute('href', '/learn/use-case-diagram');
  await expect(cards.first().getByText('اسم الملف من مخرجات الدرس:', { exact: true })).toHaveCount(0);
  await search.fill('SRS.md');
  let downloads = 0;
  page.on('download', () => downloads++);
  const outputLink = cards.first().getByRole('link', { name: 'شوف مخرجات الدرس', exact: true });
  expect((await outputLink.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await expect(outputLink).toHaveAccessibleDescription(/docs\/SRS.md/);
  await expect(outputLink).not.toHaveAttribute('download');
  await outputLink.press('Enter');
  await expect(page).toHaveURL('/learn/srs#reader-outputs');
  const outputs = page.getByRole('region', { name: 'المخرجات المطلوبة:' });
  await expect(outputs).toBeFocused();
  await expect(outputs).toBeInViewport();
  await expect(outputs.locator('#reader-output-file-docs-srs-md bdi[dir="ltr"]').filter({ hasText: /^docs\/SRS\.md$/ })).toBeVisible();
  await expect(outputs).toContainText('مش رابط لتنزيله');
  expect(downloads).toBe(0);
  await page.goBack();
  await expect(page).toHaveURL('/');
  await expect(outputLink).toBeFocused();
  await open.press('Enter');
  await expect(search).toHaveValue('SRS.md');
  await cards.first().getByRole('heading').getByRole('link').press('Enter');
  await expect(page).toHaveURL('/learn/srs');
});

test('the stable reader outputs link works without scripts', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/srs#reader-outputs');
    const outputs = page.getByRole('region', { name: 'المخرجات المطلوبة:' });
    await expect(outputs).toBeFocused();
    await expect(outputs).toBeInViewport();
    await expect(outputs).toContainText('docs/SRS.md');
    await expect(outputs.getByRole('link', { name: /docs\/SRS[.]md/ })).toHaveCount(0);
    await expect(outputs.getByRole('link', { name: 'افتح خطوات إعداد هالمخرجات' })).toHaveAttribute('href', '#reader-steps');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

for (const width of [320, 1024]) {
  test(`the production lecture result returns straight to the original search (${width}px)`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto('/');
    const header = page.locator('.site-header-sub');
    const search = header.getByRole('searchbox', { name: 'ابحث في المواضيع' });
    const target = page.locator('#production-lecture-search-result');
    if (width === 320) {
      const open = header.getByRole('button', { name: 'البحث', exact: true });
      await expect(open).toHaveAttribute('aria-keyshortcuts', 'Alt+/');
      await open.press('Enter');
    } else {
      await expect(search).toHaveAttribute('aria-keyshortcuts', 'Alt+/');
    }
    await search.fill('محاضرة ٢٠');
    await search.press('Enter');
    await expect(target).toBeFocused();
    await target.press('Enter');
    await expect(page).toHaveURL('/learn/production/20');
    await page.goBack();
    await expect(target).toBeFocused();
    const edit = page.getByRole('region', { name: 'محاضرة من مسار الإنتاج' }).getByRole('button', { name: 'ارجع لتعديل البحث', exact: true });
    expect((await edit.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await page.keyboard.press('Tab');
    await expect(edit).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(search).toBeFocused();
    await expect(search).toHaveValue('محاضرة ٢٠');
    await expect(page).toHaveURL('/');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
  });
}

for (const width of [320, 1024]) {
  test(`the learning map opens the catalog search without a preset query at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto('/learn');
    const entry = page.getByRole('link', { name: 'ابحث باسم الدرس أو المصطلح', exact: true });
    expect((await entry.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await entry.press('Enter');
    await expect(page).toHaveURL('/#catalog-topic-search');
    const header = page.locator('.site-header-sub');
    const title = header.getByRole('heading', { name: 'فهرس الموضوعات', exact: true });
    await expect(title).toBeFocused();
    await expect(title).toBeInViewport();
    const input = header.getByRole('searchbox', { name: 'ابحث في المواضيع', exact: true });
    if (width === 320) {
      await expect(input).toHaveCount(0);
      const toggle = header.getByRole('button', { name: 'البحث', exact: true });
      await expect(toggle).toBeEnabled();
      const box = (await toggle.boundingBox())!;
      expect(Math.min(box.height, box.width)).toBeGreaterThanOrEqual(44);
      await page.keyboard.press('Tab');
      await expect(toggle).toBeFocused();
      await toggle.press('Enter');
    } else {
      await expect(input).toBeEnabled();
      await page.keyboard.press('Tab');
    }
    await expect(input).toBeFocused();
    await expect(input).toHaveValue('');
    await input.fill('user-flow');
    await expect(page.locator('article.topic-card h3 a[href="/learn/user-flow-modeling"]')).toBeVisible();
    await expect(page).toHaveURL('/#catalog-topic-search');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
  });
}

test.describe('opening the catalog from the map without scripts', () => {
  test.use({ javaScriptEnabled: false, viewport: { width: 320, height: 800 } });

  test('the learning map leads to a working list of titles when search is inactive', async ({ page }) => {
    await page.goto('/learn');
    await page.getByRole('link', { name: 'ابحث باسم الدرس أو المصطلح', exact: true }).press('Enter');
    await expect(page).toHaveURL('/#catalog-topic-search');
    const header = page.locator('.site-header-sub');
    await expect(header.getByRole('heading', { name: 'فهرس الموضوعات', exact: true })).toBeFocused();
    await expect(header.getByRole('button', { name: 'البحث', exact: true })).toBeDisabled();
    await expect(header.getByText(/البحث التفاعلي بحاجة إلى JavaScript/)).toBeVisible();
    const browse = header.getByRole('link', { name: 'استعرض عناوين المواضيع', exact: true });
    expect((await browse.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await browse.press('Enter');
    await expect(page).toHaveURL('/#topics');
    const topics = page.getByRole('group', { name: 'المواضيع', exact: true });
    await expect(topics).toBeFocused();
    const topic = topics.locator('h3 a[href="/learn/project-idea-mvp"]');
    await topic.press('Enter');
    await expect(page).toHaveURL('/learn/project-idea-mvp');
  });
});

test('resizing the catalog keeps editing the focused search with the same selection', async ({ page }) => {
  await page.setViewportSize({ width: 1024, height: 820 });
  await page.goto('/');
  const desktop = page.locator('#catalog-search-desktop');
  const mobile = page.locator('#catalog-search-mobile');
  const toggle = page.locator('.site-header-sub').getByRole('button', { name: 'البحث', exact: true });
  await expect(desktop).toHaveAttribute('aria-keyshortcuts', 'Alt+/');
  await desktop.fill('user-flow');
  await desktop.evaluate((input: HTMLInputElement) => input.setSelectionRange(0, 4, 'backward'));
  await page.setViewportSize({ width: 320, height: 820 });
  await expect(toggle).toHaveAttribute('aria-expanded', 'true');
  await expect(mobile).toBeFocused();
  await expect(mobile).toHaveValue('user-flow');
  const selection = (input: HTMLInputElement) => [input.selectionStart, input.selectionEnd, input.selectionDirection];
  expect(await mobile.evaluate(selection)).toEqual([0, 4, 'backward']);
  await page.keyboard.insertText('data');
  await expect(mobile).toHaveValue('data-flow');
  await mobile.evaluate((input: HTMLInputElement) => input.setSelectionRange(5, 9, 'forward'));

  await page.setViewportSize({ width: 1024, height: 820 });
  await expect(desktop).toBeFocused();
  await expect(desktop).toHaveValue('data-flow');
  expect(await desktop.evaluate(selection)).toEqual([5, 9, 'forward']);
  await page.keyboard.insertText('model');
  await expect(desktop).toHaveValue('data-model');
  await expect(page).toHaveURL('/');
});

test('resizing with focus outside the search does not open it or move focus', async ({ page }) => {
  await page.setViewportSize({ width: 1024, height: 820 });
  await page.goto('/');
  const header = page.locator('.site-header-sub');
  const desktop = header.locator('#catalog-search-desktop');
  await expect(desktop).toHaveAttribute('aria-keyshortcuts', 'Alt+/');
  await desktop.fill('user-flow');
  const favorite = header.getByRole('button', { name: 'عرض المفضلة', exact: true });
  await favorite.focus();
  await page.setViewportSize({ width: 320, height: 820 });
  await expect(header.getByRole('button', { name: 'البحث', exact: true })).toHaveAttribute('aria-expanded', 'false');
  await expect(favorite).toBeFocused();
  await expect(header.getByRole('searchbox')).toHaveCount(0);
  await expect(desktop).toHaveValue('user-flow');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});


test('mobile search closes immediately and retains its query without an animation under reduced motion', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const header = page.locator('.site-header-sub');
  const toggle = header.getByRole('button', { name: 'البحث', exact: true });
  await expect(toggle).toHaveAttribute('aria-keyshortcuts', 'Alt+/');
  await toggle.press('Enter');
  const panel = page.locator('#mobile-topic-search');
  const input = panel.getByRole('searchbox', { name: 'ابحث في المواضيع' });
  await expect(input).toBeFocused();
  await expect(panel).toHaveCSS('animation-name', 'none');
  await input.fill('user-flow');
  await input.press('Escape');
  await expect(panel).toHaveCount(0);
  await expect(toggle).toBeFocused();
  await toggle.press('Enter');
  await expect(input).toBeFocused();
  await expect(input).toHaveValue('user-flow');
  await expect(page.locator('article.topic-card h3 a[href="/learn/user-flow-modeling"]')).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});
