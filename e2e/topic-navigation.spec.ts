import { test, expect } from '@playwright/test';

test.describe('Topic Navigation Journey', () => {
  test('opens the full reader directly and follows the real first and second topics', async ({ page }) => {
    await page.goto('/');
    const firstCard = page.locator('article.topic-card').first();
    await expect(firstCard).toContainText('اختيار فكرة المشروع وتحديد MVP');
    await expect(firstCard).toContainText('docs/PROJECT_CONTEXT.md');
    await expect(firstCard.getByRole('button', { name: /عرض المخطط البياني/ })).toHaveCount(0);
    await expect(page.getByRole('link', { name: 'ابدأ بالموضوع الأول' })).toHaveAttribute('href', '/learn/project-idea-mvp');
    await firstCard.getByRole('link', { name: 'قراءة الموضوع كاملاً' }).click();

    await expect(page).toHaveURL(/\/learn\/project-idea-mvp\/?$/);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('اختيار فكرة المشروع وتحديد MVP');
    await expect(page.getByText('خطوات التطبيق على مشروعك', { exact: true })).toBeVisible();
    const checklist = page.getByRole('group', { name: 'قائمة تحقق التطبيق', exact: true });
    await expect(checklist).toBeVisible();

    // Check bounds on the full reader before leaving it.
    const navigation = page.getByRole('navigation', { name: 'التنقل بين المواضيع' });
    await expect(navigation.getByRole('link', { name: /الموضوع السابق/ })).toHaveCount(0);
    const nextLink = navigation.getByRole('link', { name: /الموضوع التالي/ });
    await expect(nextLink).toHaveAttribute('href', '/learn/discovery-grill-me');
    await expect(nextLink).toHaveAccessibleName(/الموضوع التالي رقم 02/);
    // Navigation remains available with every self-assessment box unchecked.
    await expect(checklist.getByRole('checkbox').first()).not.toBeChecked();
    await nextLink.click();
    await expect(page).toHaveURL(/\/learn\/discovery-grill-me\/?$/);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('استجواب الفكرة واستكشاف المتطلبات (Grill Me)');
    await expect(page.getByRole('navigation', { name: 'التنقل بين المواضيع' }).getByRole('link', { name: /الموضوع السابق/ }))
      .toHaveAttribute('href', '/learn/project-idea-mvp');
  });

  test('lesson links open only its real prompt references, even without JavaScript', async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 390, height: 844 } });
    try {
      const page = await context.newPage();
      await page.goto('/learn/srs');
      const related = page.getByRole('navigation', { name: 'برومبتات مرتبطة بالدرس' });
      await expect(related).toHaveCount(0);
      await expect(page.locator('section[aria-labelledby="reader-steps"]').getByRole('link', { name: /برومبت/ })).toHaveCount(0);
      await expect(page.getByRole('complementary').getByRole('link', { name: 'مكتبة البرومبتات' })).toHaveAttribute('href', '/prompts');

      await page.goto('/learn/prd-specification');
      await expect(related.getByRole('link')).toHaveCount(2);
      await expect(related.getByRole('link').first()).toHaveAttribute('href', '/prompts/prompt-02-generate-prd-after-grill-me');
      await expect(related.getByRole('link').last()).toHaveAttribute('href', '/prompts/prompt-03-prd-review');
      await page.getByRole('link', { name: 'اختَر من برومبتات التطبيق' }).press('Enter');
      await expect(page.locator('#reader-related-prompts')).toBeFocused();
      await page.keyboard.press('Tab');
      await expect(related.getByRole('link').first()).toBeFocused();

      await expect(related).toContainText('الشرح والأمثلة بيوضّحوا الفكرة');
      await expect(related).toContainText('اختَر حسب المخرج اللي بدك تعمله');
      const back = page.getByRole('link', { name: 'ارجع من البرومبتات لخطوات التطبيق', exact: true });
      expect((await back.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await back.press('Enter');
      await expect(page).toHaveURL('/learn/prd-specification#reader-steps');
      await expect(page.locator('#reader-steps')).toBeFocused();
      await expect(page.locator('#reader-steps')).toBeInViewport();

      await page.goto('/learn/discovery-grill-me');
      const shortcut = page.getByRole('link', { name: /افتح برومبت التطبيق: Grill Me/ });
      expect((await shortcut.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await expect(shortcut).toHaveAttribute('href', '/prompts/prompt-01-grill-me-product-discovery');
      const link = related.getByRole('link', { name: 'Grill Me: استكشاف المنتج' });
      await expect(related).toContainText('يحتاج اتصالًا بالإنترنت');
      await expect(link).toHaveAttribute('href', '/prompts/prompt-01-grill-me-product-discovery');
      await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
      await page.emulateMedia({ media: 'print' });
      await expect(related).toBeHidden();
      await page.emulateMedia({ media: 'screen' });

      await shortcut.press('Enter');
      await expect(page).toHaveURL(/prompt-01-grill-me-product-discovery$/);
      await expect(page.getByRole('heading', { level: 1, name: 'Grill Me: استكشاف المنتج' })).toBeVisible();
    } finally {
      await context.close();
    }
  });

  test('last available topic has a previous link and no invented next topic', async ({ page }) => {
    await page.goto('/learn/project-portfolio-entry');
    const navigation = page.getByRole('navigation', { name: 'التنقل بين المواضيع' });
    const previous = navigation.getByRole('link', { name: /الموضوع السابق/ });
    await expect(previous).toHaveAttribute('href', '/learn/project-demo-day');
    await expect(previous).toHaveAccessibleName(/الموضوع السابق رقم 57/);
    await expect(navigation.getByRole('link', { name: /الموضوع التالي/ })).toHaveCount(0);
    await expect(navigation).toContainText('آخر موضوع متاح');
  });

  for (const javaScriptEnabled of [true, false]) {
    test(`the final topic connects to evidence and the separate lecture index (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
      const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 780 } });
      try {
        const page = await context.newPage();
        const route = '/learn/project-portfolio-entry';
        await page.goto(route);
        const nav = page.getByRole('navigation', { name: 'التنقل بين المواضيع' });
        await expect(nav).toContainText('58 من 58');
        await expect(nav).toContainText('محاضرات الإنتاج إلها ترقيم منفصل');
        await expect(nav.getByRole('link', { name: /الموضوع التالي/ })).toHaveCount(0);
        const evidence = nav.getByRole('link', { name: 'قالب أدلة ملف الإنجاز' });
        const lectures = nav.getByRole('link', { name: 'فهرس محاضرات الإنتاج' });
        for (const link of [evidence, lectures]) expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
        await evidence.press('Enter');
        await expect(page).toHaveURL('/learn/production#portfolio-evidence');
        await expect(page.locator('#portfolio-evidence')).toBeFocused();
        await expect(page.getByRole('heading', { name: 'اجمع أدلة مشروعك لملف الإنجاز' })).toBeVisible();
        await page.goto(route);
        await lectures.press('Enter');
        await expect(page).toHaveURL('/learn/production#lectures');
        await expect(page.locator('#lectures')).toBeFocused();
        await expect(page.getByRole('heading', { name: 'سبع خطوات لتسليم منتج' })).toBeVisible();
      } finally {
        await context.close();
      }
    });
  }

  test('the last topic hides online-only continuation links while disconnected', async ({ page, context }) => {
    await page.goto('/learn/project-portfolio-entry');
    const nav = page.getByRole('navigation', { name: 'التنقل بين المواضيع' });
    const template = nav.getByRole('link', { name: 'قالب أدلة ملف الإنجاز' });
    await expect(template).toBeVisible();
    await context.setOffline(true);
    await expect(nav).toContainText('روابط قالب الأدلة ومحاضرات الإنتاج تحتاج اتصالًا بالإنترنت');
    await expect(template).toHaveCount(0);
    await expect(nav.getByRole('link', { name: 'عرض الدروس المحفوظة' })).toHaveAttribute('href', '/saved');
    await context.setOffline(false);
    await expect(template).toBeVisible();
  });

  test('the mobile reader distinguishes lesson order from progress and links to the catalog without scripts', async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto('/learn/project-idea-mvp');
      const navigation = page.getByRole('navigation', { name: 'التنقل بين المواضيع' });
      await expect(navigation).toContainText('1 من 58');
      await expect(navigation).toContainText('مش تقدّمك بالدورة');
      const next = navigation.getByRole('link', { name: /الموضوع التالي/ });
      expect((await next.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await next.press('Enter');
      await expect(page).toHaveURL('/learn/discovery-grill-me');
      await expect(navigation).toContainText('2 من 58');
      const catalog = navigation.getByRole('link', { name: 'افتح فهرس مواضيع المسار' });
      expect((await catalog.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
      await catalog.press('Enter');
      await expect(page).toHaveURL('/learn');
    } finally {
      await context.close();
    }
  });

  test('optional preview traps keyboard focus and restores its opener', async ({ page }) => {
    await page.goto('/');
    const previewButton = page.locator('article.topic-card').first().getByRole('button', { name: 'معاينة سريعة' });
    await previewButton.click();
    const dialog = page.getByRole('dialog', { name: 'اختيار فكرة المشروع وتحديد MVP' });
    await expect(dialog).toBeVisible();
    await expect(dialog.getByRole('button', { name: 'إغلاق', exact: true })).toBeFocused();
    await expect(dialog.getByRole('region', { name: 'المخطط الهندسي التفاعلي' })).toHaveCount(0);
    await expect(dialog.getByRole('link', { name: 'قراءة الموضوع كاملاً', exact: true })).toHaveAttribute('href', '/learn/project-idea-mvp');

    const firstControl = dialog.getByRole('link', { name: 'افتح الدرس الكامل للطباعة', exact: true });
    const lastButton = dialog.getByRole('button').last();
    await firstControl.focus();
    await page.keyboard.press('Shift+Tab');
    await expect(lastButton).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(firstControl).toBeFocused();

    await page.keyboard.press('Escape');
    await expect(dialog).toHaveCount(0);
    await expect(previewButton).toBeFocused();
  });

  test('mobile preview uses only dialog controls and restores the exact keyboard opener', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    const card = page.locator('article.topic-card').first();
    const opener = card.getByRole('button', { name: 'معاينة سريعة' });
    const fullLesson = card.getByRole('link', { name: /قراءة الموضوع كاملاً/ });
    const bookmark = card.getByRole('button', { name: 'حفظ في المفضلة' });
    for (const control of [opener, fullLesson, bookmark]) {
      const bounds = (await control.boundingBox())!;
      expect.soft(bounds.height).toBeGreaterThanOrEqual(44);
      expect.soft(bounds.width).toBeGreaterThanOrEqual(44);
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    await expect(opener).toHaveAttribute('aria-haspopup', 'dialog');
    await expect(opener).toBeEnabled();
    await opener.focus();
    await opener.press('Enter');

    const dialog = page.getByRole('dialog', { name: 'اختيار فكرة المشروع وتحديد MVP' });
    const close = dialog.getByRole('button', { name: 'إغلاق', exact: true });
    await expect(close).toBeFocused();
    await expect(page.locator('#main-content')).toHaveAttribute('inert', '');
    const cdp = await page.context().newCDPSession(page);
    const tree = await cdp.send('Accessibility.getFullAXTree');
    expect(tree.nodes.filter((node) => !node.ignored && ['main', 'banner', 'contentinfo'].includes(node.role?.value))).toHaveLength(0);
    await cdp.detach();
    await expect(dialog.getByRole('progressbar')).toHaveAccessibleName('نسبة التمرير داخل المعاينة');
    await expect.poll(() => dialog.evaluate((element) => getComputedStyle(element).transform)).toBe('none');
    for (const control of [close, dialog.getByRole('link', { name: 'قراءة الموضوع كاملاً' }), dialog.getByRole('button', { name: /التالي/ })]) {
      const bounds = (await control.boundingBox())!;
      expect.soft(bounds.height).toBeGreaterThanOrEqual(44);
      expect.soft(bounds.width).toBeGreaterThanOrEqual(44);
    }
    await page.locator('#main-content input').first().evaluate((element: HTMLElement) => element.focus());
    await expect(close).toBeFocused();

    await dialog.getByRole('button', { name: /التالي/ }).click();
    const next = page.getByRole('dialog', { name: /Grill Me/ });
    await expect(next).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(next).toHaveCount(0);
    await expect(page.locator('#main-content')).not.toHaveAttribute('inert', '');
    await expect(opener).toBeFocused();
    await expect(page.getByRole('main')).toHaveCount(1);
  });

  test('a narrow preview scrolls from a named keyboard stop and starts the next lesson at the top', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 568 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    const opener = page.locator('article.topic-card').first().getByRole('button', { name: 'معاينة سريعة' });
    await expect(opener).toBeEnabled();
    await opener.press('Enter');
    const dialog = page.getByRole('dialog');
    const close = dialog.getByRole('button', { name: 'إغلاق', exact: true });
    const content = dialog.getByRole('region', { name: 'محتوى معاينة الدرس', exact: true });
    const progress = dialog.getByRole('progressbar');
    await expect(close).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(content).toBeFocused();
    await expect(content).toHaveCSS('outline-width', '2px');
    await expect(content).toBeInViewport();
    await expect(progress).toHaveAttribute('aria-valuenow', '0');

    await page.keyboard.press('End');
    await expect(progress).toHaveAttribute('aria-valuenow', '100');
    await expect.poll(() => content.evaluate(el => el.scrollTop)).toBeGreaterThan(0);
    await expect(content).toBeFocused();
    await page.keyboard.press('Shift+Tab');
    await expect(close).toBeFocused();

    const next = dialog.getByRole('button', { name: 'التالي في المسار' });
    await next.press('Enter');
    await expect(dialog).toHaveAccessibleName(/Grill Me/);
    await expect(next).toBeFocused();
    await expect(progress).toHaveAttribute('aria-valuenow', '0');
    await expect.poll(() => content.evaluate(el => el.scrollTop)).toBe(0);
    await expect(dialog.getByRole('region', { name: 'ملخص الموضوع', exact: true })).toBeInViewport();
    await page.keyboard.press('Escape');
    await expect(dialog).toHaveCount(0);
    await expect(opener).toBeFocused();
  });

  test('desktop backdrop dismisses preview and leaves the opener focused', async ({ page }) => {
    await page.goto('/');
    const opener = page.locator('.home-hero-actions').getByRole('button', { name: 'معاينة سريعة' });
    await opener.click();
    const dialog = page.getByRole('dialog', { name: 'اختيار فكرة المشروع وتحديد MVP' });
    await expect(dialog).toBeVisible();
    await page.locator('.modal-backdrop-clickable').click({ position: { x: 5, y: 5 } });
    await expect(dialog).toHaveCount(0);
    await expect(opener).toBeFocused();
  });

  test('printing a preview shows the selected lesson without the catalog behind it', async ({ page }) => {
    await page.goto('/');
    await page.locator('.home-hero-actions').getByRole('button', { name: 'معاينة سريعة' }).click();
    const dialog = page.getByRole('dialog', { name: 'اختيار فكرة المشروع وتحديد MVP' });
    await expect(dialog).toBeVisible();
    await page.emulateMedia({ media: 'print' });
    await expect(page.locator('#main-content')).toBeHidden();
    await expect(dialog.getByRole('heading', { level: 1, name: 'اختيار فكرة المشروع وتحديد MVP' })).toBeVisible();
    await expect(dialog.locator('.modal-content-area')).toBeVisible();
  });

  test('copies the canonical lesson URL without the current search or fragment', async ({ page, context }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    await page.goto('/learn/project-idea-mvp?testMarker=private#reader-quiz');
    const copy = page.getByRole('button', { name: 'نسخ رابط الدرس' });
    await copy.click();
    await expect(page.getByRole('status').filter({ hasText: 'تم نسخ رابط الدرس.' })).toBeVisible();
    expect(await page.evaluate(() => navigator.clipboard.readText()))
      .toBe(new URL('/learn/project-idea-mvp', page.url()).href);
    await expect(page).toHaveURL(/\?testMarker=private#reader-quiz$/);
    await expect(page.getByRole('textbox', { name: 'رابط الدرس للنسخ اليدوي' })).toHaveCount(0);
  });

  test('blocked lesson URL copying exposes a selectable field without a success claim', async ({ page }) => {
    await page.addInitScript(() => {
      Object.defineProperty(navigator, 'clipboard', {
        configurable: true,
        value: { writeText: async () => { throw new DOMException('Clipboard blocked', 'NotAllowedError'); } },
      });
    });
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/learn/project-idea-mvp?testMarker=private#reader-quiz');

    const copy = page.getByRole('button', { name: 'نسخ رابط الدرس' });
    await copy.focus();
    await copy.press('Enter');
    await expect(copy).toBeFocused();
    await expect(page.getByRole('status').filter({ hasText: 'تعذّر النسخ التلقائي' })).toBeVisible();
    await expect(page.getByRole('status').filter({ hasText: 'تم نسخ رابط الدرس.' })).toHaveCount(0);
    const field = page.getByRole('textbox', { name: 'رابط الدرس للنسخ اليدوي' });
    const url = new URL('/learn/project-idea-mvp', page.url()).href;
    await expect(field).toHaveValue(url);
    await expect(field).toHaveAttribute('readonly');
    await expect(field).toHaveAttribute('dir', 'ltr');

    await page.getByRole('button', { name: 'تحديد رابط الدرس', exact: true }).press('Enter');
    await expect(field).toBeFocused();
    expect(await field.evaluate((el: HTMLInputElement) => el.value.slice(el.selectionStart ?? 0, el.selectionEnd ?? 0))).toBe(url);
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
    await page.emulateMedia({ media: 'print' });
    await expect(field).toBeHidden();
    await expect(copy).toBeHidden();
  });

  test('copy buttons work in the full reader and optional preview', async ({ page }) => {
    await page.addInitScript(() => {
      Object.defineProperty(navigator, 'clipboard', {
        configurable: true,
        value: { writeText: async (text: string) => { (window as any).__copiedTopicText = text; } },
      });
    });
    await page.goto('/learn/project-idea-mvp');
    const fullCopyButton = page.locator('article .copy-btn').first();
    const fullText = await fullCopyButton.locator('xpath=ancestor::*[contains(@class,"code-container")]').locator('code').textContent();
    await fullCopyButton.click();
    await expect.poll(() => page.evaluate(() => (window as any).__copiedTopicText)).toBe(fullText);

    await page.goto('/');
    await page.locator('article.topic-card').first().getByRole('button', { name: 'معاينة سريعة' }).click();
    const previewCopyButton = page.getByRole('dialog').locator('.copy-btn').first();
    const previewText = await previewCopyButton.locator('xpath=ancestor::*[contains(@class,"code-container")]').locator('code').textContent();
    await previewCopyButton.click();
    await expect.poll(() => page.evaluate(() => (window as any).__copiedTopicText)).toBe(previewText);
  });

  test('blocked lesson copies offer manual selection in the full reader and preview', async ({ page }) => {
    await page.addInitScript(() => {
      Object.defineProperty(navigator, 'clipboard', {
        configurable: true,
        value: { writeText: async () => { throw new DOMException('Clipboard blocked', 'NotAllowedError'); } },
      });
    });
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/learn/project-idea-mvp');

    const verifyFallback = async (block: import('@playwright/test').Locator) => {
      const copy = block.locator('.copy-btn');
      const label = await copy.textContent();
      const source = await block.locator('code').textContent();
      expect(source?.length).toBeGreaterThan(0);
      await copy.click();

      const select = block.getByRole('button', { name: 'تحديد الكود للنسخ' });
      await expect(select).toBeVisible();
      await expect(copy).toHaveText(label!);
      await expect(page.getByText('تم نسخ المحتوى إلى الحافظة بنجاح')).toHaveCount(0);
      await select.focus();
      await select.press('Enter');
      await expect.poll(() => page.evaluate(() => window.getSelection()?.toString())).toBe(source);
      await expect(page.getByText('تم تحديد الكود فقط. استخدم أمر النسخ على جهازك.')).toBeVisible();

      await page.emulateMedia({ media: 'print' });
      await expect(select).toBeHidden();
      await expect(block.locator('code')).toBeVisible();
      await page.emulateMedia({ media: 'screen' });
    };

    await verifyFallback(page.locator('article .code-container').first());
    await page.goto('/');
    await page.locator('.home-hero-actions').getByRole('button', { name: 'معاينة سريعة' }).click();
    await verifyFallback(page.getByRole('dialog').locator('.code-container').first());
  });

  test('a delayed rejection does not reopen feedback after a preview closes', async ({ page }) => {
    await page.addInitScript(() => {
      Object.defineProperty(navigator, 'clipboard', {
        configurable: true,
        value: { writeText: () => new Promise((_, reject) => {
          const deny = () => reject(new DOMException('Clipboard blocked', 'NotAllowedError'));
          window.addEventListener('test-deny-clipboard', deny, { once: true });
        }) },
      });
    });
    await page.goto('/');
    const opener = page.locator('.home-hero-actions').getByRole('button', { name: 'معاينة سريعة' });
    await opener.click();
    const dialog = page.getByRole('dialog');
    await dialog.locator('.copy-btn').first().click();
    await page.keyboard.press('Escape');
    await expect(dialog).toHaveCount(0);
    await expect(opener).toBeFocused();
    await page.evaluate(() => window.dispatchEvent(new Event('test-deny-clipboard')));
    await expect(page.getByText('تعذّر النسخ التلقائي. خيار تحديد الكود موجود قبل الكود مباشرةً.')).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'تحديد الكود للنسخ' })).toHaveCount(0);
  });

  test('retired composite routes reach the active index without a conflicting reader', async ({ page }) => {
    await page.goto('/learn/requirements-grill-me');
    await expect(page).toHaveURL(/\/#topics$/);
    const expandBtn = page.getByRole('button', { name: /عرض باقي المواضيع/ });
    await expandBtn.click();
    await expect(page.locator('article.topic-card')).toHaveCount(58);
    await expect(page.getByText('المحتوى متاح؛ خطوات التطبيق والمخرجات قيد الاستكمال', { exact: true })).toHaveCount(0);
  });

  test('copy feedback keeps authored DOM and application checklist state after toast updates', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await page.addInitScript(() => {
      (window as any).__copyWrites = [];
      Object.defineProperty(navigator, 'clipboard', {
        configurable: true,
        value: { writeText: async (text: string) => { (window as any).__copyWrites.push(text); } },
      });
    });

    await page.goto('/learn/ai-coding-agent');
    const inlineCopy = page.locator('article .copy-btn').first();
    const expectedText = await inlineCopy.locator('xpath=ancestor::*[contains(@class,"code-container")]').locator('code').textContent();
    await inlineCopy.click();
    await expect(page.getByRole('status').filter({ hasText: 'تم نسخ المحتوى إلى الحافظة بنجاح' })).toBeVisible();
    await expect(inlineCopy).toContainText('تم النسخ');
    expect(await page.evaluate(() => (window as any).__copyWrites)).toEqual([expectedText]);

    await page.goto('/learn/project-idea-mvp');
    const inlineCheckbox = page.getByRole('complementary').getByRole('checkbox').first();
    await inlineCheckbox.check();
    const legacyCopy = page.locator('article .copy-btn').first();
    await legacyCopy.click();
    await expect(page.getByRole('status').filter({ hasText: 'تم نسخ المحتوى إلى الحافظة بنجاح' })).toBeVisible();
    await expect(legacyCopy).toContainText('تم النسخ');
    await expect(inlineCheckbox).toBeChecked();
    await inlineCheckbox.uncheck();
    await page.reload();
    // Wait for a real reader interaction after hydration before checking restore.
    await legacyCopy.click();
    await expect(page.getByRole('status').filter({ hasText: 'تم نسخ المحتوى إلى الحافظة بنجاح' })).toBeVisible();
    await expect(inlineCheckbox).not.toBeChecked();
    expect(errors).toEqual([]);
  });
});

for (const javaScriptEnabled of [true, false]) {
  test(`mobile reader jumps to neighbor navigation and back without altering a reading marker (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      const route = '/learn/discovery-grill-me';
      await page.goto(route);
      const contents = page.getByRole('navigation', { name: 'داخل الموضوع' });
      const jump = contents.getByRole('link', { name: 'التنقّل بين الدروس' });
      const neighbors = page.getByRole('navigation', { name: 'التنقل بين المواضيع' });
      const back = neighbors.getByRole('link', { name: 'الرجوع إلى فهرس الدرس' });
      for (const link of [jump, back]) {
        expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      }

      await jump.press('Enter');
      await expect(page).toHaveURL(route + '#reader-neighbors');
      await expect(neighbors).toBeFocused();
      await expect.poll(() => neighbors.evaluate(node => node.getBoundingClientRect().top >=
        (document.querySelector('.site-header-main')?.getBoundingClientRect().bottom ?? 0))).toBe(true);
      await page.keyboard.press('Tab');
      await expect(neighbors.getByRole('link', { name: /الموضوع السابق/ })).toBeFocused();
      await back.press('Enter');
      await expect(page).toHaveURL(route + '#reader-contents');
      await expect(contents).toBeFocused();
      expect(await page.evaluate(() => localStorage.getItem('ai-agents-reader-place-v1:discovery-grill-me'))).toBeNull();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
      await page.emulateMedia({ media: 'print' });
      await expect(jump).toBeHidden();
      await expect(back).toBeHidden();
    } finally {
      await context.close();
    }
  });
}

for (const javaScriptEnabled of [true, false]) {
  test(`reader flags a real stage boundary without locking navigation (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto('/learn/github-docs-collaboration');
      const nav = page.getByRole('navigation', { name: 'التنقل بين المواضيع' });
      const next = nav.getByRole('link', { name: /الموضوع التالي/ });
      await expect(next).toHaveAccessibleName(/الموضوع التالي رقم 07.*بداية مرحلة «مسارات المستخدم»/);
      await expect(next.locator('bdi[dir=ltr]')).toHaveText('07');
      await expect(next).toHaveAttribute('href', '/learn/mermaid-syntax');
      expect((await next.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await expect(nav.getByRole('link', { name: /الموضوع السابق/ })).not.toContainText('آخر موضوع من مرحلة');
      await next.press('Enter');
      await expect(page).toHaveURL('/learn/mermaid-syntax');
      const previous = nav.getByRole('link', { name: /الموضوع السابق/ });
      await expect(previous).toHaveAccessibleName(/الموضوع السابق رقم 06.*آخر موضوع من مرحلة «الفكرة والتوثيق»/);
      await expect(previous.locator('bdi[dir=ltr]')).toHaveText('06');
      await expect(nav.getByRole('link', { name: /الموضوع التالي/ })).not.toContainText('بداية مرحلة');
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
      await page.emulateMedia({ media: 'print' });
      await expect(previous.getByText(/آخر موضوع من مرحلة/)).toBeHidden();
      await page.emulateMedia({ media: 'screen' });
      await previous.press('Enter');
      await expect(page).toHaveURL('/learn/github-docs-collaboration');
    } finally {
      await context.close();
    }
  });
}

test('loss and return of the connection preserve the keyboard path between lesson indexes', async ({ page, context }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/learn/discovery-grill-me#reader-neighbors');
  const nav = page.getByRole('navigation', { name: 'التنقل بين المواضيع' });
  const stage = nav.getByRole('link', { name: /ارجع لموضع هذا الدرس/ });
  const catalog = nav.getByRole('link', { name: 'افتح فهرس مواضيع المسار' });
  const saved = nav.getByRole('link', { name: 'عرض الدروس المحفوظة' });
  const previous = nav.getByRole('link', { name: /الموضوع السابق/ });
  // Wait for a real hydrated control before using the connection listener.
  await expect(page.getByRole('button', { name: 'طباعة كملف PDF', exact: true })).toBeEnabled();
  await stage.focus();
  await context.setOffline(true);
  await expect(saved).toBeFocused();
  await expect(stage).toHaveCount(0);
  await expect(saved).toHaveAttribute('href', '/saved');
  expect((await saved.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await context.setOffline(false);
  await expect(stage).toBeFocused();

  await catalog.focus();
  await context.setOffline(true);
  await expect(saved).toBeFocused();
  await context.setOffline(false);
  await expect(catalog).toBeFocused();

  await stage.focus();
  await context.setOffline(true);
  await expect(saved).toBeFocused();
  await previous.focus();
  await context.setOffline(false);
  await expect(stage).toBeVisible();
  await expect(previous).toBeFocused();
  await expect(page).toHaveURL('/learn/discovery-grill-me#reader-neighbors');
  expect(await page.evaluate(() => localStorage.getItem('ai-agents-reader-place-v1:discovery-grill-me'))).toBeNull();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('the offline navigation returns focus to the final lesson’s exact continuation link', async ({ page, context }) => {
  await page.goto('/learn/project-portfolio-entry#reader-neighbors');
  const nav = page.getByRole('navigation', { name: 'التنقل بين المواضيع' });
  const lectures = nav.getByRole('link', { name: 'فهرس محاضرات الإنتاج' });
  const saved = nav.getByRole('link', { name: 'عرض الدروس المحفوظة' });
  await expect(page.getByRole('button', { name: 'طباعة كملف PDF', exact: true })).toBeEnabled();
  await lectures.focus();
  await context.setOffline(true);
  await expect(saved).toBeFocused();
  await expect(lectures).toHaveCount(0);
  await context.setOffline(false);
  await expect(lectures).toBeFocused();
  await expect(lectures).toHaveAttribute('href', '/learn/production#lectures');
});

test('keyboard preview stays on course navigation at both boundaries', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 680 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const firstOpener = page.locator('article.topic-card').first().getByRole('button', { name: 'معاينة سريعة' });
  const dialog = page.getByRole('dialog');
  const previous = dialog.getByRole('button', { name: 'السابق في المسار', exact: true });
  const next = dialog.getByRole('button', { name: 'التالي في المسار', exact: true });
  await expect(firstOpener).toBeEnabled();
  await firstOpener.press('Enter');
  await expect(previous).toBeDisabled();
  await next.press('Enter');
  await expect(dialog).toHaveAccessibleName(/Grill Me/);
  await expect(next).toBeFocused();
  await previous.press('Enter');
  await expect(dialog).toHaveAccessibleName('اختيار فكرة المشروع وتحديد MVP');
  await expect(previous).toBeDisabled();
  await expect(next).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(firstOpener).toBeFocused();

  const searchHeader = page.locator('.site-header-sub');
  await searchHeader.getByRole('button', { name: 'البحث', exact: true }).press('Enter');
  await searchHeader.getByRole('searchbox', { name: 'ابحث في المواضيع' }).fill('project-demo-day');
  const penultimate = page.locator('article.topic-card').filter({ has: page.locator('h3 a[href="/learn/project-demo-day"]') });
  const tailOpener = penultimate.getByRole('button', { name: 'معاينة سريعة' });
  await tailOpener.press('Enter');
  await expect(next).toHaveAccessibleDescription(/موضوع 58/);
  await next.press('Enter');
  await expect(next).toBeDisabled();
  await expect(previous).toHaveAccessibleDescription(/موضوع 57/);
  await expect(previous).toBeFocused();
  await expect(previous).toBeInViewport();
  await page.keyboard.press('Enter');
  await expect(next).toBeEnabled();
  await expect(previous).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(tailOpener).toBeFocused();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('holding Enter on preview navigation does not reverse direction at the final lesson', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 680 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const header = page.locator('.site-header-sub');
  const searchOpener = header.getByRole('button', { name: 'البحث', exact: true });
  await expect(searchOpener).toBeEnabled();
  await searchOpener.press('Enter');
  const search = header.getByRole('searchbox', { name: 'ابحث في المواضيع' });
  await search.fill('project-demo-day');
  const card = page.locator('article.topic-card').filter({ has: page.locator('h3 a[href="/learn/project-demo-day"]') });
  const opener = card.getByRole('button', { name: 'معاينة سريعة' });
  await opener.press('Enter');
  const dialog = page.getByRole('dialog');
  const previous = dialog.getByRole('button', { name: 'السابق في المسار', exact: true });
  const next = dialog.getByRole('button', { name: 'التالي في المسار', exact: true });
  await expect(next).toHaveAccessibleDescription(/موضوع 58/);
  await next.focus();
  await page.keyboard.down('Enter');
  await expect(next).toBeDisabled();
  await expect(previous).toBeFocused();
  await expect(previous).toHaveAccessibleDescription(/موضوع 57/);
  const finalTitle = await dialog.getAttribute('aria-label');
  await page.keyboard.down('Enter');
  await page.keyboard.up('Enter');
  await expect(dialog).toHaveAccessibleName(finalTitle!);
  await expect(previous).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(next).toHaveAccessibleDescription(/موضوع 58/);
  await expect(previous).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(opener).toBeFocused();
  await expect(search).toHaveValue('project-demo-day');
});

test('opening a collapsed preview diagram keeps keyboard focus on its surviving control',async({page})=>{
  await page.setViewportSize({width:320,height:800});
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.goto('/');
  await expect(page.locator('.site-header-sub kbd')).toHaveText('Alt+/');
  const card=page.locator('article.topic-card').filter({has:page.locator('h3 a[href="/learn/mermaid-syntax"]')});
  const opener=card.getByRole('button',{name:'معاينة سريعة',exact:false});
  await opener.press('Enter');
  const dialog=page.getByRole('dialog');
  await expect(dialog.getByRole('button',{name:'إغلاق',exact:true})).toBeFocused();
  const region=dialog.getByRole('region',{name:'المخطط الهندسي التفاعلي'});
  const header=region.getByRole('button',{name:/طي المخطط|إظهار المخطط/});
  const toolbar=dialog.getByRole('button',{name:'عرض المخطط البياني',exact:true});
  await header.press('Enter');
  const placeholder=region.getByRole('button',{name:/المخطط مطوي حالياً/});
  await expect(placeholder).toBeVisible();
  await placeholder.press('Enter');
  await expect(placeholder).toHaveCount(0);
  await expect(header).toBeFocused();
  await expect(header).toHaveAttribute('aria-expanded','true');
  await expect(toolbar).toHaveAttribute('aria-expanded','true');
  const controlled=await header.getAttribute('aria-controls');
  expect(controlled).toBeTruthy();
  await expect(toolbar).toHaveAttribute('aria-controls',controlled!);
  const panel=dialog.locator('[id="'+controlled+'"]');
  await expect(panel).toBeVisible();
  await toolbar.press('Enter');
  await expect(toolbar).toBeFocused();
  await expect(toolbar).toHaveAttribute('aria-expanded','false');
  await expect(header).toHaveAttribute('aria-expanded','false');
  await expect(panel).toBeHidden();
  await expect(placeholder).toBeVisible();
  expect((await placeholder.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await header.press('Enter');
  await expect(header).toBeFocused();
  await expect(toolbar).toHaveAttribute('aria-expanded','true');
  await expect(panel).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0);
  await expect(opener).toBeFocused();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
});

for(const activation of ['pointer','keyboard'] as const){
  test('the first catalog read link navigates before delayed hydration via '+activation,async({page})=>{
    await page.setViewportSize({width:320,height:800});
    let release!:()=>void;
    const gate=new Promise<void>(resolve=>{release=resolve;});
    await page.route('**/_next/static/**/*.js',async route=>{await gate;await route.continue();});
    try{
      await page.goto('/',{waitUntil:'commit'});
      const first=page.locator('article.topic-card').first();
      const link=first.getByRole('link',{name:'قراءة الموضوع كاملاً'});
      await expect(link).toHaveAttribute('href','/learn/project-idea-mvp');
      await expect(first.getByRole('button',{name:'حفظ في المفضلة'})).toBeDisabled();
      const navigation=page.waitForURL(/\/learn\/project-idea-mvp\/?$/,{waitUntil:'commit',timeout:20000}).then(()=>release());
      await Promise.all([navigation,activation==='pointer'?link.click():link.press('Enter')]);
      await page.unrouteAll({behavior:'wait'});
      await expect(page.getByRole('heading',{level:1})).toHaveText('اختيار فكرة المشروع وتحديد MVP');
      await expect(page.getByRole('navigation',{name:'التنقل بين المواضيع'}).getByRole('link',{name:/الموضوع التالي/})).toHaveAttribute('href','/learn/discovery-grill-me');
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }finally{release();await page.unrouteAll({behavior:'wait'});}
  });
}
