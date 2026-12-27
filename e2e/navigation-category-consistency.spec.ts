import { test, expect } from '@playwright/test';
import { FAQ_QUESTION_COUNT } from '../src/app/faq/faqContent';

test.describe('Navigation and Category Consistency (#29/#30/#31)', () => {
  test('Project navigation reaches the complete project lifecycle', async ({ page }) => {
    await page.setViewportSize({ width: 1366, height: 900 });
    await page.goto('/');

    const header = page.locator('header.site-header-main');
    const brandLink = header.getByRole('link', { name: 'Ai_agents — الصفحة الرئيسية' });
    await expect(brandLink).toBeVisible();
    const project = header.getByRole('link', { name: 'مشروعي', exact: true });
    await expect(project).toHaveAttribute('href','/prompts/launch');
    await project.click();
    await expect(page.locator('#launch-plan')).toBeVisible();
    await expect(page.locator('.studio-phases li').last()).toContainText('انشر وتحقّق');
  });

  test('Navbar topic links lead directly to canonical topics without redirecting to index', async ({ page }) => {
    await page.setViewportSize({ width: 1366, height: 900 });
    await page.goto('/');

    const moreButton = page.getByRole('banner').getByRole('button', { name: /عرض المزيد من أقسام Ai_agents/ });
    await moreButton.click();
    const reqLink = page.getByRole('banner').getByRole('link', { name: 'المتطلبات' });
    await expect(reqLink).toHaveAttribute('href', '/learn/discovery-grill-me');
    await reqLink.click();
    await expect(page).toHaveURL(/\/learn\/discovery-grill-me\/?$/);
    await expect(page.getByRole('heading', { level: 1 })).toContainText('استجواب الفكرة واستكشاف المتطلبات');

    await page.goto('/');
    await page.getByRole('banner').getByRole('button', { name: /عرض المزيد من أقسام Ai_agents/ }).click();
    const stitchLink = page.getByRole('banner').getByRole('link', { name: /Stitch MCP/ });
    await expect(stitchLink).toHaveAttribute('href', '/learn/stitch-mcp-integration');
    await stitchLink.click();
    await expect(page).toHaveURL(/\/learn\/stitch-mcp-integration\/?$/);
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Stitch MCP');
  });

  test('Navbar roadmap entry links directly to the project path section', async ({ page }) => {
    await page.setViewportSize({ width: 1366, height: 900 });

    for (const entry of ['/', '/about', '/start']) {
      await page.goto(entry);

      await page.getByRole('banner').getByRole('button',{name:/عرض المزيد من أقسام/}).click();
      const roadmapLink = page.getByRole('banner').getByRole('link', { name: 'خارطة تنفيذ المشروع' });
      await expect(roadmapLink).toHaveAttribute('href', '/start#project-path');
      await roadmapLink.click();

      await expect(page).toHaveURL(/\/start#project-path$/);
      await expect(page.locator('#project-path')).toBeInViewport();
    }
  });

  test('Mobile drawer roadmap entry links directly to the project path section', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/');

    await page.getByRole('button', { name: 'فتح قائمة التنقل الرئيسية' }).click();
    const roadmapLink = page.locator('#mobile-nav-drawer').getByRole('link', { name: 'خارطة تنفيذ المشروع' });
    await expect(roadmapLink).toHaveAttribute('href', '/start#project-path');
    await roadmapLink.click();

    await expect(page).toHaveURL(/\/start#project-path$/);
    await expect(page.locator('#project-path')).toBeInViewport();
  });

  test('Desktop More closes on Escape and returns focus without trapping Tab', async ({ page }) => {
    await page.setViewportSize({ width: 1366, height: 900 });
    await page.goto('/');
    const banner = page.getByRole('banner');
    const more = banner.getByRole('button', { name: 'عرض المزيد من أقسام Ai_agents' });
    await expect(more).toBeEnabled();
    await more.press('Enter');
    await expect(more).toHaveAttribute('aria-expanded', 'true');
    const first = banner.getByRole('link', { name: /مسار الإنتاج/ });
    await page.keyboard.press('Tab');
    await expect(first).toBeFocused();
    await first.press('Escape');
    await expect(more).toHaveAttribute('aria-expanded', 'false');
    await expect(more).toBeFocused();
    await expect(first).toBeHidden();
    await expect(more).toHaveAttribute('aria-controls', 'desktop-more-navigation');
    await expect(more).not.toHaveAttribute('aria-haspopup');

    await more.press('Enter');
    const last = banner.locator('#desktop-more-navigation').getByRole('link').last();
    await last.focus();
    await last.press('Tab');
    await expect(banner.getByRole('link', { name: 'ابدأ الآن', exact: true })).toBeFocused();
    await expect(more).toHaveAttribute('aria-expanded', 'false');
  });

  test('desktop and phone navigation show the same live FAQ count as the destination', async ({ page }) => {
    for (const [width, opener] of [
      [1366, 'عرض المزيد من أقسام Ai_agents'],
      [360, 'فتح قائمة التنقل الرئيسية'],
    ] as const) {
      await page.setViewportSize({ width, height: 820 });
      await page.goto('/');
      const trigger = page.getByRole('button', { name: opener, exact: true });
      await expect(trigger).toBeEnabled();
      await trigger.press('Enter');
      const navigation = width <= 360 ? page.getByRole('dialog', { name: 'قائمة التنقل الجانبية' }) : page.getByRole('banner');
      const faq = navigation.getByRole('link', { name: /الأسئلة الشائعة/ });
      await expect(faq).toContainText(`${FAQ_QUESTION_COUNT} سؤالًا`);
      await faq.press('Enter');
      await expect(page).toHaveURL('/faq');
      await expect(page.getByRole('search', { name: 'الأسئلة الشائعة' }).getByRole('status')).toContainText(`${FAQ_QUESTION_COUNT} سؤالًا`);
    }
  });

  test('Filter chips derive counts dynamically from current registry and filtering semantics', async ({ page }) => {
    await page.goto('/');

    const topicCards = page.locator('article.topic-card');
    await expect(topicCards.first()).toBeVisible();
    const previewCount = await topicCards.count();
    await page.getByRole('button', { name: /عرض باقي المواضيع/ }).click();
    await expect.poll(() => topicCards.count()).toBeGreaterThan(previewCount);
    const initialCardCount = await topicCards.count();

    // Compare chip totals to the expanded list, not the initial preview slice.
    expect(initialCardCount).toBeGreaterThan(12);
    const allChip = page.getByRole('button', { name: new RegExp(`^كافة الأقسام\\s*${initialCardCount}$`) });
    await expect(allChip).toBeVisible();

    const foundationsChip = page.getByRole('button', { name: /^المرحلة التأسيسية\s*\d+/ });
    await expect(foundationsChip).toBeVisible();
    const foundationsText = await foundationsChip.innerText();
    const foundationsCount = parseInt(foundationsText.replace(/\D+/g, ''), 10);
    expect(foundationsCount).toBeGreaterThan(3);

    // Verify category filter aligns chip count with rendered cards
    await foundationsChip.click();
    await expect(topicCards).toHaveCount(foundationsCount);

    // Reset to all topics
    await allChip.click();
    await expect(topicCards).toHaveCount(initialCardCount);

    // Apply content type filter and verify counts adjust according to filtering semantics
    const codeTypeButton = page.getByRole('button', { name: 'أكواد' });
    await codeTypeButton.click();
    await expect.poll(() => topicCards.count()).toBeLessThan(initialCardCount);

    const codeCardsCount = await topicCards.count();
    expect(codeCardsCount).toBeGreaterThan(0);
    expect(codeCardsCount).toBeLessThan(initialCardCount);

    const filteredAllChip = page.getByRole('button', { name: new RegExp(`^كافة الأقسام\\s*${codeCardsCount}$`) });
    await expect(filteredAllChip).toBeVisible();

    // Verify category chip count under code filter aligns with rendered cards
    const foundationsCodeChip = page.getByRole('button', { name: /^المرحلة التأسيسية\s*\d+/ });
    await expect(foundationsCodeChip).toBeVisible();
    const foundationsCodeText = await foundationsCodeChip.innerText();
    const foundationsCodeCount = parseInt(foundationsCodeText.replace(/\D+/g, ''), 10);
    await foundationsCodeChip.click();
    await expect(topicCards).toHaveCount(foundationsCodeCount);
  });

  test('Preserves legacy route destinations for historical links and bookmarks', async ({ page }) => {
    await page.goto('/learn/requirements-grill-me');
    await expect(page).toHaveURL(/\/#topics$/);

    await page.goto('/learn/stitch-mcp-design-md');
    await expect(page).toHaveURL(/\/#topics$/);
  });

  test('Footer contains canonical learning path and updated Full-Stack description', async ({ page }) => {
    await page.goto('/');

    const footer = page.locator('footer[role="contentinfo"]');
    await expect(footer).toContainText('منتجات Full-Stack قابلة للإنتاج والتسليم');
    await expect(footer).not.toContainText('وبناء واجهات احترافية قابلة للإنتاج');

    const learningPathLink = footer.getByRole('link', { name: 'فهرس مواضيع التعلم (٥٨ موضوعًا)' });
    await expect(learningPathLink).toHaveAttribute('href', '/learn#learn-stage-index');
  });

  test('Searching body-only term displays matching cards and aligns category filter chip counts', async ({ page }) => {
    await page.setViewportSize({ width: 1366, height: 900 });
    await page.goto('/');

    // Search for a term that exists in topic HTML body but not in metadata
    const searchInput = page.getByRole('searchbox', { name: 'ابحث في المواضيع' });
    const topicCards = page.locator('article.topic-card');
    await expect(topicCards.first()).toBeVisible();
    const previewCount = await topicCards.count();
    await page.getByRole('button', { name: /عرض باقي المواضيع/ }).click();
    await expect.poll(() => topicCards.count()).toBeGreaterThan(previewCount);
    const initialCardCount = await topicCards.count();
    await searchInput.fill('uuid');

    // Wait for matching topic cards to render
    await expect.poll(() => topicCards.count()).toBeLessThan(initialCardCount);
    await expect(topicCards.first()).toBeVisible();
    const matchedCardCount = await topicCards.count();
    expect(matchedCardCount).toBeGreaterThan(0);

    // Verify 'كافة الأقسام' chip matches the actual card count rather than claiming 0
    const allChip = page.getByRole('button', { name: new RegExp(`^كافة الأقسام\\s*${matchedCardCount}$`) });
    await expect(allChip).toBeVisible();
    expect(await topicCards.count()).toBe(matchedCardCount);
  });

  test('Favorites candidate filter derives counts exclusively from saved favorites', async ({ page }) => {
    await page.setViewportSize({ width: 1366, height: 900 });
    await page.goto('/');

    const topicCards = page.locator('article.topic-card');
    await expect(topicCards.first()).toBeVisible();

    // Bookmark the first two visible cards
    const firstBookmarkBtn = topicCards.nth(0).getByRole('button', { name: 'حفظ في المفضلة' });
    await firstBookmarkBtn.click();
    const secondBookmarkBtn = topicCards.nth(1).getByRole('button', { name: 'حفظ في المفضلة' });
    await secondBookmarkBtn.click();

    // Activate favorites filter via dedicated chip
    const favoritesChip = page.getByRole('button', { name: 'المفضلة', exact: true });
    await expect(favoritesChip).toHaveAccessibleDescription('عدد المفضلة: 2');
    await favoritesChip.click();

    // Assert only 2 cards are shown and category chips derive from favorite candidates
    await expect(topicCards).toHaveCount(2);

    const allChipFav = page.getByRole('button', { name: /^كافة الأقسام\s*2$/ });
    await expect(allChipFav).toBeVisible();

    // Verify un-favoriting updates candidate counts dynamically
    const removeFavBtn = topicCards.first().getByRole('button', { name: 'إزالة من المفضلة' });
    await removeFavBtn.click();

    await expect(topicCards).toHaveCount(1);
    const updatedAllChipFav = page.getByRole('button', { name: /^كافة الأقسام\s*1$/ });
    await expect(updatedAllChipFav).toBeVisible();
  });
});

for (const [width, name] of [[1280, 'عرض المزيد من أقسام Ai_agents'], [360, 'فتح قائمة التنقل الرئيسية']] as const) {
test(`the navigation control at ${width}px waits until its scripts load`, async ({ page }) => {
  await page.setViewportSize({ width, height: 844 });
  let releaseScripts = () => {};
  const blockedScripts = new Promise<void>(resolve => { releaseScripts = resolve; });
  await page.route(url => url.pathname.includes('/_next/static/chunks/') && url.pathname.endsWith('.js'), async route => {
    await blockedScripts;
    await route.continue();
  });
  await page.goto('/', { waitUntil: 'commit' });
  const more = page.getByRole('banner').getByRole('button', { name, exact: true });
  try {
    await expect(more).toBeVisible();
    await expect(more).toBeDisabled();
    await expect(more).toHaveAttribute('aria-expanded', 'false');
  } finally {
    releaseScripts();
  }
  await expect(more).toBeEnabled();
  await more.press('Enter');
  if (width === 360) await expect(page.getByRole('dialog', { name: 'قائمة التنقل الجانبية' })).toBeVisible();
  await expect(more).toHaveAttribute('aria-expanded', 'true');
  await page.keyboard.press('Escape');
  await expect(more).toHaveAttribute('aria-expanded', 'false');
  await expect(more).toBeFocused();
});
}

test('native sections below the header can be opened when scripting is disabled', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 360, height: 844 } });
  try {
    const page = await context.newPage();
    await page.goto('/');
    const heading = page.getByText('تصفّح الأقسام بدون JavaScript', { exact: true });
    await heading.press('Enter');
    await expect(heading).toBeFocused();
    const destinations = page.getByRole('navigation', { name: 'أقسام الموقع دون JavaScript' });
    const tools = destinations.getByRole('link', { name: 'الأدوات والتثبيت', exact: true });
    await expect(tools).toBeVisible();
    expect((await tools.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    const reading = destinations.getByRole('list', { name: 'مسار الدورة', exact: true });
    const references = destinations.getByRole('list', { name: 'الورش والمراجع', exact: true });
    await expect(reading.getByRole('link', { name: 'خارطة تنفيذ المشروع', exact: true })).toHaveAttribute('href', '/start#project-path');
    for (const [name, href] of [
      ['ورشة BorrowHub', '/borrowhub'],
      ['المحتوى المحفوظ', '/saved'],
      ['لوحة التقدم', '/dashboard'],
      ['مؤشر الموديلات', '/models'],
      ['المتطلبات', '/learn/discovery-grill-me'],
    ]) {
      const link = references.getByRole('link', { name, exact: true });
      await expect(link).toHaveAttribute('href', href);
      expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    }
    await expect(destinations.locator('a[aria-current="page"]')).toHaveAttribute('href', '/');
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
    await tools.press('Enter');
    await expect(page).toHaveURL('/tools');
  } finally {
    await context.close();
  }
});

test('model and template navigation labels match what the student can actually do', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 844 });
  await page.goto('/');
  const banner = page.getByRole('banner');
  await banner.getByRole('button', { name: 'عرض المزيد من أقسام Ai_agents' }).click();
  const more = page.locator('#desktop-more-navigation');
  const models = more.getByRole('link', { name: /مؤشر الموديلات/ });
  await expect(models).toContainText('حسب المهمة');
  await expect(models).toHaveAttribute('href', '/models');
  const templates = more.getByRole('link', { name: /الملفات والقوالب/ });
  await expect(templates).toContainText('مسودات Markdown قابلة للنسخ');
  await expect(templates).toHaveAttribute('href', '/templates');
  const footer = page.getByRole('contentinfo');
  await expect(footer.getByRole('link', { name: /مؤشر الموديلات حسب المهمة/ })).toHaveAttribute('href', '/models');
  await expect(footer.getByRole('link', { name: /القوالب المرجعية ومسودات للنسخ/ })).toHaveAttribute('href', '/templates');

  await page.setViewportSize({ width: 360, height: 844 });
  await banner.getByRole('button', { name: 'فتح قائمة التنقل الرئيسية' }).click();
  const drawer = page.getByRole('dialog');
  await expect(drawer.getByRole('link', { name: /مؤشر الموديلات/ })).toContainText('حسب المهمة');
  await expect(drawer.getByRole('link', { name: /الملفات والقوالب/ })).toContainText('مراجع ومسودات');
  await expect(drawer).not.toContainText('الأفضل الآن');
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
});

test('narrowing an open desktop navigation menu closes it and focuses the mobile opener', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/');
  const desktop = page.getByRole('button', { name: 'عرض المزيد من أقسام Ai_agents', exact: true });
  await expect(desktop).toBeEnabled();
  await desktop.press('Enter');
  const menu = page.locator('#desktop-more-navigation');
  await expect(menu).toBeVisible();
  const models = menu.getByRole('link', { name: /مؤشر الموديلات/ });
  await models.focus();
  await expect(models).toBeFocused();
  await page.setViewportSize({ width: 320, height: 800 });
  const phone = page.getByRole('button', { name: 'فتح قائمة التنقل الرئيسية', exact: true });
  await expect(phone).toBeFocused();
  await expect(phone).toHaveAttribute('aria-expanded', 'false');
  await expect(menu).toBeHidden();
  await expect(page).toHaveURL('/');
  await expect(page.locator('#main-content')).not.toHaveAttribute('inert');
  await phone.press('Enter');
  const drawer = page.getByRole('dialog', { name: 'قائمة التنقل الجانبية' });
  await expect(drawer.getByRole('button', { name: 'إغلاق القائمة' })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(phone).toBeFocused();
  await page.setViewportSize({ width: 1280, height: 800 });
  await expect(desktop).toHaveAttribute('aria-expanded', 'false');
  await expect(menu).toBeHidden();
});

for (const width of [320, 1280]) {
  test(`course navigation marks the most specific location once at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    for (const [path, current, kind] of [
      ['/learn/production/18', '/learn/production', 'location'],
      ['/learn/diagram-lab', '/learn/diagram-lab', 'page'],
      ['/learn/react-components-state', '/learn', 'location'],
      ['/start#project-path', '/start', 'page'],
    ]) {
      await page.goto(path);
      const trigger = page.getByRole('button', { name: width === 320 ? 'فتح قائمة التنقل الرئيسية' : 'عرض المزيد من أقسام Ai_agents' });
      await expect(trigger).toBeEnabled();
      await trigger.press('Enter');
      await expect(trigger).toHaveAttribute('aria-expanded', 'true');
      const menu = width === 320 ? page.locator('#mobile-nav-drawer') : page.getByRole('banner');
      const active = menu.locator('a[aria-current]:visible');
      await expect(active).toHaveCount(1);
      await expect(active).toHaveAttribute('href', current);
      await expect(active).toHaveAttribute('aria-current', kind);
    }
  });
}

test('the scriptless course navigation marks the production section for nested lessons', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/18');
    await page.getByText('تصفّح الأقسام بدون JavaScript', { exact: true }).press('Enter');
    const links = page.getByRole('navigation', { name: 'أقسام الموقع دون JavaScript' });
    await expect(links.locator('a[aria-current]')).toHaveCount(1);
    await expect(links.locator('a[aria-current="location"]')).toHaveAttribute('href', '/learn/production');
    await expect(links.locator('a[href="/learn"]')).not.toHaveAttribute('aria-current', /./);
    const discovery = links.getByRole('link', { name: 'المتطلبات', exact: true });
    await discovery.press('Enter');
    await expect(page).toHaveURL('/learn/discovery-grill-me');
    await page.getByText('تصفّح الأقسام بدون JavaScript', { exact: true }).press('Enter');
    await expect(links.locator('a[aria-current]')).toHaveCount(1);
    await expect(discovery).toHaveAttribute('aria-current', 'page');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});
