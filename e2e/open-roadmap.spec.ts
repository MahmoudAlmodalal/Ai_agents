import { test, expect } from '@playwright/test';

test('the full reader links to its exact roadmap group rather than the start of the map', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 390, height: 844 } });
  try {
    const page = await context.newPage();
    for (const [slug, number] of [
      ['project-idea-mvp', '01'],
      ['react-components-state', '11'],
      ['project-portfolio-entry', '19'],
    ]) {
      await page.goto(`/learn/${slug}`);
      const map = page.getByRole('region', { name: 'موقع الدرس في خارطة المشروع' });
      const link = map.getByRole('link', { name: `افتح المجموعة ${number} في الخارطة`, exact: true });
      await expect(link).toHaveAttribute('href', `/start#project-group-${number}`);
      await expect(map).toContainText('يحتاج اتصالًا بالإنترنت');

      await link.focus();
      await link.press('Enter');
      await expect(page).toHaveURL(new RegExp(`/start#project-group-${number}$`));
      const heading = page.locator(`#project-group-${number}`);
      await expect(heading).toBeFocused();
      await expect(heading).toBeInViewport();
      await expect(heading.locator('xpath=ancestor::article').locator(`a[href="/learn/${slug}"]`).first()).toBeVisible();
      await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
    }
  } finally {
    await context.close();
  }
});

test('readers can land on the exact lesson card without scripts, not reopen the lesson', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    for (const [slug, group] of [
      ['project-idea-mvp', '01'],
      ['react-components-state', '11'],
      ['project-portfolio-entry', '19'],
    ]) {
      await page.goto(`/learn/${slug}`);
      const map = page.getByRole('region', { name: 'موقع الدرس في خارطة المشروع' });
      const entry = map.getByRole('link', { name: 'اذهب لبطاقة هذا الدرس في الخارطة', exact: true });
      const anchor = `project-group-${group}-lesson-${slug}`;
      await expect(entry).toHaveAttribute('href', `/start#${anchor}`);
      await expect(entry).toHaveAccessibleDescription(/يحتاج اتصالًا بالإنترنت/);
      expect((await entry.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await entry.press('Enter');
      await expect(page).toHaveURL(`/start#${anchor}`);
      const cardLink = page.locator(`#${anchor}`);
      await expect(cardLink).toHaveCount(1);
      await expect(cardLink).toBeFocused();
      await expect(cardLink).toBeInViewport();
      await expect(cardLink).toHaveAttribute('href', `/learn/${slug}`);
      await expect.poll(() => cardLink.evaluate(el => el.getBoundingClientRect().top >=
        (document.querySelector('.site-header-main')?.getBoundingClientRect().bottom ?? 0)
      )).toBe(true);
      await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
      await cardLink.press('Enter');
      await expect(page).toHaveURL(`/learn/${slug}`);
    }
  } finally {
    await context.close();
  }
});

test('the project map index jumps to real groups and returns by keyboard without JavaScript', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 390, height: 844 } });
  try {
    const page = await context.newPage();
    await page.goto('/start#project-path');
    const summary = page.locator('#project-group-index');
    const index = page.getByRole('navigation', { name: 'فهرس مجموعات خارطة المشروع' });
    const groupTargets = page.locator('#project-path article header h3[id]');
    await expect(summary).toContainText('انتقل إلى مجموعة');
    await expect(index).toBeHidden();
    expect(await groupTargets.count()).toBeGreaterThan(1);

    const shortcut = page.getByRole('link', { name: 'انتقل لاختيار مجموعة من الفهرس', exact: true });
    expect((await shortcut.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await shortcut.press('Enter');
    await expect(page).toHaveURL('/start#project-group-index');
    await expect(summary).toBeFocused();
    await expect(index).toBeHidden();
    await page.keyboard.press('Enter');
    await expect(index).toBeVisible();
    await expect(index.getByRole('searchbox')).toHaveCount(0);
    await expect(index.locator('[aria-keyshortcuts]')).toHaveCount(0);
    const links = index.getByRole('link');
    await expect(links).toHaveCount(await groupTargets.count());
    for (const link of await links.all()) {
      const href = await link.getAttribute('href');
      await expect(page.locator(href!)).toHaveCount(1);
    }

    const deepLink = links.last();
    const anchor = (await deepLink.getAttribute('href'))!;
    await deepLink.focus();
    await deepLink.press('Enter');
    expect(new URL(page.url()).hash).toBe(anchor);
    const target = page.locator(anchor);
    await expect(target).toBeFocused();
    await expect(target).toBeInViewport();
    await expect.poll(() => target.evaluate(el => el.getBoundingClientRect().top >=
      (document.querySelector('.site-header-main')?.getBoundingClientRect().bottom ?? 0)
    )).toBe(true);
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);

    const back = page.getByRole('link', { name: 'الرجوع إلى فهرس المجموعات' });
    await back.focus();
    await back.press('Enter');
    await expect(page).toHaveURL(/#project-group-index$/);
    await expect(summary).toBeFocused();
    await summary.press('Enter');
    await expect(index).toBeHidden();
    await expect(target).toBeVisible();

    await page.emulateMedia({ media: 'print' });
    await expect(summary).toBeHidden();
    await expect(back).toBeHidden();
  } finally {
    await context.close();
  }
});

test.describe('Open Educational Roadmap Journey (Issue #41)', () => {
  test('clean profile opens an arbitrary late topic directly without progress locks or prerequisite blocking', async ({ page }) => {
    // This late topic belongs to Group 15 with accepted boundaries and remains directly readable.
    await page.goto('/learn/full-stack-journey-testing');

    await expect(page).toHaveURL(/\/learn\/full-stack-journey-testing\/?$/);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Testing: اختبر نجاح الواجهة وفشلها ثم تكامل المنتج');

    // These are static labels, so assert their visible copy instead of treating them as live regions.
    const availabilityBadge = page.getByText('حالة التوفر: محتوى متاح (منشور)', { exact: true });
    await expect(availabilityBadge).toBeVisible();

    const improvementBadge = page.getByText('حالة التحسين: بانتظار المراجعة التعليمية الجديدة', { exact: true });
    await expect(improvementBadge).toBeVisible();

    // The reader identifies this topic's actual group and approval state.
    await expect(page.getByText(/المجموعة 15: Frontend\/API integration and journey testing/)).toBeVisible();

    // Prerequisites remain guidance and every topic link stays open.
    await expect(page.getByText(/جميع المواضيع متاحة ويمكنك دراسة أي موضوع مباشرة/)).toBeVisible();

    // Navigation controls are active
    const navigation = page.getByRole('navigation', { name: 'التنقل بين المواضيع' });
    await expect(navigation.getByRole('link', { name: /الموضوع السابق/ })).toBeVisible();
    await expect(navigation.getByRole('link', { name: /الموضوع التالي/ })).toBeVisible();
  });

  test('Project Path on /start presents 19 approved group boundaries covering all 58 topics without locks', async ({ page }) => {
    await page.goto('/start#project-path');

    const projectPath = page.getByRole('region', { name: 'مسار مشروعك' });
    await expect(projectPath).toBeVisible();

    // 19 group articles
    const groupArticles = projectPath.getByRole('article');
    await expect(groupArticles).toHaveCount(19);

    // Group 01 and its accepted boundaries are identified in the public article content.
    const firstGroup = groupArticles.first();
    await expect(firstGroup).toContainText('المجموعة 01');
    await expect(firstGroup.getByRole('heading', { level: 3 })).toHaveText('الفكرة ونطاق النسخة الأولى (Idea and MVP)');
    await expect(firstGroup).toContainText('المجموعة الأولى — حدود معتمدة');
    await expect(firstGroup).not.toContainText('مقترح بانتظار الاعتماد');

    // Exactly 58 topic listitems within the path
    const topicItems = projectPath.getByRole('listitem');
    await expect(topicItems).toHaveCount(58);

    // Each list item has a direct topic link; none is disabled or gated.
    for (let i = 0; i < 58; i++) {
      const topicLink = topicItems.nth(i).getByRole('link').first();
      await expect(topicLink).toBeEnabled();
      await expect(topicLink).toHaveAttribute('href', /^\/learn\/[a-z0-9-]+$/);
    }

    // Every group has accepted boundaries; educational improvement remains pending.
    await expect(projectPath.getByText(/حدود معتمدة|حدود مجموعة معتمدة/, { exact: false })).toHaveCount(19);

    // Honest improvement status displayed across groups
    const pendingStatuses = projectPath.getByText('بانتظار المراجعة التعليمية الجديدة');
    expect(await pendingStatuses.count()).toBeGreaterThan(0);
  });

  test('honest statuses match across catalog card, preview modal, full reader, and roadmap', async ({ page }) => {
    await page.goto('/');

    // Catalog card for topic 1 (Learner badges)
    const firstCard = page.locator('article.topic-card').first();
    await expect(firstCard.getByText('مستوى: مبتدئ', { exact: true })).toBeVisible();
    await expect(firstCard.getByText(/وقت القراءة:/)).toBeVisible();
    await expect(firstCard.getByText('خطوة عملية', { exact: true })).toBeVisible();

    // Preview modal
    await firstCard.getByRole('button', { name: 'معاينة سريعة' }).click();
    const dialog = page.getByRole('dialog', { name: 'اختيار فكرة المشروع وتحديد MVP' });
    await expect(dialog).toBeVisible();
    await expect(dialog.getByText('حالة التوفر: محتوى متاح (منشور)', { exact: true })).toBeVisible();
    await expect(dialog.getByText('حالة التحسين: بانتظار المراجعة التعليمية الجديدة', { exact: true })).toBeVisible();
    await expect(dialog.getByText(/المجموعة الأولى: Idea and MVP/)).toBeVisible();

    // Close preview via Escape
    await page.keyboard.press('Escape');
    await expect(dialog).toHaveCount(0);

    // Full reader
    await page.goto('/learn/project-idea-mvp');
    await expect(page.getByText('حالة التوفر: محتوى متاح (منشور)', { exact: true })).toBeVisible();
    await expect(page.getByText('حالة التحسين: بانتظار المراجعة التعليمية الجديدة', { exact: true })).toBeVisible();

    // Roadmap /start#project-path
    await page.goto('/start#project-path');
    const projectPath = page.getByRole('region', { name: 'مسار مشروعك' });
    const firstPathItem = projectPath.getByRole('listitem').first();
    await expect(firstPathItem.getByRole('link').first()).toHaveAttribute('href', '/learn/project-idea-mvp');
    await expect(firstPathItem).toBeVisible();
    await expect(firstPathItem.getByText('حالة التوفر: محتوى متاح (منشور)', { exact: true })).toBeVisible();
    await expect(firstPathItem.getByText('حالة التحسين: بانتظار المراجعة التعليمية الجديدة', { exact: true })).toBeVisible();
  });

  test('keyboard navigation and focus handling work across catalog and preview', async ({ page }) => {
    await page.goto('/');
    const firstCard = page.locator('article.topic-card').first();
    const previewBtn = firstCard.getByRole('button', { name: 'معاينة سريعة' });
    // The card deliberately disables preview before hydration. Exercise the
    // keyboard action once it is available rather than dropping the keystroke.
    await expect(previewBtn).toBeEnabled();
    await previewBtn.focus();
    await expect(previewBtn).toBeFocused();
    await page.keyboard.press('Enter');

    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();
    const closeBtn = dialog.getByRole('button', { name: 'إغلاق', exact: true });
    await expect(closeBtn).toBeFocused();

    // Escape closes modal and returns focus to trigger
    await page.keyboard.press('Escape');
    await expect(dialog).toHaveCount(0);
    await expect(previewBtn).toBeFocused();
  });

  test('historical and roadmap routes redirect cleanly', async ({ page }) => {
    await page.goto('/roadmap');
    await expect(page).toHaveURL(/\/start#project-path$/);

    await page.goto('/roadmap/20');
    await expect(page).toHaveURL(/\/learn\/project-demo-day\/?$/);

    await page.goto('/roadmap/2');
    await expect(page).toHaveURL(/\/start#project-path$/);
  });

  test('mobile viewport (390px) renders without horizontal scroll overflow', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });

    // Test on /start#project-path
    await page.goto('/start#project-path');
    const noOverflowStart = await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);
    expect(noOverflowStart).toBe(true);

    // Test on homepage
    await page.goto('/');
    const noOverflowHome = await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);
    expect(noOverflowHome).toBe(true);

    // Test on full reader
    await page.goto('/learn/project-idea-mvp');
    const noOverflowReader = await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);
    expect(noOverflowReader).toBe(true);
  });
});

test('project map search finds the group containing a lesson without hiding deep links', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto('/start#project-path');
  const opener = page.locator('#project-group-index');
  const index = page.getByRole('navigation', { name: 'فهرس مجموعات خارطة المشروع' });
  const groupTargets = page.locator('#project-path article header h3[id]');
  const count = await groupTargets.count();
  expect(count).toBe(19);
  await opener.press('Enter');
  const query = index.getByRole('searchbox', { name: 'ابحث عن مجموعة في المسار' });
  const links = index.getByRole('link');
  await expect(query).toBeVisible();
  await expect(links).toHaveCount(count);
  await query.fill('درس ۰۳۱');
  await expect(links).toHaveCount(2);
  expect((await links.first().boundingBox())!.height).toBeGreaterThanOrEqual(44);

  const anchor = (await links.first().getAttribute('href'))!;
  const target = page.locator(anchor);
  const lessonResult = index.getByRole('link', { name: /^اذهب لبطاقة درس 31:/ });
  await query.focus();
  await page.keyboard.down('Enter');
  try {
    await expect(lessonResult).toBeFocused();
    await page.keyboard.down('Enter');
  } finally {
    await page.keyboard.up('Enter');
  }
  await expect(lessonResult).toBeFocused();
  await expect(page).toHaveURL('/start#project-path');
  await lessonResult.press('Escape');
  await expect(query).toBeFocused();
  await expect(query).toHaveValue('درس ۰۳۱');
  await query.press('Enter');
  await expect(lessonResult).toBeFocused();
  await page.keyboard.press('Shift+Tab');
  await expect(links.first()).toBeFocused();
  await links.first().press('Enter');
  await expect(page).toHaveURL(new RegExp(anchor + '$'));
  await expect(target).toBeFocused();
  await expect(target.locator('xpath=ancestor::article').getByRole('link', { name: /^31\./ })).toHaveAttribute('href', '/learn/react-components-state');
  await expect(groupTargets).toHaveCount(count);

  await page.getByRole('link', { name: 'الرجوع إلى فهرس المجموعات' }).press('Enter');
  await expect(query).toHaveValue('درس ۰۳۱');
  await query.fill('مجموعة ٠١');
  await expect(links).toHaveCount(1);
  await expect(links.first()).toHaveAttribute('href', '#project-group-01');
  await query.press('Enter');
  await expect(links.first()).toBeFocused();
  await links.first().press('Escape');
  await expect(query).toBeFocused();
  await query.fill('مجموعة 999');
  const noMatch=index.getByRole('status');
  await expect(noMatch).toContainText('ما لقينا مجموعة مطابقة');
  await expect(links).toHaveCount(0);
  await query.press('Enter');
  await expect(noMatch).toBeFocused();
  await noMatch.press('Escape');await expect(query).toBeFocused();await expect(query).toHaveValue('مجموعة 999');
  await expect(groupTargets).toHaveCount(count);
  await index.getByRole('button', { name: 'مسح بحث المجموعات' }).press('Enter');
  await expect(query).toBeFocused();
  await expect(links).toHaveCount(count);
  await query.fill('مجموعة ٠١');
  await query.press('Escape');
  await expect(query).toHaveValue('');
  await expect(query).toBeFocused();
  await expect(links).toHaveCount(count);
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
});

test('a bare number only suggests a lesson when that exact lesson exists and there is no matching group', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/start#project-path');
  await expect(page.locator('html')).toHaveCSS('scroll-behavior', 'auto');
  await page.locator('#project-group-index').press('Enter');
  const index = page.getByRole('navigation', { name: 'فهرس مجموعات خارطة المشروع', exact: true });
  const query = index.getByRole('searchbox', { name: 'ابحث عن مجموعة في المسار', exact: true });
  const offer = index.getByRole('button', { name: /^ابحث بصيغة/ });
  const group = index.getByRole('link');
  await query.fill('٠١');
  await expect(group).toHaveAttribute('href', '#project-group-01');
  await expect(offer).toHaveCount(0);
  await query.fill('٩٩٩');
  await expect(group).toHaveCount(0);
  await expect(offer).toHaveCount(0);
  await query.fill('مجموعة ٣١');
  await expect(group).toHaveCount(0);
  await expect(offer).toHaveCount(0);
  await query.fill('۰۳۱');
  await expect(group).toHaveCount(0);
  await expect(offer).toHaveText('ابحث بصيغة «درس ۰۳۱»');
  await expect(index.getByRole('status')).toContainText('في درس بنفس الرقم');
  await query.focus();
  await page.keyboard.down('Enter');
  try {
    await expect(offer).toBeFocused();
    await page.keyboard.down('Enter');
  } finally {
    await page.keyboard.up('Enter');
  }
  await expect(query).toHaveValue('۰۳۱');
  await expect(offer).toBeFocused();
  await expect(offer).toBeInViewport();
  await expect(page).toHaveURL('/start#project-path');
  await page.keyboard.press('Escape');
  await expect(query).toBeFocused();
  await expect(query).toHaveValue('۰۳۱');
  expect((await offer.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await page.keyboard.press('Enter');
  await expect(offer).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(query).toHaveValue('درس ۰۳۱');
  await expect(query).toBeFocused();
  await expect(page).toHaveURL('/start#project-path');
  await expect(group).toHaveCount(2);
  const href = (await group.first().getAttribute('href'))!;
  await query.press('Enter');
  await expect(index.getByRole('link', { name: /^اذهب لبطاقة درس 31:/ })).toBeFocused();
  await page.keyboard.press('Shift+Tab');
  await expect(group.first()).toBeFocused();
  await group.first().press('Enter');
  const heading = page.locator(href);
  await expect(heading).toBeFocused();
  await expect(heading.locator('xpath=ancestor::article').getByRole('link', { name: /^31\./ })).toHaveAttribute('href', '/learn/react-components-state');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('exact lesson search focuses the precise lesson card first and retains the group link', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/start#project-path');
  await page.locator('#project-group-index').press('Enter');
  const index = page.getByRole('navigation', { name: 'فهرس مجموعات خارطة المشروع', exact: true });
  const query = index.getByRole('searchbox');
  await query.fill('درس ۰۳۱');
  const openCard = index.getByRole('link', { name: /^اذهب لبطاقة درس 31:/ });
  await expect(openCard).toBeVisible();
  expect((await openCard.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  for (const value of ['درس ۰۳۱', 'درس ٣١', 'Topic 31']) {
    await query.fill(value);
    await query.press('Enter');
    await expect(openCard).toBeFocused();
    await expect(page).toHaveURL('/start#project-path');
    await page.keyboard.press('Shift+Tab');
    await expect(index.getByRole('link').first()).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(openCard).toBeFocused();
    await openCard.press('Escape');
    await expect(query).toBeFocused();
    await expect(query).toHaveValue(value);
  }
  await query.fill('درس 999');
  await expect(index.getByRole('link')).toHaveCount(0);
  await query.press('Enter');
  const noMatch=index.getByRole('status');
  await expect(noMatch).toBeFocused();
  await noMatch.press('Escape');await expect(query).toBeFocused();await expect(query).toHaveValue('درس 999');
  await query.fill('درس ۰۳۱');
  await query.press('Enter');
  await expect(openCard).toBeFocused();
  await openCard.press('Enter');
  await expect(page).toHaveURL(/#project-group-\d+-lesson-react-components-state$/);
  const target = page.locator('a[id$="-lesson-react-components-state"]');
  await expect(target).toBeFocused();
  await expect(target).toBeInViewport();
  await expect(target).toHaveAttribute('href', '/learn/react-components-state');
  expect((await target.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await expect(query).toHaveValue('درس ۰۳۱');
  await target.press('Enter');
  await expect(page).toHaveURL('/learn/react-components-state');
});

test('a bookmarked project lesson card opens without JavaScript', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/start#project-path');
    const card = page.locator('a[id$="-lesson-react-components-state"]');
    const id = await card.getAttribute('id');
    expect(id).toMatch(/^project-group-\d+-lesson-react-components-state$/);
    await page.goto('/start#' + id);
    await expect(card).toBeInViewport();
    await expect(card).toHaveAttribute('href', '/learn/react-components-state');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

for (const javaScriptEnabled of [true, false]) {
  test(`touch deep links mark only the matching map card in high contrast (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, hasTouch: true, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.emulateMedia({ forcedColors: 'active' });
      await page.goto('/learn/react-components-state');
      await page.getByRole('link', { name: 'اذهب لبطاقة هذا الدرس في الخارطة', exact: true }).tap();
      await expect(page).toHaveURL('/start#project-group-11-lesson-react-components-state');
      const title = page.locator('#project-group-11-lesson-react-components-state');
      const card = title.locator('xpath=ancestor::li[1]');
      const marker = page.getByText('هذه بطاقة الدرس المرتبطة', { exact: true }).filter({ visible: true });
      await expect(title).toBeInViewport();
      await expect(marker).toHaveCount(1);
      await expect(card.getByText('هذه بطاقة الدرس المرتبطة')).toBeVisible();
      await expect(card).toHaveCSS('outline-style', 'solid');
      await expect(card).toHaveCSS('outline-width', '2px');
      await expect(title).not.toHaveAccessibleName(/هذه بطاقة الدرس المرتبطة/);
      await page.emulateMedia({ media: 'print' });
      await expect(marker).toHaveCount(0);
      await expect(card).toHaveCSS('outline-style', 'none');
      await page.emulateMedia({ media: 'screen' });
      await expect(marker).toHaveCount(1);
      await page.goto('/start#project-group-11');
      await expect(marker).toHaveCount(0);
      await expect(card).toHaveCSS('outline-style', 'none');
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
    }
  });
}

for (const javaScriptEnabled of [true, false]) {
  test(`each project group returns to the open chooser, keeping the current search (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto('/start#project-group-10');
      const index = page.getByRole('navigation', { name: 'فهرس مجموعات خارطة المشروع' });
      const chooser = index.getByRole('heading', { name: 'اختَر مجموعة من الخارطة' });
      const groupTargets = page.locator('#project-path article header h3[id]');
      const backLinks = page.getByRole('link', { name: /^ارجع لفهرس اختيار المجموعات من المجموعة/ });
      await expect(index).toBeHidden();
      await expect(backLinks).toHaveCount(await groupTargets.count());
      const names: string[] = [];
      for (const link of await backLinks.all()) {
        await expect(link).toHaveAttribute('href', '#project-group-index-results');
        names.push((await link.getAttribute('aria-label'))!);
        expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      }
      expect(new Set(names).size).toBe(await groupTargets.count());
      const firstBack = page.locator('#project-group-10').locator('xpath=ancestor::article[1]').getByRole('link', { name: /^ارجع لفهرس/ });
      await firstBack.press('Enter');
      await expect(page).toHaveURL('/start#project-group-index-results');
      await expect(index).toBeVisible();
      await expect(chooser).toBeFocused();
      await expect(chooser).toBeInViewport();

      const search = index.getByRole('searchbox');
      const links = index.getByRole('link');
      if (javaScriptEnabled) {
        await expect(search).toBeVisible();
        await search.fill('درس ۰۳۱');
        await expect(links).toHaveCount(2);
      } else {
        await expect(search).toHaveCount(0);
        await expect(links).toHaveCount(await groupTargets.count());
      }
      const jump = links.first();
      const anchor = (await jump.getAttribute('href'))!;
      await jump.press('Enter');
      const group = page.locator(anchor);
      await expect(group).toBeFocused();
      await group.locator('xpath=ancestor::article[1]').getByRole('link', { name: /^ارجع لفهرس/ }).press('Enter');
      await expect(chooser).toBeFocused();
      await expect(chooser).toBeInViewport();
      await page.keyboard.press('Tab');
      if (javaScriptEnabled) {
        await expect(search).toBeFocused();
        await expect(search).toHaveValue('درس ۰۳۱');
        await expect(links).toHaveCount(2);
      } else {
        await expect(links.first()).toBeFocused();
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
      await page.emulateMedia({ media: 'print' });
      await expect(firstBack).toBeHidden();
      await expect(index).toBeHidden();
    } finally {
      await context.close();
    }
  });
}

test('holding Escape after returning from group matches does not clear the search', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/start#project-path');
  await page.locator('#project-group-index').press('Enter');
  const index = page.getByRole('navigation', { name: 'فهرس مجموعات خارطة المشروع' });
  const query = index.getByRole('searchbox');
  const originalUrl = page.url();
  const historyLength = await page.evaluate(() => history.length);
  async function escapeFrom(target: import('@playwright/test').Locator, expected: string) {
    await expect(target).toHaveAttribute('aria-keyshortcuts', 'Escape');
    await target.focus();
    await page.keyboard.down('Escape');
    try {
      await expect(query).toBeFocused();
      await expect(query).toHaveValue(expected);
      await page.keyboard.down('Escape');
      await expect(query).toHaveValue(expected);
    } finally {
      await page.keyboard.up('Escape');
    }
    await expect(query).toBeInViewport();
    await expect(page).toHaveURL(originalUrl);
    expect(await page.evaluate(() => history.length)).toBe(historyLength);
  }
  await query.fill('۰۳۱');
  const suggestion = index.getByRole('button', { name: /^ابحث بصيغة/ });
  await query.press('Enter');
  await expect(suggestion).toBeFocused();
  await escapeFrom(suggestion, '۰۳۱');
  await suggestion.press('Enter');
  await expect(query).toHaveValue('درس ۰۳۱');
  await expect(index.getByRole('link')).toHaveCount(2);
  await escapeFrom(index.getByRole('link').first(), 'درس ۰۳۱');
  await escapeFrom(index.getByRole('link', { name: /^اذهب لبطاقة درس 31:/ }), 'درس ۰۳۱');
  const clear = index.getByRole('button', { name: 'مسح بحث المجموعات', exact: true });
  await escapeFrom(clear, 'درس ۰۳۱');
  await query.press('Escape');
  await expect(query).toHaveValue('');
  await expect(index.getByRole('link')).toHaveCount(19);
  await query.fill('   ');
  await query.press('Escape');
  await expect(query).toHaveValue('');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});
