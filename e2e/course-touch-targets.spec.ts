import { expect, test, type Locator } from '@playwright/test';

async function expectTouchTarget(locator: Locator) {
  await expect(locator).toBeVisible();
  // Browser geometry for a translating drawer can report 43.99998px for
  // 44px. Normalize to layout precision without hiding a real 43.71875px box.
  const layoutPx = (value: number) => Math.round(value * 64) / 64;
  const size = (await locator.boundingBox())!;
  expect(layoutPx(size.height)).toBeGreaterThanOrEqual(44);
  expect(layoutPx(size.width)).toBeGreaterThanOrEqual(44);
}

for (const width of [320, 360]) {
  test(`core navigation and model comparison keep 44px touch targets at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto('/models');
    const banner = page.getByRole('banner');
    const open = banner.getByRole('button', { name: 'فتح قائمة التنقل الرئيسية' });
    await expectTouchTarget(open);
    await expectTouchTarget(banner.getByRole('button', { name: /التحويل إلى النمط (الليلي|النهاري)/ }));
    await open.click();
    const drawer = page.getByRole('dialog', { name: 'قائمة التنقل الجانبية' });
    const close = drawer.getByRole('button', { name: 'إغلاق القائمة', exact: true });
    await expectTouchTarget(close);
    await expectTouchTarget(drawer.getByRole('link', { name: /مؤشر الموديلات/ }));
    await close.click();
    await expect(open).toBeFocused();

    const worksheet = page.getByRole('link', { name: 'انتقل لقالب المقارنة ↓' });
    await expectTouchTarget(worksheet);
    await worksheet.click();
    await expectTouchTarget(page.locator('#model-trial-template'));
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
  });
}

test('the five starter terms open their definitions and worked examples without scripts', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/start');
    const guide = page.getByRole('region', { name: 'مصطلحات بتشوفها في المسار' });
    await expect(guide.getByRole('link')).toHaveCount(5);
    for (const [label, heading, anchor, slug, exampleAnchor] of [
      ['Agent', 'AI Agent', 'term-ai-agent', 'ai-coding-agent', 'agent-scope-exercise'],
      ['Skill', 'Skill', 'term-skill', 'agent-skills', 'skill-prompt-rule-title'],
      ['MCP', 'MCP', 'mcp', 'mcp-protocol', 'mcp-folder-scope-title'],
      ['PRD', 'PRD', 'prd', 'prd-specification', 'prd-source-vs-evidence-title'],
      ['Spec Kit', 'Spec Kit', 'spec-kit', 'spec-kit-workflow', 'spec-kit-analysis-example-title'],
    ]) {
      const link = guide.getByRole('link', { name: `تعريف ${label} في القاموس`, exact: true });
      await expectTouchTarget(link);
      await link.press('Enter');
      await expect(page).toHaveURL(`/glossary#${anchor}`);
      const definition = page.getByRole('article', { name: heading, exact: true });
      await expect(definition.getByRole('heading')).toBeFocused();
      await expect(definition.getByRole('heading')).toBeInViewport();
      const topicPath = `/learn/${slug}`;
      await expect(definition.getByRole('link', { name: /اقرأ الموضوع/ })).toHaveAttribute('href', topicPath);
      const exampleLink = definition.locator(`a[href="${topicPath}#${exampleAnchor}"]`);
      await expectTouchTarget(exampleLink);
      await exampleLink.press('Enter');
      await expect(page).toHaveURL(`${topicPath}#${exampleAnchor}`);
      await expect(page.locator(`#${exampleAnchor}`)).toBeInViewport();
      await page.goBack();
      await expect(page).toHaveURL(`/glossary#${anchor}`);
      await page.goBack();
      await expect(page).toHaveURL('/start');
      await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    }
  } finally {
    await context.close();
  }
});

test.describe('start route choices without scripts', () => {
  test.use({ javaScriptEnabled: false });

  for (const width of [320, 360]) {
    test(`entry options and group navigation stay touch-sized at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 });
      await page.goto('/start');
      const choices = page.getByRole('region', { name: 'اختَر نقطة البداية حسب مشروعك' });
      const links = [
        ['ابدأ بالموضوع الأول', '/learn/project-idea-mvp'],
        ['افتح مسودة سياق المشروع', '/templates#starter-project-context'],
        ['خطّط أول مهمة للواجهة', '/learn/frontend-architecture-planning'],
        ['افتح قسم التخطيط في الجلسة التطبيقية', '/learn/stitch-to-frontend#plan'],
        ['افتح مسار الإنتاج', '/learn/production'],
        ['شوف شو بيثبت الردّ التمثيلي', '/learn/production/15#qa-proof-stubbed-response'],
        ['خارطة المشروع', '/start#project-path'],
      ] as const;
      for (const [name, target] of links) {
        const link = choices.getByRole('link', { name, exact: true });
        await expect(link).toHaveAttribute('href', target);
        await expectTouchTarget(link);
      }
      const groupIndex = page.locator('summary#project-group-index');
      await expectTouchTarget(groupIndex);
      await groupIndex.press('Enter');
      await expect(groupIndex.locator('..')).toHaveAttribute('open', '');
      const back = page.getByRole('link', { name: 'الرجوع إلى فهرس المجموعات', exact: true });
      await expectTouchTarget(back);
      await expect(back).toHaveAttribute('href', '#project-group-index');
      await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    });
  }
});

for (const width of [320, 360]) {
  test(`lesson tools stay touch-sized at ${width}px without changing reader actions`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto('/learn/project-idea-mvp');
    const tools = page.locator('[aria-label="أدوات قراءة الموضوع"]');
    for (const name of ['حفظ للمطالعة بدون إنترنت', 'حفظ في المفضلة', 'طباعة كملف PDF', 'نسخ رابط الدرس']) {
      await expectTouchTarget(tools.getByRole('button', { name, exact: true }));
    }
    const bookmark = tools.getByRole('button', { name: 'حفظ في المفضلة', exact: true });
    await expect(bookmark).toHaveAccessibleDescription(/ما بتحفظ نسخة للقراءة بدون نت/);
    await bookmark.press('Enter');
    const bookmarked = tools.getByRole('button', { name: 'إزالة من المفضلة', exact: true });
    await expect(bookmarked).toHaveAttribute('aria-pressed', 'true');
    await expect(bookmarked).toBeFocused();
    await expect(bookmarked).toHaveAccessibleDescription(/ما بتحفظ نسخة للقراءة بدون نت/);
    await expect(tools.getByRole('button', { name: 'حفظ للمطالعة بدون إنترنت', exact: true })).toBeEnabled();
    await expect(tools.getByRole('button', { name: 'إزالة النسخة المحفوظة بدون إنترنت', exact: true })).toHaveCount(0);
    const place = page.getByRole('region', { name: 'موضع الرجوع في هذا الدرس' });
    const summary = place.locator('summary');
    await expectTouchTarget(summary);
    await summary.press('Enter');
    await expectTouchTarget(place.getByRole('combobox', { name: 'القسم اللي بدك ترجع له' }));
    await expectTouchTarget(place.getByRole('button', { name: 'احفظ الموضع', exact: true }));
    await expectTouchTarget(place.getByRole('link', { name: /كيف يشتغل موضع الرجوع/ }));
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
  });
}

for (const width of [320, 768, 1024]) {
  test(`catalog audio and diagram buttons stay 44px even on wider touch screens (${width}px)`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto('/');
    const header = page.locator('.site-header-sub');
    const search = header.getByRole('searchbox', { name: 'ابحث في المواضيع' });
    if (width < 768) {
      const open = header.getByRole('button', { name: 'البحث', exact: true });
      await expect(open).toHaveAttribute('aria-keyshortcuts', 'Alt+/');
      await open.press('Enter');
    } else {
      await expect(search).toHaveAttribute('aria-keyshortcuts', 'Alt+/');
    }
    await search.fill('use-case-diagram');
    await search.press('Enter');
    const card = page.locator('article.topic-card').filter({
      has: page.locator('h3 a[href="/learn/use-case-diagram"]'),
    });
    const bookmark = card.getByRole('button', { name: 'حفظ في المفضلة' });
    const audio = card.getByRole('button', { name: /الاستماع الصوتي للموضوع/ });
    const diagram = card.getByRole('button', { name: /عرض المخطط البياني للموضوع/ });
    const print = card.getByRole('link', { name: /افتح الموضوع .* للطباعة/ });
    for (const control of [bookmark, audio, diagram, print]) {
      await expectTouchTarget(control);
      const box = (await control.boundingBox())!;
      const cardBox = (await card.boundingBox())!;
      expect(box.x).toBeGreaterThanOrEqual(cardBox.x);
      expect(box.x + box.width).toBeLessThanOrEqual(cardBox.x + cardBox.width);
    }
    await expect(card.getByRole('heading', { level: 3 })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    await expect(bookmark).toHaveAccessibleDescription(/ما بتحفظ نسخة للقراءة بدون نت/);
    await expect(bookmark).toHaveAttribute('aria-pressed', 'false');
    await bookmark.press('Enter');
    const bookmarked = card.getByRole('button', { name: 'إزالة من المفضلة', exact: true });
    await expect(bookmarked).toBeFocused();
    await expect(bookmarked).toHaveAttribute('aria-pressed', 'true');
    await expect(bookmarked).toHaveAccessibleDescription(/ما بتحفظ نسخة للقراءة بدون نت/);
    await expectTouchTarget(bookmarked);
  });
}

for (const javaScriptEnabled of [true, false]) {
  test(`lesson resource links have 44px touch targets at 320px (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto('/learn/nextjs-app-router');
      const destinations = [
        ['افتح الجلسة الكاملة', '/learn/stitch-to-frontend'],
        ['مكتبة البرومبتات', '/prompts'],
        ['دليل الأدوات', '/tools'],
      ] as const;
      const failures = [];
      const aside = page.locator('main aside').filter({ has: page.getByRole('heading', { name: 'روابط عملية', exact: true }) });
      for (const [name, href] of destinations) {
        const link = aside.getByRole('link', { name, exact: true });
        await expect(link).toHaveAttribute('href', href);
        await link.focus();
        await expect(link).toBeFocused();
        const size = (await link.boundingBox())!;
        if (size.height < 44 || size.width < 44) failures.push({ name, width: size.width, height: size.height });
      }
      expect(failures).toEqual([]);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
      await aside.getByRole('link', { name: 'افتح الجلسة الكاملة', exact: true }).press('Enter');
      await expect(page).toHaveURL('/learn/stitch-to-frontend');
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    } finally {
      await context.close();
    }
  });
}

for (const width of [360, 390, 400, 480, 768, 1024]) {
  test(`catalog utility actions retain 44px targets without covering the heading at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto('/');
    const header = page.locator('.site-header-sub');
    const actions = [
      header.getByRole('button', { name: 'عرض المفضلة', exact: true }),
      header.getByRole('button', { name: 'القارئ الصوتي', exact: true }),
      header.getByRole('button', { name: 'تبديل النمط', exact: true }),
    ];
    const print = header.getByRole('button', { name: 'طباعة كملف PDF', exact: true });
    if (width <= 390) await expect(print).toBeHidden();
    else actions.push(print);
    const searchToggle = header.getByRole('button', { name: 'البحث', exact: true });
    if (width < 768) actions.push(searchToggle);
    else actions.push(header.getByRole('link', { name: 'قاموس المصطلحات', exact: true }));
    const heading = header.getByRole('heading', { name: 'فهرس الموضوعات', exact: true });
    await expect(heading).toBeVisible();
    const headingBox = (await heading.boundingBox())!;
    const boxes = [headingBox];
    for (const action of actions) {
      await expectTouchTarget(action);
      const box = (await action.boundingBox())!;
      expect(box.x).toBeGreaterThanOrEqual(0);
      expect(box.x + box.width).toBeLessThanOrEqual(width + 0.1);
      for (const previous of boxes) {
        // The responsive header intentionally wraps onto multiple rows at
        // intermediate widths. Shared horizontal space is safe when the
        // rectangles are vertically separated; reject actual 2D overlap.
        const separatedX = box.x >= previous.x + previous.width - 0.1 || previous.x >= box.x + box.width - 0.1;
        const separatedY = box.y >= previous.y + previous.height - 0.1 || previous.y >= box.y + box.height - 0.1;
        expect(separatedX || separatedY, JSON.stringify({box, previous})).toBe(true);
      }
      boxes.push(box);
    }
    if (width < 768) {
      const headingLayout = await heading.evaluate(node => {
        const range = document.createRange();
        range.selectNodeContents(node);
        const bounds = node.getBoundingClientRect();
        const textBounds = range.getBoundingClientRect();
        return { width: node.clientWidth, scrollWidth: node.scrollWidth, height: node.clientHeight, scrollHeight: node.scrollHeight,
          clippedHorizontally: textBounds.left < bounds.left - 1 || textBounds.right > bounds.right + 1 };
      });
      expect(headingLayout.clippedHorizontally, JSON.stringify(headingLayout)).toBe(false);
      await expect(searchToggle).toBeEnabled();
      await searchToggle.press('Enter');
      const input = header.getByRole('searchbox', { name: 'ابحث في المواضيع' });
      await expect(input).toBeFocused();
      await expectTouchTarget(header.getByRole('link', { name: 'قاموس المصطلحات', exact: true }));
      await input.press('Escape');
      await expect(searchToggle).toBeFocused();
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
  });
}
