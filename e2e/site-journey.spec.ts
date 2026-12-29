import { expect, test } from '@playwright/test';

test('About shows one example from problem to acceptance evidence without calling it a test result', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto('/about');
  const overview = page.getByRole('region', { name: 'شو بتطلع بإيدك من المسار؟' });
  await expect(overview.getByRole('listitem')).toHaveCount(4);
  await expect(overview.locator('code')).toHaveText(['docs/PROJECT_CONTEXT.md', 'docs/SRS.md', 'qa-evidence.md', 'case-study.md']);
  await expect(overview.getByText('المراجعة مش موافقة.', { exact: false })).toBeVisible();
  await expect(overview.getByText('لم يُنفّذ', { exact: false })).toBeVisible();
  const start = overview.getByRole('link', { name: 'ابدأ بتحديد أول ميزة' });
  await expect(start).toHaveAttribute('href', '/learn/project-idea-mvp');
  expect((await start.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await expect(overview.getByRole('link', { name: 'تعلّم كتابة معيار القبول' })).toHaveAttribute('href', '/learn/srs');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
  await overview.getByRole('link', { name: 'شوف الحالة ومسودة الاختبار' }).press('Enter');
  await expect(page).toHaveURL('/borrowhub#borrowhub-case-calendar-limit');
  const caseHeading = page.getByRole('heading', { name: 'عند حدّ مدة الاستعارة', exact: true });
  await expect(caseHeading).toBeInViewport();
  await expect(caseHeading).toBeFocused();
});

test('About leads from one test case to a blank Demo Day worksheet without scripts', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/about');
    const handoff = page.getByRole('listitem').filter({ has: page.getByRole('link', { name: 'افتح قالب عرض الثلاث دقائق', exact: true }) });
    await expect(handoff).toContainText('تسجيل لنسخة قديمة');
    await expect(handoff).toContainText('اعرضها كخطة فحص مش نتيجة');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    const link = handoff.getByRole('link');
    expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await link.press('Enter');
    await expect(page).toHaveURL('/learn/production/20#demo-case-study-worksheet');
    const summary = page.locator('#demo-case-study-worksheet');
    await expect(summary).toBeInViewport();
    await summary.press('Enter');
    const draft = summary.locator('..');
    await expect(draft.getByRole('link', { name: 'تنزيل القالب: case-study.md' })).toBeVisible();
    await expect(draft.getByRole('textbox', { name: 'قالب Markdown' })).not.toHaveValue(/BorrowHub|١١ يومًا/);
  } finally {
    await context.close();
  }
});

test('onboarding separates local document history from optional GitHub sharing', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto('/start');
  await expect(page.getByText('وشارك فرعًا على GitHub فقط عند الحاجة وبعد الإذن.', { exact: false })).toBeVisible();
  await page.goto('/about');
  await expect(page.getByText('وليست شرطًا للحفظ.', { exact: false })).toBeVisible();
  const local = page.getByRole('link', { name: 'حفظ الوثائق محليًا', exact: true });
  await expect(local).toHaveAttribute('href', '/learn/git-project-docs');
  await expect(page.getByRole('link', { name: 'مشاركة الفرع عند الحاجة', exact: true })).toHaveAttribute('href', '/learn/github-docs-collaboration');
  await local.focus();
  await local.press('Enter');
  await expect(page).toHaveURL('/learn/git-project-docs');
});

test('reading remains usable when speech synthesis is unavailable', async ({ page }) => {
  await page.addInitScript(() => { Reflect.deleteProperty(window, 'speechSynthesis'); });
  await page.goto('/learn/project-idea-mvp');
  expect(await page.evaluate(() => 'speechSynthesis' in window)).toBe(false);
  await expect(page.getByRole('heading', { level: 1 })).toContainText('اختيار فكرة المشروع');
  await expect(page.getByRole('button', { name: 'الاستماع للمقدمة', exact: true })).toHaveCount(0);
  const nextTopic = page.getByRole('navigation', { name: 'التنقل بين المواضيع' }).getByRole('link', { name: /الموضوع التالي/ });
  await expect(nextTopic).toHaveAttribute('href', '/learn/discovery-grill-me');
  await page.getByRole('complementary').getByRole('checkbox').first().check();
  await expect(page.getByRole('complementary').getByRole('checkbox').first()).toBeChecked();
});

for (const width of [390, 768, 1024, 1366, 1440]) {
  test(`landing-to-reader journey applies approved Ai_agents identity at ${width}px`, async ({ page }) => {
    test.setTimeout(120_000);
    await page.setViewportSize({ width, height: 900 });
    await page.emulateMedia({ reducedMotion: 'reduce' });

    // 1. Landing page under Ai_agents identity
    await page.goto('/');
    await expect(page).toHaveTitle(/Ai_agents/);
    expect(await page.locator('html').getAttribute('dir')).toBe('rtl');
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `landing overflow at ${width}`).toBe(true);

    // Navigation branding & logo
    const brandLink = page.getByRole('banner').getByRole('link', { name: 'Ai_agents — الصفحة الرئيسية' });
    await expect(brandLink).toBeVisible();
    const logoImg = brandLink.locator('img');
    await expect(logoImg).toHaveAttribute('src', /\/ai-agents-mark\.svg/);

    // Hero outcomes and hierarchy
    const heroTitle = page.locator('#home-hero-title');
    await expect(heroTitle).toBeVisible();
    await expect(heroTitle).toContainText('من فكرة أولية إلى منتج برمجي');
    await expect(page.locator('.home-hero-description')).toBeVisible();

    // Start action and optional preview buttons
    const startLink = page.getByRole('link', { name: 'ابدأ بالموضوع الأول' });
    await expect(startLink).toHaveAttribute('href', '/learn/project-idea-mvp');
    const previewBtn = page.locator('.home-hero-actions').getByRole('button', { name: 'معاينة سريعة' });
    await expect(previewBtn).toBeVisible();

    // On mobile (390px), ensure touch targets meet minimum 44px
    if (width === 390) {
      const startBox = await startLink.boundingBox();
      expect(startBox).not.toBeNull();
      expect(startBox!.height).toBeGreaterThanOrEqual(44);
    }

    // Hero lesson card real Topic 01 content & LTR code output
    const lessonCard = page.locator('.home-lesson-card');
    await expect(lessonCard).toContainText('اختيار فكرة المشروع وتحديد MVP');
    const outputCode = lessonCard.locator('code[dir="ltr"]');
    await expect(outputCode).toContainText('docs/PROJECT_CONTEXT.md');

    // Footer approved identity slogan and name
    const footer = page.locator('footer[role="contentinfo"]');
    await expect(footer).toContainText('فكّر بوضوح. ابنِ بثقة.');
    await expect(footer).toContainText('Ai_agents');

    // 2. Direct full reading transition
    await startLink.click();
    await expect(page).toHaveURL(/\/learn\/project-idea-mvp\/?$/);
    await expect(page.getByRole('heading', { level: 1 })).toContainText('اختيار فكرة المشروع وتحديد MVP');
    await expect(page.locator('.learning-reader-header')).toBeVisible();
    const reading = page.locator('.learning-reader-header').getByText('وقت قراءة الشرح:', { exact: true }).locator('..');
    await expect(reading.locator('time')).toHaveAttribute('datetime', /^PT[1-9]\d*M$/);
    await expect(reading).toContainText('غير وقت التطبيق أو الاختبار');
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `reader overflow at ${width}`).toBe(true);

    // Preserved reader tools
    const toolsRegion = page.locator('[aria-label="أدوات قراءة الموضوع"]');
    await expect(toolsRegion).toBeVisible();
    await expect(toolsRegion.getByRole('button', { name: /حفظ في المفضلة|إزالة من المفضلة/ })).toBeVisible();
    await expect(toolsRegion.getByRole('button', { name: 'طباعة كملف PDF' })).toBeVisible();
    await expect(toolsRegion.getByRole('button', { name: /حفظ للمطالعة بدون إنترنت|محفوظ بدون إنترنت/ })).toBeVisible();

    // Preserved navigation & checklist
    const topicNav = page.getByRole('navigation', { name: 'التنقل بين المواضيع' });
    await expect(topicNav.getByRole('link', { name: /الموضوع التالي/ })).toHaveAttribute('href', '/learn/discovery-grill-me');
    await expect(page.getByRole('complementary').filter({ has: page.getByRole('group', { name: 'قائمة تحقق التطبيق' }) })).toContainText('قائمة تحقق التطبيق');

    // Keyboard focus on reader tool
    const bookmarkBtn = toolsRegion.getByRole('button', { name: /حفظ في المفضلة|إزالة من المفضلة/ });
    await bookmarkBtn.focus();
    await expect(bookmarkBtn).toBeFocused();

    if (width === 390) {
      await page.screenshot({ path: 'test-results/landing-reader-journey-390.png', fullPage: true });
    }
  });

  test(`entry and reference pages support reading and keyboard links at ${width}px`, async ({ page }) => {
    test.setTimeout(120_000);
    await page.setViewportSize({ width, height: 900 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    for (const route of ['/start', '/about', '/borrowhub', '/tools', '/templates', '/glossary', '/faq']) {
      const response = await page.goto(route);
      expect(response?.status(), route).toBe(200);
      await expect(page.getByRole('main')).toHaveCount(1);
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
      expect(await page.locator('html').getAttribute('dir')).toBe('rtl');
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${route} overflow at ${width}`).toBe(true);
      const link = page.getByRole('main').getByRole('link').first();
      await link.focus();
      await expect(link).toBeFocused();
      expect(await link.getAttribute('href')).not.toBe('#');
      if (width === 390) await page.screenshot({ path: `test-results/reference-${route.slice(1)}-390.png`, fullPage: true });
    }
  });
}

test('theme toggle switches cleanly between warm porcelain light theme and deep ink dark theme', async ({ page }) => {
  await page.goto('/');
  const themeBtn = page.getByRole('button', { name: 'تبديل النمط' }).first();
  await expect(themeBtn).toBeVisible();

  // Switch to dark theme
  await themeBtn.click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await expect.poll(() => page.evaluate(() => getComputedStyle(document.body).backgroundColor)).toBe('rgb(16, 22, 19)'); // #101613

  // Switch back to light theme
  await themeBtn.click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await expect.poll(() => page.evaluate(() => getComputedStyle(document.body).backgroundColor)).toBe('rgb(245, 245, 240)'); // #f5f5f0
});

test('the topic reader jumps to its applicable sections without touching saved checklist choices', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto('/learn/project-idea-mvp');
  const contents = page.getByRole('navigation', { name: 'داخل الموضوع' });
  const sectionList = contents.locator(':scope > ul');
  const sectionLinks = sectionList.getByRole('link');
  await expect(sectionLinks).toHaveCount(9);
  await expect(sectionList.getByRole('link', { name: 'راجع المتطلبات السابقة', exact: true })).toHaveAttribute('href', '#reader-prerequisites');
  await expect(sectionList.getByRole('link', { name: 'مراجع الفيديو وبدائلها', exact: true })).toHaveAttribute('href', '#reader-video-resources');
  await expect(sectionList.getByRole('link', { name: 'مصطلحات هذا الدرس' })).toHaveAttribute('href', '#reader-glossary-title');
  for (const link of await sectionLinks.all()) {
    const href = await link.getAttribute('href');
    expect(href).toMatch(/^#reader-/);
    await expect(page.locator(href!)).toHaveCount(1);
  }

  for (const [label, id] of [['فحص المفاهيم', 'reader-quiz'], ['تقييم التمرين', 'reader-rubric'], ['التنقّل بين الدروس', 'reader-neighbors']]) {
    const link = contents.getByRole('link', { name: label, exact: true });
    await link.focus();
    await link.press('Enter');
    await expect(page.locator(`#${id}`)).toBeFocused();
    await expect(page.locator(`#${id}`)).toBeInViewport();
  }

  const checklist = contents.getByRole('link', { name: 'قائمة التحقق' });
  await checklist.focus();
  await checklist.press('Enter');
  await expect(page).toHaveURL(/#reader-checklist$/);
  const heading = page.locator('#reader-checklist');
  await expect(heading).toBeFocused();
  await expect.poll(() => heading.evaluate(el => el.getBoundingClientRect().top >=
    (document.querySelector('.site-header-main')?.getBoundingClientRect().bottom ?? 0)
  )).toBe(true);
  const first = page.getByRole('group', { name: 'قائمة تحقق التطبيق' }).getByRole('checkbox').first();
  await first.check();
  await page.reload();
  await expect(first).toBeChecked();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});

test('non-diagram topics remain readable and diagram topics render and switch perspectives on demand', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/learn/project-idea-mvp');
  await expect(page.getByRole('region', { name: 'الشرح الكامل' })).toBeVisible();
  await expect(page.getByRole('region', { name: 'المخطط الهندسي التفاعلي' })).toHaveCount(0);

  await page.goto('/learn/user-flow-modeling');
  const diagram = page.getByRole('region', { name: 'المخطط الهندسي التفاعلي' });
  const svg = diagram.locator('.mermaid-zoombox svg');
  await expect(diagram.getByRole('button', { name: 'اعرض المخطط الآن' })).toBeAttached();
  await expect(svg).toHaveCount(0);
  await diagram.locator('.mermaid-viewport').scrollIntoViewIfNeeded();
  await expect(svg).toBeVisible({ timeout: 20000 });
  const initial = await svg.textContent();
  expect(initial?.trim()).toBeTruthy();

  const perspective = diagram.getByRole('button', { name: /تسلسل التفاعلات/ });
  await perspective.click();
  await expect(perspective).toHaveAttribute('aria-pressed', 'true');
  await expect.poll(() => svg.textContent(), { timeout: 15000 }).not.toBe(initial);
});

for (const nativeMenuOpen of [false, true]) {
  test(`the mobile lesson can jump to its diagram and return to contents without JavaScript (section menu open: ${nativeMenuOpen})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 390, height: 844 } });
    try {
      const page = await context.newPage();
      await page.goto('/learn/project-idea-mvp');
      await expect(page.locator('.learning-reader-header time')).toBeVisible();
      const contents = page.getByRole('navigation', { name: 'داخل الموضوع' });
      await expect(contents).toContainText('ابدأ بالشرح');
      const diagramLink = contents.getByRole('link', { name: 'المخطط التفاعلي', exact: true });
      await expect(diagramLink).toHaveCount(0);

      await page.goto('/learn/user-flow-modeling');
      if (nativeMenuOpen) {
        const header = page.getByRole('banner');
        const height = (await header.boundingBox())!.height;
        await page.getByText('تصفّح الأقسام بدون JavaScript', { exact: true }).press('Enter');
        await expect(page.getByRole('navigation', { name: 'أقسام الموقع دون JavaScript' })).toBeVisible();
        expect((await header.boundingBox())!.height).toBe(height);
      }
      await diagramLink.focus();
      await diagramLink.press('Enter');
      await expect(page).toHaveURL(/#reader-diagram$/);
      const diagram = page.getByRole('region', { name: 'المخطط الهندسي التفاعلي' });
      const heading = diagram.getByRole('heading', { name: 'المخطط الهندسي التفاعلي (Mermaid.js)', exact: true });
      await expect(heading).toBeFocused();
      await expect(heading).toBeInViewport();
      await expect.poll(() => heading.evaluate(el => el.getBoundingClientRect().top >=
        (document.querySelector('.site-header-main')?.getBoundingClientRect().bottom ?? 0)
      )).toBe(true);

      const back = diagram.getByRole('link', { name: 'الرجوع إلى فهرس الدرس' });
      await back.focus();
      await back.press('Enter');
      await expect(page).toHaveURL(/#reader-contents$/);
      await expect(contents).toBeFocused();
      await expect(contents).toBeInViewport();
      await expect.poll(() => contents.evaluate(el => el.getBoundingClientRect().top >=
        (document.querySelector('.site-header-main')?.getBoundingClientRect().bottom ?? 0)
      )).toBe(true);
      await page.keyboard.press('Tab');
      await expect(contents.getByRole('link').first()).toBeFocused();

      await page.emulateMedia({ media: 'print' });
      await expect(page.getByText('تصفّح الأقسام بدون JavaScript', { exact: true })).toBeHidden();
      await expect(contents).toBeHidden();
      await expect(page.locator('.learning-reader-header time')).toBeHidden();
      await expect(back).toBeHidden();
    } finally {
      await context.close();
    }
  });
}

test('wide lesson tables announce hidden columns and scroll by keyboard without overflowing the page', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/learn/interactive-prototype');
  const table = page.getByRole('region', { name: /^جدول: .*مصفوفة فحص الرحلات/ });
  const hint = page.getByText('أعمدة إضافية:', { exact: false }).first();
  await expect(table).toBeVisible();
  await expect(hint).toBeVisible();
  await expect(table).toHaveAccessibleDescription(/استخدم سهمَي اليمين واليسار/);
  await expect(table.getByRole('columnheader', { name: 'القاعدة المرتبطة في PRD' })).toBeVisible();
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);

  await table.focus();
  await table.press('ArrowLeft');
  await expect.poll(() => table.evaluate(el => el.scrollLeft)).toBeLessThan(0);
  await expect(table).toBeFocused();

  await page.emulateMedia({ media: 'print' });
  await expect(hint).toBeHidden();
  await expect(page.getByRole('columnheader', { name: 'القاعدة المرتبطة في PRD' })).toBeVisible();
  await page.emulateMedia({ media: 'screen' });

  await page.setViewportSize({ width: 1600, height: 960 });
  const matrix = page.locator('.table-container').filter({ has: page.getByRole('columnheader', { name: 'القاعدة المرتبطة في PRD' }) });
  await expect.poll(() => matrix.evaluate(el => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(1);
  await expect(matrix).toHaveAttribute('tabindex','-1');
  await expect(matrix).toBeFocused();
  await expect(hint).toBeHidden();
  await expect(matrix).not.toHaveAttribute('aria-describedby');
  await page.keyboard.press('Tab');
  await expect(matrix).not.toBeFocused();
  await expect(matrix).not.toHaveAttribute('tabindex');
});

test('diagram copy confirms only a real clipboard write and keeps SVG download available', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/learn/user-flow-modeling');
  const diagram = page.getByRole('region', { name: 'المخطط الهندسي التفاعلي' });
  await diagram.locator('.mermaid-viewport').scrollIntoViewIfNeeded();
  await expect(diagram.locator('.mermaid-zoombox svg')).toBeVisible({ timeout: 20000 });
  await diagram.getByRole('button', { name: 'نسخ كود Mermaid' }).click();
  await expect(diagram.getByRole('status')).toHaveText('تم نسخ كود المخطط.');
  expect((await page.evaluate(() => navigator.clipboard.readText())).trim()).not.toBe('');
  const pendingDownload = page.waitForEvent('download');
  await diagram.getByRole('button', { name: 'تنزيل كصورة SVG' }).click();
  expect((await pendingDownload).suggestedFilename()).toMatch(/architecture-diagram\.svg$/);
});

test('a blocked diagram clipboard exposes selected source without claiming success', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText: () => Promise.reject(new DOMException('Blocked in test', 'NotAllowedError')) },
    });
  });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/learn/user-flow-modeling');
  const diagram = page.getByRole('region', { name: 'المخطط الهندسي التفاعلي' });
  // Wait for the hydrated preview before testing a clipboard permission failure.
  await diagram.locator('.mermaid-viewport').scrollIntoViewIfNeeded();
  await expect(diagram.getByRole('button', { name: 'تنزيل كصورة SVG' })).toBeEnabled();
  const copy = diagram.getByRole('button', { name: 'نسخ كود Mermaid' });
  await copy.focus();
  await copy.press('Enter');
  const status = diagram.getByRole('status');
  await expect(status).toHaveText('تعذّر النسخ التلقائي. الكود محدّد لتنسخه يدويًا.');
  const source = diagram.getByRole('textbox', { name: 'كود المخطط للنسخ اليدوي' });
  await expect(source).toBeFocused();
  expect(await source.evaluate(node => {
    const field = node as HTMLTextAreaElement;
    return field.value.length > 0 && field.selectionStart === 0 && field.selectionEnd === field.value.length;
  })).toBe(true);
  const toggle = diagram.getByRole('button', { name: 'عرض / إخفاء كود Mermaid' });
  await expect(toggle).toHaveAttribute('aria-expanded', 'true');
  await toggle.click();
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  await expect(source).toHaveCount(0);
});

test('diagram perspective tools are touch-sized, explain the view, and copy its current source', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto('/learn/user-flow-modeling');
  const diagram = page.getByRole('region', { name: 'المخطط الهندسي التفاعلي' });
  const perspectives = diagram.getByRole('group', { name: 'مناظير المخطط' });
  const tools = diagram.getByRole('group', { name: 'أدوات المخطط' });
  await expect(perspectives.getByRole('button')).toHaveCount(3);
  await expect(tools.getByRole('button')).toHaveCount(7);
  for (const button of [...await perspectives.getByRole('button').all(), ...await tools.getByRole('button').all()]) {
    const bounds = await button.boundingBox();
    expect(bounds?.width).toBeGreaterThanOrEqual(44);
    expect(bounds?.height).toBeGreaterThanOrEqual(44);
  }

  await expect(diagram).toContainText('الحدود البنيوية بين المكونات');
  const toggle = tools.getByRole('button', { name: 'عرض / إخفاء كود Mermaid' });
  await toggle.click();
  const source = diagram.locator('pre');
  const original = await source.textContent();
  await perspectives.getByRole('button', { name: /تسلسل التفاعلات/ }).click();
  await expect(diagram).toContainText('تبادل الرسائل بين الفواعل والأنظمة');
  await expect(source).not.toHaveText(original!);
  await tools.getByRole('button', { name: 'نسخ كود Mermaid' }).click();
  await expect(diagram.getByRole('status')).toHaveText('تم نسخ كود المخطط.');
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(await source.textContent());
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});

test('saved page distinguishes bookmarks from downloaded lessons and guides the first save', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto('/saved');
  await expect(page.getByRole('heading', { name: 'لا توجد مواضيع محفوظة حالياً' })).toBeVisible();
  await expect(page.getByText('إضافة الدرس إلى المفضلة ما بتحفظ نسخة بدون إنترنت', { exact: false })).toBeVisible();
  await expect(page.getByText('وانتظر تأكيد اكتمال الحفظ', { exact: false })).toBeVisible();
  await expect(page.getByText('في هذا المتصفح', { exact: false }).first()).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  const firstLesson = page.getByRole('link', { name: 'ابدأ بالموضوع الأول' });
  await page.evaluate(() => {
    Object.defineProperty(navigator, 'onLine', { configurable: true, value: false });
    window.dispatchEvent(new Event('offline'));
  });
  await expect(firstLesson).toHaveCount(0);
  await page.evaluate(() => {
    Reflect.deleteProperty(navigator, 'onLine');
    window.dispatchEvent(new Event('online'));
  });
  await expect(firstLesson).toHaveAttribute('href', '/learn/project-idea-mvp#reader-save-tools');
  await firstLesson.click();
  await expect(page).toHaveURL('/learn/project-idea-mvp#reader-save-tools');
  await expect(page.getByRole('button', { name: 'حفظ للمطالعة بدون إنترنت', exact: true })).toBeVisible();
});

for (const javaScriptEnabled of [true, false]) {
  test(`About leads to the correct index for topics or production lectures (JavaScript ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto('/about');
      const scope = page.getByRole('navigation', { name: 'أي فهرس تفتح؟' });
      await expect(scope.getByRole('heading', { name: 'فهرس التعلّم · ٥٨ موضوعًا' })).toBeVisible();
      await expect(scope.getByRole('heading', { name: 'مسار الإنتاج · ٧ محاضرات' })).toBeVisible();
      await expect(scope).toContainText('رقم المحاضرة يخص مسار الإنتاج المكمّل');
      await expect(page.getByRole('main').locator('header')).toContainText('المدة الرسمية للبرنامج 40 ساعة');
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
      const topics = scope.getByRole('link', { name: 'افتح فهرس المواضيع' });
      expect((await topics.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await topics.press('Enter');
      await expect(page).toHaveURL('/learn');
      await expect(page.getByRole('main').getByRole('heading', { level: 1 })).toBeVisible();
      await page.goBack();
      const production = scope.getByRole('link', { name: 'افتح مسار الإنتاج وشوف مثال الترقيم' });
      expect((await production.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await production.press('Enter');
      await expect(page).toHaveURL('/learn/production#production-numbering');
      const distinction = page.getByRole('heading', { name: 'رقم الموضوع مش رقم المحاضرة' });
      await expect(distinction).toBeInViewport();
      await expect(page.getByRole('link', { name: 'محاضرة ٢٠: يوم العرض' })).toHaveAttribute('href', '/learn/production/20');
      await expect(page.getByRole('link', { name: 'موضوع ٢٠: جرد الشاشات' })).toHaveAttribute('href', '/learn/screen-inventory');
    } finally {
      await context.close();
    }
  });
}

test('arrow keys scroll the wide preview table instead of changing lessons', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const search = page.getByRole('button', { name: 'البحث', exact: true });
  await expect(search).toBeEnabled();
  await search.press('Enter');
  await page.getByRole('searchbox', { name: 'ابحث في المواضيع', exact: true }).fill('interactive-prototype');
  const card = page.locator('article.topic-card').filter({ has: page.locator('a[data-catalog-result="interactive-prototype:read"]') });
  const opener = card.getByRole('button', { name: 'معاينة سريعة' });
  await opener.press('Enter');
  const dialog = page.getByRole('dialog');
  const next = dialog.getByRole('button', { name: 'التالي في المسار', exact: true });
  const previous = dialog.getByRole('button', { name: 'السابق في المسار', exact: true });
  await expect(next).toBeEnabled();
  await expect(previous).toBeEnabled();
  const matrix = dialog.getByRole('region', { name: /^جدول: .*مصفوفة فحص الرحلات/ });
  await expect(matrix).toHaveAccessibleDescription(/استخدم سهمَي اليمين واليسار/);
  await expect(matrix).toHaveAttribute('data-overflow-x', '');
  await matrix.focus();
  await page.keyboard.press('ArrowLeft');
  await expect(matrix).toBeFocused();
  await expect.poll(() => matrix.evaluate(el => el.scrollLeft)).toBeLessThan(0);
  const left = await matrix.evaluate(el => el.scrollLeft);
  await page.keyboard.press('ArrowRight');
  await expect.poll(() => matrix.evaluate(el => el.scrollLeft)).toBeGreaterThan(left);
  await expect(matrix).toBeFocused();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  await dialog.focus();
  await expect(dialog).toBeFocused();
  await page.keyboard.press('ArrowLeft');
  await expect(matrix).toHaveCount(0);
  await expect(dialog).toHaveAccessibleName(/AI Coding Agent/);
});

test('the course overview separates its worked exercise from two blank project files without downloading', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    const downloads: string[] = [];
    page.on('download', file => downloads.push(file.suggestedFilename()));
    await page.goto('/about');
    const overview = page.getByRole('region', { name: 'شو بتطلع بإيدك من المسار؟' });
    await expect(overview).toContainText('روابط القوالب الفارغة منفصلة عن الأمثلة');
    const projectContext = overview.getByRole('link', { name: 'افتح مسودة سياق مشروعك' });
    expect((await projectContext.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await projectContext.press('Enter');
    await expect(page).toHaveURL('/templates#starter-project-context');
    const draft = page.locator('#starter-project-context');
    await expect(draft).toBeFocused();
    if (await draft.locator('..').getAttribute('open') === null) await draft.press('Enter');
    await expect(draft.locator('..').locator('pre')).toContainText('[اسم المشروع]');
    expect(downloads).toEqual([]);

    await page.goBack();
    const example = overview.getByRole('link', { name: 'شوف الحالة ومسودة الاختبار' });
    await expect(example).toHaveAttribute('href', '/borrowhub#borrowhub-case-calendar-limit');
    const testDraft = overview.getByRole('link', { name: 'افتح قالب دليل اختبار واحد الفارغ' });
    expect((await testDraft.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await testDraft.press('Enter');
    await expect(page).toHaveURL('/learn/production/15#qa-evidence-worksheet');
    const worksheet = page.locator('#qa-evidence-worksheet');
    await expect(worksheet).toBeFocused();
    if (await worksheet.locator('..').getAttribute('open') === null) await worksheet.press('Enter');
    const text = worksheet.locator('..').getByRole('textbox', { name: 'قالب Markdown' });
    await expect(text).toHaveValue(/الحالة: لم يُنفّذ/);
    await expect(text).not.toHaveValue(/طلب 11 يومًا/);
    expect(downloads).toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

for (const javaScriptEnabled of [true, false]) {
  test(`about shortcuts land on the learner's exact starting point (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      const routes = [
        ['ابدأ باختيار فكرة', 'start-no-idea', /شخص ومشكلة وحدة/, /لسه ما عندك فكرة/],
        ['ابدأ بمحاولة تشغيل موثّقة', 'start-existing-code-route', /محاولة تشغيل النسخة/, /لسه ما تأكّدت إنه بيشتغل/],
        ['اختَر فحصًا للميزة الشغّالة', 'start-working-route', /مش دليل إن الميزة جاهزة للنشر/, /ميزة بتشتغل على جهازك/],
        ['شوف باقي نقاط البداية للمتطلبات والتصميم', 'start-route-title', undefined, /اختَر نقطة البداية حسب مشروعك/],
      ] as const;
      for (const [label, id, description, title] of routes) {
        await page.goto('/about');
        const region = page.getByRole('navigation', { name: 'ابدأ من وضع مشروعك اليوم', exact: true });
        const link = region.getByRole('link', { name: label, exact: true });
        if (description) await expect(link).toHaveAccessibleDescription(description);
        expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
        await link.press('Enter');
        await expect(page).toHaveURL('/start#' + id);
        const destination = page.locator('#' + id);
        await expect(destination).toHaveText(title);
        await expect(destination).toBeFocused();
        await expect(destination).toBeInViewport();
      }
    } finally {
      await context.close();
    }
  });
}

test('About leads to the no-model example and then the blank evidence worksheet without scripts', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/about');
    const choice = page.getByRole('region', { name: 'هل لازم أضيف ذكاء اصطناعي للمنتج؟' });
    await expect(choice).toContainText('أثناء كتابة الكود من غير ما تضيف نموذجًا للمنتج');
    const link = choice.getByRole('link', { name: 'شوف كيف توثّق قرار الحل بدون نموذج' });
    expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    await link.press('Enter');
    await expect(page).toHaveURL('/learn/production/16#draft-no-model-decision');
    const example = page.getByRole('complementary', { name: 'مثال توثيق قرار بدون نموذج' });
    const title = example.getByRole('heading', { name: 'اخترت الحل الأبسط؟ وثّقه بنفس الملف.' });
    await expect(title).toBeInViewport();
    await expect(title).toBeFocused();
    await expect(example).toContainText('بقاء الواجب بعد إعادة التحميل: لم يُختبر');
    await page.keyboard.press('Tab');
    const worksheetLink = example.getByRole('link', { name: 'افتح قالب توثيق قرار الحل الأبسط' });
    await expect(worksheetLink).toBeFocused();
    await page.keyboard.press('Enter');
    const summary = page.locator('#ai-evaluation-worksheet');
    await expect(summary).toBeFocused();
    const worksheet = summary.locator('..');
    if (await worksheet.getAttribute('open') === null) await summary.press('Enter');
    const source = worksheet.getByRole('textbox', { name: 'قالب Markdown' });
    await expect(source).toBeVisible();
    await expect(source).not.toHaveValue(/بقاء الواجب بعد إعادة التحميل/);
  } finally {
    await context.close();
  }
});


test('planning tables with a shared section have distinct native names without extra tab stops when they fit', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/learn/frontend-architecture-planning');
  const first = page.locator('.topic-authored-html .table-container').filter({ has: page.getByRole('columnheader', { name: 'الملف المعياري', exact: true }) });
  const second = page.locator('.topic-authored-html .table-container').filter({ has: page.getByRole('columnheader', { name: 'المسار (Route)', exact: true }) });
  const firstName = /^جدول: .*شجرة المسارات.*الملف المعياري.*الوظيفة الهندسية.*جدول 1$/;
  const secondName = /^جدول: .*خريطة مسارات مشروع BorrowHub.*المسار \(Route\).*نوع الوصول.*جدول 2$/;
  await expect(first.getByRole('table')).toHaveAccessibleName(firstName);
  await expect(second.getByRole('table')).toHaveAccessibleName(secondName);
  const actual = await Promise.all([first, second].map(region => region.evaluate(el => ({
    name: el.querySelector('table')!.getAttribute('aria-label'), clientWidth: el.clientWidth, scrollWidth: el.scrollWidth,
  }))));
  expect(actual[0].name).not.toBe(actual[1].name);
  for (const table of [first, second]) {
    expect(await table.evaluate(el => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(1);
    await expect(table).not.toHaveAttribute('tabindex');
    await expect(table.locator('xpath=preceding-sibling::p[contains(@class, "authored-table-scroll-hint")][1]')).toBeHidden();
    await expect(table.getByRole('columnheader')).toHaveCount(3);
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('two overflowing Tailwind tables expose stable column-specific names and independent keyboard scroll', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/learn/tailwind-css-responsive');
  const first = page.locator('.topic-authored-html .table-container').filter({ has: page.getByRole('columnheader', { name: 'عنصر التصميم', exact: true }) });
  const second = page.locator('.topic-authored-html .table-container').filter({ has: page.getByRole('columnheader', { name: 'عرض الشاشة المستهدف', exact: true }) });
  const names = [/عنصر التصميم.*قيم توضيحية.*جدول 1$/, /عرض الشاشة المستهدف.*بادئة Tailwind.*جدول 2$/];
  for (const [index, table] of [first, second].entries()) {
    await expect(table).toHaveAttribute('data-overflow-x', '');
    await expect(table).toHaveAccessibleName(names[index]);
    await expect(table.getByRole('table')).toHaveAccessibleName(names[index]);
    await expect(table).toHaveAccessibleDescription(/استخدم سهمَي اليمين واليسار/);
    await table.focus();
    await table.press('ArrowLeft');
    await expect.poll(() => table.evaluate(el => el.scrollLeft)).toBeLessThan(0);
    await expect(table).toBeFocused();
    const left = await table.evaluate(el => el.scrollLeft);
    await table.press('ArrowRight');
    await expect.poll(() => table.evaluate(el => el.scrollLeft)).toBeGreaterThan(left);
    await expect(table).toBeFocused();
    await expect(table.getByRole('columnheader')).toHaveCount(4);
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  await page.emulateMedia({ media: 'print' });
  for (const table of [first, second]) {
    await expect(table.locator('xpath=preceding-sibling::p[contains(@class, "authored-table-scroll-hint")][1]')).toBeHidden();
    await expect(table.getByRole('table')).toBeVisible();
  }
});
