import { expect, test } from '@playwright/test';

const lesson = '/learn/ai-coding-agent';
const id = '#saved-lesson-ai-coding-agent';

test('long saved titles and offline actions fit phones, tablets and desktop', async ({ page, context }) => {
  test.setTimeout(120_000);
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto(lesson);
  await expect.poll(
    () => page.evaluate(() => Boolean(navigator.serviceWorker?.controller)), { timeout: 20_000 },
  ).toBe(true);
  await page.getByRole('button', { name: 'حفظ للمطالعة بدون إنترنت', exact: true }).click();
  const saved = page.getByRole('button', { name: 'إزالة النسخة المحفوظة بدون إنترنت', exact: true });
  const error = page.locator('[aria-label="أدوات قراءة الموضوع"]').getByRole('alert');
  await expect(saved.or(error)).toBeVisible({ timeout: 90_000 });
  if (await error.isVisible()) throw new Error('Offline save was refused: ' + await error.innerText());

  await page.goto('/saved');
  const title = page.locator(id);
  await expect(title).toBeVisible();
  const readMode = title.locator('xpath=ancestor::article[1]').getByText(/القراءة مع اتصال:|القراءة بدون اتصال:/);
  await expect(readMode).toContainText('ممكن تفتح نسخة الموقع');
  const cdp = await context.newCDPSession(page);
  await cdp.send('Network.enable');
  await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });
  await context.setOffline(true);
  expect((await page.reload())?.fromServiceWorker()).toBe(true);
  await page.evaluate(() => {
    // Drive the navigator signal separately from CDP's network routing.
    Object.defineProperty(navigator, 'onLine', { configurable: true, get: () => false });
    window.dispatchEvent(new Event('offline'));
  });
  await expect(page.getByRole('status', { name: 'حالة الاتصال للمساعدة' })).toContainText('صفحات المساعدة وحفظ درس جديد أو تحديث نسخته تحتاج اتصالًا');
  await expect(page.getByRole('navigation', { name: 'مساعدة الحفظ عند الاتصال' })).toHaveCount(0);
  await expect(page.getByText(/إذا الدرس فيه مخططات محفوظة/)).toContainText('تشوف معايناتها وتقرأ كودها من النسخة المحلية');
  await expect(page.getByText(/إذا الدرس فيه مخططات محفوظة/)).toContainText('الفيديوهات والمحرّرات الخارجية تحتاج اتصالًا');

  const offlineGuide = page.getByText('كيف أجرّب الدرس بدون نت من هون؟', { exact: true });
  const checklist = offlineGuide.locator('..').getByRole('list');
  await expect(checklist).toBeHidden();
  expect((await offlineGuide.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  const navigation = page.url();
  await offlineGuide.press('Enter');
  await expect(offlineGuide).toBeFocused();
  await expect(checklist.getByRole('listitem')).toHaveCount(3);
  await expect(checklist).toContainText('تبويب كان مفتوح من قبل ما بكفّي');
  await expect(checklist).toContainText('المعاينة فتحت والكود لسه ما جرّبته');
  await expect(checklist).toContainText('ما في داعي تحذف بيانات المتصفح');
  await expect(page).toHaveURL(navigation);
  await offlineGuide.press('Enter');
  await expect(checklist).toBeHidden();

  const guide = page.getByText('ليش أحيانًا ما بيظهر «تابع من»؟', { exact: true });
  const guideAnswer = guide.locator('..').getByText(/الاختصار بيظهر لما تكون حافظ موضع قراءة/);
  const updateAnswer = guide.locator('..').getByText(/لتغيّر الموضع، افتح الدرس/);
  await expect(guideAnswer).toBeHidden();
  await expect(updateAnswer).toBeHidden();
  expect((await guide.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await guide.press('Enter');
  await expect(guide).toBeFocused();
  await expect(guideAnswer).toContainText('غياب الاختصار لحاله ما يعني إن الموضع انمسح');
  await expect(guideAnswer).toContainText('إذا إصدار الموقع مختلف عن المحفوظ');
  await expect(updateAnswer).toBeVisible();
  await expect(updateAnswer).toContainText('الاختيار بدون حفظ ما بيغيّر الرابط');
  await expect(updateAnswer).toContainText('بيتحدّث بدون ما يمسح بحثك');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  await guide.press('Enter');
  await expect(guideAnswer).toBeHidden();
  await expect(updateAnswer).toBeHidden();

  const versionHelp = page.getByText('شو الفرق بين الإصدار المحفوظ وإصدار الفهرس؟', { exact: true });
  await versionHelp.press('Enter');
  await expect(versionHelp.locator('..').locator('dl')).toBeVisible();
  await expect(versionHelp.locator('..')).toContainText('فتح الدرس ما بيستبدلها');
  await expect(versionHelp.locator('..')).toContainText('بتقدر تكمّل بالنسخة المحفوظة');
  const interrupted = versionHelp.locator('..').getByText('مثال لو انقطع التحديث:', { exact: true }).locator('..');
  await expect(interrupted).toBeVisible();
  await expect(interrupted.locator('bdi[dir="ltr"]')).toHaveText(['3', '4', '3', '4']);
  await expect(interrupted).toContainText('ارجع لبطاقة الدرس وشوف شو بتعرض كإصدار محفوظ');
  await expect(interrupted).toContainText('مش تأكيد إنها انحفظت');
  await versionHelp.press('Enter');
  await expect(interrupted).toBeHidden();
  await expect(versionHelp.locator('..').locator('dl')).toBeHidden();

  const card = title.locator('xpath=ancestor::article[1]');
  const read = card.getByRole('link', { name: `قراءة الدرس : ${await title.innerText()}`, exact: true });
  const version = card.getByText(/إصدار المحتوى المحفوظ:/);
  await expect(card.getByText('رقم الإصدار مطابق للفهرس المفتوح، من غير فحص مباشر للموقع.', { exact: true })).toBeVisible();
  const versionNumber = await version.locator('bdi').innerText();
  await expect(readMode).toContainText('الإصدار المحفوظ بهذا المتصفح، مش تحديث من الموقع');
  await expect(read).toHaveAccessibleDescription(/القراءة بدون اتصال/);
  await expect(read).toHaveAccessibleDescription(new RegExp('بدون نت، بتفتح النسخة المحفوظة في هذا المتصفح.*إصدار المحتوى المحفوظ: ' + versionNumber + '.*مطابق للفهرس المفتوح، من غير فحص مباشر للموقع'));
  await expect(version.locator('bdi')).toHaveAttribute('dir', 'ltr');
  const remove = card.getByRole('button', { name: /إزالة موضوع وكيل البرمجة/ });
  const subtitle = card.getByText(/مفهوم الوكيل، صلاحيات الملفات والأوامر/);
  await expect(subtitle).toBeVisible();
  for (const text of [title, subtitle]) {
    const layout = await text.evaluate(node => {
      const range = document.createRange();
      range.selectNodeContents(node);
      const card = node.closest('article')!.getBoundingClientRect();
      return {
        overflow: node.scrollWidth - node.clientWidth,
        whiteSpace: getComputedStyle(node).whiteSpace,
        clipped: [...range.getClientRects()].some(rect => rect.left < card.left - 1 || rect.right > card.right + 1),
      };
    });
    expect(layout.overflow, 'saved lesson text should wrap without ellipsis').toBeLessThanOrEqual(1);
    expect(layout.whiteSpace).not.toBe('nowrap');
    expect(layout.clipped).toBe(false);
  }
  for (const button of [read, remove]) {
    const rect = await button.boundingBox();
    expect(rect?.height).toBeGreaterThanOrEqual(44);
    expect(rect?.width).toBeGreaterThanOrEqual(44);
  }
  await expect(remove.getByText('إزالة', { exact: true })).toBeVisible();
  // A card with several offline shortcuts can take up its entire row
  // at the tablet breakpoint if the action column refuses to shrink.
  const shortcuts = card.locator('a[data-saved-offline-explanation-slug], a[data-saved-offline-steps-slug], a[data-saved-offline-rubric-slug]');
  expect(await shortcuts.count()).toBeGreaterThanOrEqual(2);
  for (const width of [640, 768, 1024, 1280]) {
    await page.setViewportSize({ width, height: 800 });
    const geometry = await card.evaluate(article => {
      const title = article.querySelector('h2')!;
      const bounds = article.getBoundingClientRect();
      return {
        readingWidth: title.getBoundingClientRect().width,
        controlsInside: [...article.querySelectorAll('a, button')].every(control => {
          const box = control.getBoundingClientRect();
          return box.left >= bounds.left && box.right <= bounds.right;
        }),
        pageWidth: document.documentElement.scrollWidth,
      };
    });
    expect(geometry.readingWidth, `room for the title at ${width}px`).toBeGreaterThanOrEqual(200);
    expect(geometry.controlsInside, `actions stay inside the card at ${width}px`).toBe(true);
    expect(geometry.pageWidth).toBe(width);
  }
  await page.setViewportSize({ width: 320, height: 800 });
  const search = page.getByRole('searchbox', { name: 'ابحث في الدروس المحفوظة' });
  const sort = page.getByRole('combobox', { name: 'رتّب الدروس' });
  await search.fill('ai-coding-agent');
  await sort.selectOption('course');
  const jump = page.getByRole('link', { name: 'انتقل لقائمة الدروس المحفوظة' });
  const library = page.getByRole('region', { name: 'المحفوظات المحلية' });
  expect((await jump.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await jump.press('Enter');
  await expect(page).toHaveURL('/saved');
  await expect(library).toBeFocused();
  await expect.poll(() => library.evaluate(node => {
    const top = node.getBoundingClientRect().top;
    return top >= (document.querySelector('.site-header-main')?.getBoundingClientRect().bottom ?? 0) && top < innerHeight;
  })).toBe(true);
  await page.keyboard.press('Tab');
  await expect(search).toBeFocused();
  await expect(search).toHaveValue('ai-coding-agent');
  await expect(sort).toHaveValue('course');
  const localHelp = library.getByRole('link', { name: 'افتح دليل تجربة الدرس بدون نت', exact: true });
  expect((await localHelp.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await localHelp.press('Enter');
  await expect(offlineGuide).toBeFocused();
  await expect(checklist).toBeVisible();
  await expect(page).toHaveURL('/saved');
  await offlineGuide.locator('..').getByRole('link', { name: 'ارجع لقائمة المحفوظات', exact: true }).press('Enter');
  await expect(library).toBeFocused();
  await expect(page).toHaveURL('/saved');
  await expect(search).toHaveValue('ai-coding-agent');
  await expect(sort).toHaveValue('course');
  const versionShortcut = library.getByRole('link', { name: 'افتح شرح أرقام الإصدار', exact: true });
  expect((await versionShortcut.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await versionShortcut.press('Enter');
  await expect(versionHelp).toBeFocused();
  await expect(versionHelp).toBeInViewport();
  await expect(interrupted).toBeVisible();
  const versionReturn = versionHelp.locator('..').getByRole('link', { name: 'ارجع لبطاقات الدروس وقارن الإصدار', exact: true });
  expect((await versionReturn.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await versionReturn.press('Enter');
  await expect(library).toBeFocused();
  await expect(page).toHaveURL('/saved');
  await expect(search).toHaveValue('ai-coding-agent');
  await expect(sort).toHaveValue('course');
  await expect(version.locator('bdi')).toHaveText(versionNumber);
  const versionHelpFromCard = card.getByRole('link', { name: /^كيف أقرأ رقم الإصدار/ });
  expect((await versionHelpFromCard.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await versionHelpFromCard.press('Enter');
  await expect(versionHelp).toBeFocused();
  const backToCard = versionHelp.locator('..').getByRole('link', { name: /^ارجع لنفس بطاقة الدرس/ });
  await expect(backToCard).toHaveAttribute('href', '#saved-lesson-ai-coding-agent-version-help');
  expect((await backToCard.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await backToCard.press('Enter');
  await expect(versionHelpFromCard).toBeFocused();
  await expect(versionHelpFromCard).toBeInViewport();
  await expect(page).toHaveURL('/saved');
  await expect(search).toHaveValue('ai-coding-agent');
  await expect(sort).toHaveValue('course');
  await expect(version.locator('bdi')).toHaveText(versionNumber);
  await versionShortcut.press('Enter');
  await expect(backToCard).toHaveCount(0);
  await versionReturn.press('Enter');
  await library.getByRole('link', { name: 'ليش رابط «تابع من» مش ظاهر؟', exact: true }).press('Enter');
  const readingGuide = page.locator('#saved-reading-place-guide');
  await expect(readingGuide).toBeFocused();
  await readingGuide.locator('..').getByRole('link', { name: 'ارجع لقائمة الدروس بعد شرح موضع القراءة', exact: true }).press('Enter');
  await expect(library).toBeFocused();
  await expect(page).toHaveURL('/saved');
  await expect(search).toHaveValue('ai-coding-agent');
  await expect(sort).toHaveValue('course');
  await search.focus();
  await page.keyboard.down('Enter');
  await expect(read).toBeFocused();
  await page.keyboard.down('Enter');
  await page.keyboard.down('Enter');
  await page.keyboard.up('Enter');
  await expect(page).toHaveURL('/saved');
  await expect(search).toHaveValue('ai-coding-agent');
  await expect(read).toBeFocused();
  const [response] = await Promise.all([
    page.waitForResponse(response => response.request().isNavigationRequest() && new URL(response.url()).pathname === lesson),
    read.press('Enter'),
  ]);
  expect(response.fromServiceWorker()).toBe(true);
  expect(response.request().resourceType()).toBe('document');
  await expect(page).toHaveURL(lesson);
  await expect(page.getByRole('heading', { name: 'قبل ما تكمّل: شو ضاع من ملخص الجلسة؟' })).toBeVisible();
  await page.goBack();
  await expect(page).toHaveURL('/saved');
  await expect(search).toHaveValue('ai-coding-agent');
  await expect(sort).toHaveValue('course');
  await expect(read).toBeFocused();
  await expect(read).toBeInViewport();
  await search.fill('zzzz-no-offline-lesson');
  const reset = page.getByRole('button', { name: 'امسح البحث واعرض القائمة', exact: true });
  await page.keyboard.down('Enter');
  await expect(reset).toBeFocused();
  await page.keyboard.down('Enter');
  await page.keyboard.up('Enter');
  await expect(reset).toBeFocused();
  await expect(search).toHaveValue('zzzz-no-offline-lesson');
  await page.keyboard.press('Enter');
  await expect(search).toBeFocused();
  await expect(search).toHaveValue('');
  await read.press('Enter');
  await expect(page).toHaveURL(lesson);
  await page.goBack();
  await expect(search).toHaveValue('');
  await expect(sort).toHaveValue('course');
  await expect(read).toBeFocused();

  const fresh = await context.newPage();
  try {
    expect((await fresh.goto('/saved'))?.fromServiceWorker()).toBe(true);
    await expect(fresh.getByRole('searchbox', { name: 'ابحث في الدروس المحفوظة' })).toHaveValue('');
    await expect(fresh.getByRole('combobox', { name: 'رتّب الدروس' })).toHaveValue('recent');
    const freshRead = fresh.locator('a[data-saved-lesson-read]');
    await expect(freshRead).toBeVisible();
    await expect(freshRead).not.toBeFocused();
  } finally {
    await fresh.close();
  }
  await context.setOffline(false);
  await page.evaluate(() => {
    Object.defineProperty(navigator, 'onLine', { configurable: true, get: () => true });
    window.dispatchEvent(new Event('online'));
  });
  const help = page.getByRole('navigation', { name: 'مساعدة الحفظ عند الاتصال' });
  await expect(help.getByRole('link', { name: 'شو أعمل لو ما زبط الحفظ؟' })).toHaveAttribute('href', '/faq#faq-question-offline-recovery');
  await expect(help.getByRole('link', { name: 'كيف أتأكد من النسخة قبل ما أفصل النت؟' })).toHaveAttribute('href', '/faq#faq-question-offline-preflight');
  await expect(page.getByRole('status', { name: 'حالة الاتصال للمساعدة' })).toBeEmpty();
  await expect(sort).toHaveValue('course');
});

test('the empty saved list leads to the first lesson save controls without saving automatically', async ({ page, context }) => {
  test.setTimeout(120_000);
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/saved');
  // Finish initial service-worker installation before simulating a disconnection.
  await expect.poll(() => page.evaluate(() => Boolean(navigator.serviceWorker?.controller)), { timeout: 20_000 }).toBe(true);
  const first = page.getByRole('link', { name: 'ابدأ بالموضوع الأول', exact: true });
  await expect(first).toHaveAttribute('href', '/learn/project-idea-mvp#reader-save-tools');
  await expect(first).toHaveAccessibleDescription(/ما بحفظ الدرس لحاله/);
  expect((await first.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await context.setOffline(true);
  await expect(first).toHaveCount(0);
  await context.setOffline(false);
  const documentResponse = page.waitForResponse(r => r.request().isNavigationRequest() && new URL(r.url()).pathname === '/learn/project-idea-mvp');
  await first.press('Enter');
  expect((await documentResponse).ok()).toBe(true);
  await expect(page).toHaveURL('/learn/project-idea-mvp#reader-save-tools');
  const group = page.getByRole('group', { name: 'قسم حفظ نسخة الدرس' });
  await expect(group).toBeFocused();
  await expect(group).toBeInViewport();
  await expect.poll(() => page.evaluate(() => Boolean(navigator.serviceWorker?.controller))).toBe(true);
  const save = group.getByRole('button', { name: 'حفظ للمطالعة بدون إنترنت', exact: true });
  await expect(save).toBeVisible();
  // Wait for the lesson content to load after reconnecting, not just the toolbar.
  await expect(page.locator('.learning-activities')).toHaveAttribute('data-offline-content-version', /^\d+$/);
  await group.focus();
  await page.keyboard.press('Tab');
  await expect(save).toBeFocused();
  await page.keyboard.press('Enter');
  const saved = group.getByRole('button', { name: 'إزالة النسخة المحفوظة بدون إنترنت', exact: true });
  const error = group.getByRole('alert');
  await expect(saved.or(error)).toBeVisible({ timeout: 75_000 });
  if (await error.isVisible()) throw new Error('Offline save was refused: ' + await error.innerText());
  await group.getByRole('link', { name: 'اعرض نسخة هذا الدرس في المحفوظات', exact: true }).press('Enter');
  await expect(page).toHaveURL('/saved#saved-lesson-project-idea-mvp');
  await expect(page.locator('#saved-lesson-project-idea-mvp')).toBeFocused();
  await expect(first).toHaveCount(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('going offline moves focus only when a focused help link disappears', async ({ page, context }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/saved');
  const onlineHelp = page.getByRole('navigation', { name: 'مساعدة الحفظ عند الاتصال' });
  const preflight = onlineHelp.getByRole('link', { name: 'كيف أتأكد من النسخة قبل ما أفصل النت؟' });
  const status = page.getByRole('status', { name: 'حالة الاتصال للمساعدة' });
  const guide = page.locator('summary').filter({ hasText: 'ليش أحيانًا ما بيظهر «تابع من»؟' });
  await expect(page.getByRole('link', { name: 'ابدأ بالموضوع الأول', exact: true })).toBeVisible();
  await preflight.focus();
  await expect(preflight).toBeFocused();

  await context.setOffline(true);
  await expect(onlineHelp).toHaveCount(0);
  await expect(status).toContainText('المتصفح حالياً بدون اتصال');
  await expect(status).toBeFocused();
  await expect(status).toBeInViewport();
  await context.setOffline(false);
  await expect(preflight).toBeFocused();
  await expect(status).toBeEmpty();

  await context.setOffline(true);
  await expect(status).toBeFocused();
  await page.keyboard.press('Shift+Tab');
  await expect(guide).toBeFocused();
  await context.setOffline(false);
  await expect(onlineHelp).toBeVisible();
  await expect(guide).toBeFocused();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('saved lessons lead to shareable course materials without transferring local copies or automatically downloading', async ({ page, context }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  const downloads: string[] = [];
  page.on('download', item => downloads.push(item.suggestedFilename()));
  await page.goto('/saved');
  const help = page.getByRole('navigation', { name: 'مساعدة الحفظ عند الاتصال' });
  await expect(page.getByRole('link', { name: 'ابدأ بالموضوع الأول', exact: true })).toBeVisible();
  const link = help.getByRole('link', { name: 'افتح خيار حزمة مواد الدورة للمشاركة' });
  await expect(link).toHaveAccessibleDescription(/ما بينقلها لزميلك.*بدون سجلاتك أو تخصيصاتك.*ما ببلّش التنزيل/);
  expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await expect(link).toHaveAttribute('href', '/dashboard#course-materials-download');
  await link.focus();
  await context.setOffline(true);
  await expect(link).toHaveCount(0);
  await expect(page.getByRole('status', { name: 'حالة الاتصال للمساعدة' })).toBeFocused();
  await context.setOffline(false);
  await expect(link).toBeFocused();
  await link.press('Enter');
  await expect(page).toHaveURL('/dashboard#course-materials-download');
  await expect(page.getByRole('heading', { name: 'مواد للمشاركة', exact: true })).toBeFocused();
  await expect(page.getByRole('button', { name: 'تنزيل مواد المسار فقط', exact: true })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'نسخة لسجلاتك الخاصة', exact: true })).not.toBeFocused();
  expect(downloads).toEqual([]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('same-day offline saves display distinct local times and can still be sorted by course order', async ({ browser, baseURL }) => {
  test.setTimeout(120_000);
  const context = await browser.newContext({ baseURL, timezoneId: 'Asia/Gaza', viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    const first = { slug: 'project-idea-mvp', time: '2026-12-21T08:15:00.000Z', local: /١٠:١٥/ };
    const second = { slug: 'ai-coding-agent', time: '2026-12-21T09:45:00.000Z', local: /١١:٤٥/ };
    for (const entry of [first, second]) {
      await page.clock.setFixedTime(new Date(entry.time));
      await page.goto('/learn/' + entry.slug);
      await expect.poll(() => page.evaluate(() => Boolean(navigator.serviceWorker?.controller)), { timeout: 20_000 }).toBe(true);
      await page.getByRole('button', { name: 'حفظ للمطالعة بدون إنترنت', exact: true }).press('Enter');
      await expect(page.getByRole('button', { name: 'إزالة النسخة المحفوظة بدون إنترنت', exact: true })).toBeVisible({ timeout: 45_000 });
    }
    await page.goto('/saved');
    await expect(page.locator('#saved-lesson-' + first.slug)).toBeVisible();
    await context.setOffline(true);
    const response = await page.reload();
    expect(response?.fromServiceWorker()).toBe(true);

    const titles = page.locator('article h2[id^="saved-lesson-"]');
    const cardIds = () => titles.evaluateAll(elements => elements.map(element => element.id));
    const timeFor = (slug: string) => page.locator('article').filter({ has: page.locator('#saved-lesson-' + slug) }).locator('time');
    const sort = page.getByRole('combobox', { name: 'رتّب الدروس' });
    await expect(sort).toHaveValue('recent');
    await expect(sort).toHaveAccessibleDescription(/مش وقت آخر قراءة أو رقم إصدارها.*بتوقيت هذا الجهاز/);
    await expect.poll(cardIds).toEqual(['saved-lesson-' + second.slug, 'saved-lesson-' + first.slug]);
    for (const entry of [first, second]) {
      const clock = timeFor(entry.slug);
      await expect(clock).toHaveAttribute('datetime', entry.time);
      await expect(clock).toContainText(entry.local);
      await expect(clock.locator('bdi')).toBeVisible();
    }
    expect((await sort.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await sort.focus();
    await page.keyboard.press('End');
    await expect(sort).toHaveValue('course');
    await expect(sort).toBeFocused();
    await expect.poll(cardIds).toEqual(['saved-lesson-' + first.slug, 'saved-lesson-' + second.slug]);
    await page.keyboard.press('Home');
    await expect(sort).toHaveValue('recent');
    await expect.poll(cardIds).toEqual(['saved-lesson-' + second.slug, 'saved-lesson-' + first.slug]);
    await expect(timeFor(first.slug)).toHaveAttribute('datetime', first.time);
    await expect(timeFor(second.slug)).toHaveAttribute('datetime', second.time);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

test('an exact unsaved lesson number points to save tools only while online', async ({ page, context }) => {
  test.setTimeout(120_000);
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto(lesson);
  await expect.poll(() => page.evaluate(() => Boolean(navigator.serviceWorker?.controller)), { timeout: 20_000 }).toBe(true);
  await page.getByRole('button', { name: 'حفظ للمطالعة بدون إنترنت', exact: true }).press('Enter');
  await expect(page.getByRole('button', { name: 'إزالة النسخة المحفوظة بدون إنترنت', exact: true })).toBeVisible({ timeout: 45_000 });
  await page.goto('/saved');
  await expect(page.locator(id)).toBeVisible();
  const search = page.getByRole('searchbox', { name: 'ابحث في الدروس المحفوظة' });
  const help = page.locator('#saved-exact-lesson-help');
  const direct = page.getByRole('link', { name: 'افتح أدوات حفظ الدرس المطابق', exact: true });
  await search.fill('درس ۹۹۹');
  await expect(help).toHaveCount(0);
  await search.fill('درس ۰۳۱');
  await expect(page.getByText(/في فهرس الدورة: درس 31،/)).toContainText('ما إله نسخة محفوظة في هذا المتصفح');
  await expect(direct).toHaveAttribute('href', '/learn/react-components-state#reader-save-tools');
  await expect(direct).toHaveAccessibleDescription(/الرابط بيفتح أدوات الحفظ فقط/);
  expect((await direct.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await expect(search).toHaveValue('درس ۰۳۱');

  const notice = page.getByText('لفتح فهرس الدورة، اتصل بالإنترنت أولًا.', { exact: true });
  await direct.focus();
  await context.setOffline(true);
  await expect(notice).toBeFocused();
  await expect(notice).toBeInViewport();
  await context.setOffline(false);
  await expect(direct).toBeFocused();

  const catalog = page.getByRole('link', { name: 'تصفّح فهرس الدورة على الموقع', exact: true });
  await catalog.focus();
  await context.setOffline(true);
  await expect(notice).toBeFocused();
  await context.setOffline(false);
  await expect(catalog).toBeFocused();

  await direct.focus();
  await context.setOffline(true);
  await expect(notice).toBeFocused();
  await search.focus();
  await context.setOffline(false);
  await expect(direct).toBeVisible();
  await expect(search).toBeFocused();
  await context.setOffline(true);
  await expect(notice).toBeVisible();
  await expect(search).toBeFocused();
  expect((await page.reload())?.fromServiceWorker()).toBe(true);
  await expect(page.locator(id)).toBeVisible();
  await search.fill('درس ۰۳۱');
  const order = page.getByRole('combobox', { name: 'رتّب الدروس' });
  await order.selectOption('course');
  await expect(help).toContainText('ظهور اسمه هون مش معناه إنك تقدر تقرأه بدون نت');
  await expect(direct).toHaveCount(0);
  await search.press('Enter');
  await expect(page.getByRole('button', { name: 'امسح البحث واعرض القائمة', exact: true })).toBeFocused();
  const edit = page.getByRole('button', { name: 'عدّل البحث بدون مسحه', exact: true });
  expect((await edit.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await page.keyboard.press('Tab');
  await expect(edit).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(search).toBeFocused();
  await expect(search).toBeInViewport();
  await expect(search).toHaveValue('درس ۰۳۱');
  await expect(order).toHaveValue('course');
  await expect(page).toHaveURL('/saved');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  await context.setOffline(false);
  await expect(search).toHaveValue('درس ۰۳۱');
  await direct.press('Enter');
  await expect(page).toHaveURL('/learn/react-components-state#reader-save-tools');
  const save = page.getByRole('button', { name: 'حفظ للمطالعة بدون إنترنت', exact: true });
  await expect(save).toBeEnabled();
  await expect(page.getByRole('button', { name: 'إزالة النسخة المحفوظة بدون إنترنت', exact: true })).toHaveCount(0);

  await page.goBack();
  await expect(page).toHaveURL('/saved');
  await expect(search).toHaveValue('درس ۰۳۱');
  await expect(order).toHaveValue('course');
  await expect(direct).toHaveAttribute('href', '/learn/react-components-state#reader-save-tools');

  await search.fill('درس ۹۹۹');
  await order.selectOption('recent');
  await catalog.press('Enter');
  await expect(page).toHaveURL('/learn');
  await page.goBack();
  await expect(page).toHaveURL('/saved');
  await expect(search).toHaveValue('درس ۹۹۹');
  await expect(order).toHaveValue('recent');
  await expect(page.locator(id)).toHaveCount(0);
  await expect(page.getByText('ما في درس محفوظ مطابق', { exact: true })).toBeVisible();
  await search.press('Escape');
  await expect(page.locator(id)).toBeVisible();
});

test('an empty saved library offers another numbered lesson without auto-saving, with reconnect focus', async ({ page, context }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/saved');
  const area = page.getByRole('region', { name: 'المحفوظات المحلية' });
  await expect(area.getByRole('heading', { name: 'لا توجد مواضيع محفوظة حالياً' })).toBeVisible();
  const choose = area.getByRole('link', { name: 'اختَر درسًا آخر من فهرس الأرقام', exact: true });
  const first = area.getByRole('link', { name: 'ابدأ بالموضوع الأول', exact: true });
  await expect(choose).toHaveAccessibleDescription(/فتح الفهرس أو الدرس ما بحفظه تلقائيًا/);
  expect((await choose.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await expect(choose).toHaveAttribute('href', '/learn#learn-topic-number-index');

  await choose.focus();
  await context.setOffline(true);
  await expect(choose).toHaveCount(0);
  await expect(first).toHaveCount(0);
  const connection = area.getByText('أنت بدون اتصال. أعد الاتصال أولًا لاختيار درس جديد من الفهرس.', { exact: true });
  await expect(connection).toBeFocused();
  await expect(connection).toBeInViewport();
  await context.setOffline(false);
  await expect(choose).toBeFocused();

  await context.setOffline(true);
  await expect(connection).toBeFocused();
  const guide = area.getByRole('link', { name: 'افتح دليل تجربة الدرس بدون نت', exact: true });
  await guide.focus();
  await context.setOffline(false);
  await expect(guide).toBeFocused();
  await choose.press('Enter');
  await expect(page).toHaveURL('/learn#learn-topic-number-index');
  const summary = page.locator('#learn-topic-number-index');
  await expect(summary).toBeFocused();
  const details = summary.locator('..');
  if (!(await details.evaluate(node => (node as HTMLDetailsElement).open))) await summary.press('Enter');
  const selected = details.getByRole('link', { name: /^الموضوع 31\s*:/ });
  await expect(selected).toHaveAttribute('href', '/learn/react-components-state');
  await selected.press('Enter');
  await expect(page).toHaveURL('/learn/react-components-state');
  const save = page.getByRole('button', { name: 'حفظ للمطالعة بدون إنترنت', exact: true });
  await expect(save).toBeVisible();
  await page.goto('/saved');
  await expect(area.getByRole('heading', { name: 'لا توجد مواضيع محفوظة حالياً' })).toBeVisible();
  await expect(area.getByRole('article')).toHaveCount(0);
  const files=area.getByRole('link',{name:'افتح فهرس أسماء ملفات التدريب',exact:true});
  await expect(files).toHaveAttribute('href','/learn/training-files');
  await files.focus();
  await context.setOffline(true);
  await expect(files).toHaveCount(0);
  await expect(connection).toBeFocused();
  await context.setOffline(false);
  await expect(files).toBeFocused();
  await files.press('Enter');
  await expect(page).toHaveURL('/learn/training-files');
  await expect(page.locator('[data-training-kind]')).toHaveCount(77);
  await page.goBack();
  await expect(area.getByRole('heading',{name:'لا توجد مواضيع محفوظة حالياً'})).toBeVisible();
  await expect(area.getByRole('article')).toHaveCount(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});
