import { test, expect, type Page } from '@playwright/test';
import { PROJECT_TEST_RESULTS_DRAFT } from '../src/data/projectStarterDrafts';

const sessionHeading = /من تصميم Stitch إلى Frontend احترافي/;
const checklistBoxes = (page: Page) => page.locator('.checklist-card input[type="checkbox"]');

test('a partially approved screen yields a bounded task and a blank decision record without scripts', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/stitch-to-frontend#plan');
    const example = page.getByRole('region', { name: 'كيف تختار مهمة إذا جزء من التصميم معتمد؟' });
    await expect(example).toContainText('بطاقة معدّة واحدة بالبيانات الاصطناعية');
    await expect(example).toContainText('اعتماد شكل البطاقة مش قرار عن سلوك الزر');
    await expect(example).toContainText('هل يفتح مراجعة الطلب أو يرسله مباشرة');
    await expect(example).toContainText('لا تربط الزر بإرسال طلب لحد ما ينحسم سلوكه');
    await expect(example).toContainText('سلوك القائمة الفارغة ورسالة الخطأ');
    await expect(example).toContainText('لا تعلّم مسار القائمة كاملًا «جاهز»');
    await expect(example).toContainText('مش تنفيذ أو نتيجة فحص');
    const link = example.getByRole('link', { name: 'وثّق ما شملته الموافقة في مسودة أدلة التصميم' });
    expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await link.press('Enter');
    await expect(page).toHaveURL('/templates#starter-design-evidence');
    const summary = page.locator('#starter-design-evidence');
    await expect(summary).toBeFocused();
    if (await summary.locator('..').getAttribute('open') === null) await summary.press('Enter');
    const draft = summary.locator('..').locator('pre');
    await expect(draft).toContainText('داخل نطاق الموافقة / خارج النطاق / لم يُحسم');
    await expect(draft).toContainText('ما اعتمد من الشكل، وما اعتُمد من سلوك التفاعل');
    await expect(draft).toContainText('السلوك الذي يحتاج اتفاقًا، المهمة التي تنتظره');
    await expect(draft).not.toContainText('يرسله مباشرة');
    await expect(draft).not.toContainText('قائمة المعدات');
  } finally {
    await context.close();
  }
});

test('session page renders the consolidated lecture, contents and authored checklist', async ({ page, context }) => {
  const pageErrors: string[] = [];
  page.on('pageerror', (error) => pageErrors.push(error.message));
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);

  await page.goto('/learn/stitch-to-frontend');

  await expect(page.getByRole('heading', { level: 1, name: sessionHeading })).toBeVisible();
  await expect(page.getByText('جلسة تطبيقية', { exact: true }).first()).toBeVisible();

  const toc = page.getByRole('navigation', { name: 'محتويات الجلسة' });
  await expect(toc.getByRole('list').getByRole('link')).toHaveCount(14);

  await toc.getByRole('link', { name: /Spec Kit/ }).click();
  await expect(page.locator('#spec-kit')).toBeInViewport();
  await expect(page.locator('#prompt-repo-audit')).toBeVisible();
  await expect(page.locator('#prompt-design-brief')).toBeVisible();
  await expect(page.locator('#prompt-diff-review')).toBeVisible();

  const auditPrompt = page.locator('#prompt-repo-audit');
  await auditPrompt.getByRole('button', { name: 'نسخ' }).click();
  await expect(auditPrompt.locator('button.copy-btn')).toContainText('تم النسخ');
  await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toContain('Senior Next.js Architect');

  await expect(page.getByRole('heading', { name: /قائمة فحص قبل اعتماد المشروع/ })).toBeVisible();
  await expect(checklistBoxes(page)).toHaveCount(10);
  await expect(page.getByRole('heading', { name: 'التكليف العملي للمتدربين' })).toBeVisible();

  expect(pageErrors).toEqual([]);
});

test('session checklist persists across reloads without touching topic checklists', async ({ page }) => {
  await page.goto('/learn/stitch-to-frontend');
  await expect(checklistBoxes(page)).toHaveCount(10);

  await checklistBoxes(page).first().check();
  await checklistBoxes(page).nth(4).check();
  await expect(checklistBoxes(page).first()).toBeChecked();

  await page.reload();
  await expect(checklistBoxes(page).first()).toBeChecked();
  await expect(checklistBoxes(page).nth(4)).toBeChecked();
  await expect(checklistBoxes(page).nth(1)).not.toBeChecked();

  await page.goto('/learn/project-idea-mvp');
  const topicChecklist = page.getByRole('group', { name: 'قائمة تحقق التطبيق', exact: true });
  await expect(topicChecklist.getByRole('checkbox').first()).not.toBeChecked();
  await page.goBack();
  await expect(checklistBoxes(page).first()).toBeChecked();
});

test('session links to the prompt library and related topic pages link back', async ({ page }) => {
  await page.goto('/learn/stitch-to-frontend');

  const promptLink = page.getByRole('link', { name: /افتح البرومبت 15 كاملًا/ }).first();
  await expect(promptLink).toHaveAttribute('href', '/prompts/prompt-15-ux-blueprint-screen-inventory');
  await promptLink.click();
  await expect(page).toHaveURL(/\/prompts\/prompt-15-ux-blueprint-screen-inventory$/);
  await expect(page.getByRole('heading', { level: 1 })).toContainText(/UX Blueprint/);

  await page.goto('/learn/nextjs-app-router');
  await expect(page.getByText('هذا الموضوع جزء من جلسة تطبيقية')).toBeVisible();
  await page.getByRole('link', { name: /افتح الجلسة الكاملة/ }).click();
  await expect(page).toHaveURL(/\/learn\/stitch-to-frontend$/);
  await expect(page.getByRole('heading', { level: 1, name: sessionHeading })).toBeVisible();
});

test('session is discoverable from the home page', async ({ page }) => {
  await page.goto('/');
  const banner = page.getByRole('link', { name: /من تصميم Stitch إلى Frontend احترافي/ });
  await expect(banner).toBeVisible();
  await expect(banner).toHaveAttribute('href', '/learn/stitch-to-frontend');
});

test('session page has no horizontal page overflow on mobile', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/learn/stitch-to-frontend');
  await expect(page.getByRole('heading', { level: 1, name: sessionHeading })).toBeVisible();

  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth
  );
  expect(overflow).toBeLessThanOrEqual(1);
});

test('the authored session prints checked and blank marks from its live checklist', async ({ page }) => {
  await page.goto('/learn/stitch-to-frontend');
  const boxes = checklistBoxes(page);
  await boxes.first().check();
  await page.emulateMedia({ media: 'print' });
  const marks = page.locator('.checklist-card .print-checklist-mark');
  await expect(boxes.first()).toBeHidden();
  await expect(marks.first()).toBeVisible();
  await expect(marks.nth(1)).toBeVisible();
  expect(await marks.first().evaluate(el => getComputedStyle(el, '::after').content)).toBe('""');
  expect(await marks.nth(1).evaluate(el => getComputedStyle(el, '::after').content)).toBe('none');
});

for (const javaScriptEnabled of [true, false]) {
  test(`the Stitch session puts its contents before the article on a phone (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      const path = '/learn/stitch-to-frontend';
      await page.goto(path);
      const breadcrumb = page.getByRole('navigation', { name: 'مسار الصفحة' });
      await expect(breadcrumb.getByRole('link', { name: 'مسار التعلم' })).toHaveAttribute('href', '/learn');
      const toc = page.getByRole('navigation', { name: 'محتويات الجلسة' });
      const article = page.locator('article.content-area');
      expect((await toc.boundingBox())!.y).toBeLessThan((await article.boundingBox())!.y);
      await page.getByRole('link', { name: 'انتقل لمحتويات الجلسة' }).press('Enter');
      await expect(page).toHaveURL(path + '#stitch-session-contents');
      const heading = toc.getByRole('heading', { name: 'محتويات الجلسة' });
      await expect(heading).toBeFocused();
      await expect(heading).toBeInViewport();
      await expect(toc.getByRole('list').getByRole('link')).toHaveCount(14);
      const examples = toc.getByRole('group', { name: 'أمثلة حسب سؤالك' });
      await expect(examples.getByRole('link')).toHaveCount(3);
      const plan = examples.getByRole('link', { name: 'شو بنفّذ إذا مش كل الحالات معتمدة؟' });
      expect((await plan.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await plan.press('Enter');
      await expect(page).toHaveURL(path + '#plan-partial-design');
      await expect(page.locator('#plan-partial-design')).toBeFocused();
      await expect(page.locator('#plan-partial-design')).toBeInViewport();
      await article.getByRole('region', { name: 'كيف تختار مهمة إذا جزء من التصميم معتمد؟' }).getByRole('link', { name: 'ارجع لاختصارات الأمثلة' }).press('Enter');
      await expect(page.locator('#stitch-example-index')).toBeFocused();
      const order = examples.getByRole('link', { name: 'كيف بفحص ترتيب التنقّل بالكيبورد؟' });
      expect((await order.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await order.press('Enter');
      await expect(page).toHaveURL(path + '#stitch-mobile-tab-order');
      const orderSummary = page.locator('#stitch-mobile-tab-order');
      await expect(orderSummary).toBeFocused();
      await expect(orderSummary).toBeInViewport();
      if (await orderSummary.locator('..').getAttribute('open') === null) await page.keyboard.press('Enter');
      await orderSummary.locator('..').getByRole('link', { name: 'ارجع لاختصارات الأمثلة' }).press('Enter');
      await expect(page.locator('#stitch-example-index')).toBeFocused();
      const assignment = toc.getByRole('link', { name: /التكليف العملي/ });
      expect((await assignment.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await assignment.press('Enter');
      await expect(page).toHaveURL(path + '#assignment');
      await expect(page.locator('#assignment')).toBeInViewport();
      await article.getByRole('link', { name: 'ارجع لمحتويات الجلسة' }).press('Enter');
      await expect(heading).toBeFocused();
      await expect(heading).toBeInViewport();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
      await page.setViewportSize({ width: 1200, height: 840 });
      expect((await toc.boundingBox())!.x).toBeLessThan((await article.boundingBox())!.x);
      await breadcrumb.getByRole('link', { name: 'مسار التعلم' }).press('Enter');
      await expect(page).toHaveURL('/learn');
    } finally {
      await context.close();
    }
  });
}

for (const javaScriptEnabled of [true, false]) {
  test(`each inline Stitch prompt returns to its exact index row (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      const path = '/learn/stitch-to-frontend';
      await page.goto(path);
      await page.getByRole('link', { name: 'انتقل لفهرس برومبتات الجلسة' }).press('Enter');
      const index = page.getByRole('navigation', { name: 'فهرس البرومبتات' });
      const heading = index.getByRole('heading');
      await expect(heading).toBeFocused();
      await expect(heading).toBeInViewport();
      for (const link of await index.getByRole('link').all()) {
        expect((await link.boundingBox())?.height).toBeGreaterThanOrEqual(44);
      }
      const internal = index.locator('a[href^="#prompt-"]');
      await expect(internal).toHaveCount(5);
      const rows = await internal.all();
      for (const [position, link] of rows.entries()) {
        const hash = (await link.getAttribute('href'))!;
        const returnHash = '#stitch-index-' + hash.slice(1);
        await link.press('Enter');
        await expect(page).toHaveURL(path + hash);
        const target = page.locator(hash);
        await expect(target).toBeFocused();
        await expect(target.locator('pre')).toBeVisible();
        await expect.poll(() => target.evaluate(el => el.getBoundingClientRect().top >=
          (document.querySelector('.site-header-main')?.getBoundingClientRect().bottom ?? 0))).toBe(true);
        const back = target.locator('xpath=following-sibling::a[1]');
        await expect(back).toHaveText('ارجع لمكان هذا البرومبت في الفهرس');
        await expect(back).toHaveAttribute('href', returnHash);
        expect((await back.boundingBox())?.height).toBeGreaterThanOrEqual(44);
        await back.press('Enter');
        await expect(page).toHaveURL(path + returnHash);
        await expect(link).toBeFocused();
        await expect.poll(() => link.evaluate(el => el.getBoundingClientRect().top >=
          (document.querySelector('.site-header-main')?.getBoundingClientRect().bottom ?? 0))).toBe(true);
        if (rows[position + 1]) {
          await page.keyboard.press('Tab');
          await expect(rows[position + 1]).toBeFocused();
        }
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
    }
  });
}

test('the first Stitch assignment task separates empty and failed mock results before opening a blank test sheet', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/stitch-to-frontend');
    await page.getByRole('navigation', { name: 'محتويات الجلسة' }).getByRole('link', { name: /التكليف العملي/ }).press('Enter');
    const disclosure = page.locator('#assignment summary').filter({ hasText: 'مثال: شو أسلّم بعد تنفيذ أول مهمة واجهة؟' });
    await disclosure.press('Enter');
    await expect(disclosure).toBeFocused();
    const example = disclosure.locator('..');
    await expect(example).toContainText('ما بنربط الخادم بهاي المهمة');
    await expect(example).toContainText('ما عندك طلبات لسه');
    await expect(example).toContainText('لا تعرض رسالة الفارغ');
    await expect(example).toContainText('الفحص يخص الواجهة فقط');
    await expect(example).toContainText('«لم يُنفّذ»');
    const next = example.getByRole('link', { name: 'افتح مسودة نتائج اختبار أول مهمة' });
    expect((await next.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    await page.keyboard.press('Tab');
    await expect(next).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL('/templates#starter-test-results');
    const draft = page.locator('#starter-test-results');
    await expect(draft).toBeFocused();
    if (await draft.locator('..').getAttribute('open') === null) await draft.press('Enter');
    await expect(draft.locator('..').locator('pre')).toHaveText(PROJECT_TEST_RESULTS_DRAFT.markdown, { useInnerText: true });
  } finally {
    await context.close();
  }
});

test('the Stitch assignment checks unique accessible names and exact destinations without overclaiming', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/stitch-to-frontend#assignment');
    const question = page.getByText('مثال: رابطان بنفس الاسم. كيف أعرف أي طلب رح يفتح؟', { exact: true });
    expect((await question.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await question.press('Enter');
    await expect(question).toBeFocused();
    const answer = question.locator('..');
    await expect(answer).toContainText('افتح الطلب ١٧');
    await expect(answer).toContainText('افتح الطلب ٢٤');
    await expect(answer).toContainText('شجرة الوصول في المتصفح');
    await expect(answer).toContainText('معرّف السجل اللي فتح');
    await expect(answer).toContainText('لا تسجّل نجاح الخادم أو اختبار قارئ الشاشة');
    await expect(answer).toContainText('نتيجة المثال «لم يُنفّذ»');
    const next = answer.getByRole('link', { name: 'افتح مسودة توثيق أسماء الروابط والتنقّل' });
    await page.keyboard.press('Tab');
    await expect(next).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL('/templates#starter-test-results');
    const draft = page.locator('#starter-test-results');
    await expect(draft).toBeFocused();
    const panel = draft.locator('..');
    if (!await panel.evaluate((element: HTMLDetailsElement) => element.open)) await draft.press('Enter');
    await expect(panel.locator('pre')).toHaveText(PROJECT_TEST_RESULTS_DRAFT.markdown, { useInnerText: true });
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

test('the Stitch assignment distinguishes visual order from keyboard order without scripts', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/stitch-to-frontend#assignment');
    const summary = page.locator('#stitch-mobile-tab-order');
    expect((await summary.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await summary.press('Enter');
    await expect(summary).toBeFocused();
    const example = summary.locator('..');
    await expect(example).toContainText('تنقل التركيز إلى «طبّق الفلتر» قبل حقل الحالة');
    await expect(example.locator('bdi[dir="ltr"]')).toHaveText(['Tab', 'Shift+Tab', 'tabindex']);
    await expect(example).toContainText('لا تعالج الاختلاف بإضافة أرقام موجبة');
    await expect(example).toContainText('فحص الكيبورد ما بيغني عن فحص قارئ الشاشة أو ربط الخادم');
    await expect(example).toContainText('الفحص المقترح «لم يُنفّذ»');
    const link = example.getByRole('link', { name: 'افتح مسودة توثيق ترتيب التنقّل', exact: true });
    await page.keyboard.press('Tab');
    await expect(link).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL('/templates#starter-test-results');
    const draft = page.locator('#starter-test-results');
    await expect(draft).toBeFocused();
    const panel = draft.locator('..');
    if (await panel.getAttribute('open') === null) await draft.press('Enter');
    await expect(panel.locator('pre')).toHaveText(PROJECT_TEST_RESULTS_DRAFT.markdown, { useInnerText: true });
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

test('Start takes a partial design to an independent first task without scripts', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/start');
    const scope = page.getByRole('region', { name: 'الموافقة على لقطة وحدة، مش كل حالات الشاشة؟' });
    const choice = scope.getByRole('link', { name: 'شوف مثال أول مهمة من تصميم معتمد جزئيًا', exact: true });
    await expect(choice).toHaveAccessibleDescription(/مستقلّ عن القرارات المفتوحة.*ببيانات اصطناعية.*أجّل المهمة نفسها.*مش دليل إن الواجهة اشتغلت/);
    expect((await choice.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await choice.press('Enter');
    await expect(page).toHaveURL('/learn/stitch-to-frontend#plan-partial-design');
    await expect(page.locator('#plan-partial-design')).toBeFocused();
    const example = page.getByRole('region', { name: 'كيف تختار مهمة إذا جزء من التصميم معتمد؟' });
    await expect(example).toContainText('مهمة جاهزة إذا كانت مستقلة');
    await expect(example).toContainText('مهمة تنتظر قرارًا');
    await example.getByRole('link', { name: 'وثّق ما شملته الموافقة في مسودة أدلة التصميم' }).press('Enter');
    await expect(page).toHaveURL('/templates#starter-design-evidence');
    const draft = page.locator('summary#starter-design-evidence');
    await expect(draft).toBeFocused();
    const panel = draft.locator('..');
    if (await panel.getAttribute('open') === null) await draft.press('Enter');
    await expect(panel.locator('pre')).toContainText('الحالة المحددة: [اسم الشاشة + حالتها + نسخة التصميم]');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

test('a narrow card check preserves the distinguishing identifier without assuming design approval', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    const path = '/learn/stitch-to-frontend';
    await page.goto(path);
    const shortcuts = page.getByRole('group', { name: 'أمثلة حسب سؤالك' });
    const link = shortcuts.getByRole('link', { name: 'شو لازم يضل مقروء على الجوال؟', exact: true });
    expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await link.press('Enter');
    await expect(page).toHaveURL(path + '#stitch-narrow-identifier');
    const example = page.getByRole('region', { name: 'شو بضل ظاهر من رقم المعدّة على الجوال؟' });
    await expect(example.getByRole('heading')).toBeFocused();
    await expect(example.getByRole('heading')).toBeInViewport();
    await expect(example.locator('bdi[dir="ltr"]')).toHaveText(['CAMERA-KIT-017', 'CAMERA-KIT-018']);
    await expect(example).toContainText('من الرقم الكامل من غير تمرير الصفحة أفقيًا');
    await expect(example).toContainText('بنفس الاسم والحالة');
    await expect(example).toContainText('مش قرار وافق عليه');
    await expect(example).toContainText('مش نتيجة تشغيل');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    await example.getByRole('link', { name: 'ارجع لاختصارات الأمثلة' }).press('Enter');
    await expect(shortcuts.getByRole('heading')).toBeFocused();
    await link.press('Enter');
    await example.getByRole('link', { name: 'سجّل القرار المفتوح لفحص بطاقة الجوال' }).press('Enter');
    await expect(page).toHaveURL('/templates#starter-design-evidence');
    const summary = page.locator('#starter-design-evidence');
    await expect(summary).toBeFocused();
    if (await summary.locator('..').getAttribute('open') === null) await summary.press('Enter');
    await expect(summary.locator('..').locator('pre')).not.toContainText('CAMERA-KIT-017');
  } finally {
    await context.close();
  }
});

for (const javaScriptEnabled of [true, false]) {
  test(`Stitch assignment jumps to each practice and submission criteria by keyboard (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      const path = '/learn/stitch-to-frontend';
      await page.goto(path);
      const assignment = page.getByRole('navigation', { name: 'محتويات الجلسة' }).getByRole('link', { name: /التكليف العملي/ });
      if (javaScriptEnabled) await expect(page.locator('.topic-authored-html')).toHaveAttribute('data-code-copy-ready', '');
      await assignment.press('Enter');
      await expect(page).toHaveURL(path + '#assignment');
      // The enhanced reader focuses the section heading; native navigation
      // focuses the section itself and lets Tab continue into the same content.
      await expect(page.locator(javaScriptEnabled ? '#stitch-assignment-title' : '#assignment')).toBeFocused();
      const nav = page.getByRole('navigation', { name: 'اختصارات التكليف' });
      const shortcuts = nav.getByRole('link');
      await expect(shortcuts).toHaveCount(5);
      for (const shortcut of await shortcuts.all()) {
        const hash = (await shortcut.getAttribute('href'))!;
        const target = page.locator(hash);
        expect((await shortcut.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        await shortcut.press('Enter');
        await expect(page).toHaveURL(path + hash);
        await expect(target).toBeFocused();
        await expect.poll(() => target.evaluate(el => el.getBoundingClientRect().top >=
          (document.querySelector('.site-header-main')?.getBoundingClientRect().bottom ?? 0))).toBe(true);
        const panel = target.locator('..');
        if (await target.evaluate(el => el.tagName === 'SUMMARY') && await panel.getAttribute('open') === null) {
          await page.keyboard.press('Enter');
        }
        const back = panel.getByRole('link', { name: 'ارجع لاختصارات التكليف', exact: true });
        expect((await back.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        await back.press('Enter');
        await expect(page).toHaveURL(path + '#stitch-assignment-index');
        await expect(nav.getByRole('heading')).toBeFocused();
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
    }
  });
}

test('related Stitch session lessons can open the explanation or exact practice steps without scripts', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/stitch-to-frontend');
    const related = page.getByRole('region', { name: 'المواضيع المرتبطة' });
    const groups = related.locator('details');
    await expect(groups).toHaveCount(5);
    for (const group of await groups.all()) {
      const summary = group.locator('summary');
      expect((await summary.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      if (await group.getAttribute('open') === null) await summary.press('Enter');
      for (const link of await group.getByRole('link').all()) {
        expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      }
    }
    const core = groups.filter({ hasText: 'الأساس التقني' });
    const row = core.getByRole('listitem').filter({ has: page.locator('a[href="/learn/nextjs-app-router"]') });
    const full = row.locator('a[href="/learn/nextjs-app-router"]');
    const practice = row.getByRole('link', { name: /^خطوات التطبيق:/ });
    await full.focus();
    await page.keyboard.press('Tab');
    await expect(practice).toBeFocused();
    await practice.press('Enter');
    await expect(page).toHaveURL('/learn/nextjs-app-router#reader-steps');
    await expect(page.locator('#reader-steps')).toBeFocused();
    await expect(page.locator('#reader-steps')).toBeInViewport();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

test('Stitch example preserves different status meanings in forced colors without scripts', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/stitch-to-frontend#assignment');
    const jump = page.getByRole('navigation', { name: 'اختصارات التكليف' }).getByRole('link', { name: 'تمييز الحالات بدون لون' });
    await jump.press('Enter');
    const summary = page.locator('#stitch-status-without-color');
    await expect(summary).toBeFocused();
    const panel = summary.locator('..');
    if (await panel.getAttribute('open') === null) await summary.press('Enter');
    const preview = panel.getByRole('list', { name: 'معاينة نص حالتي الطلب' });
    const first = preview.getByRole('listitem').filter({ hasText: 'طلب تجريبي ١٧' });
    const last = preview.getByRole('listitem').filter({ hasText: 'طلب تجريبي ٢٤' });
    const backgrounds = () => preview.locator('[data-stitch-status-label]').evaluateAll(nodes =>
      nodes.map(node => getComputedStyle(node).backgroundColor));
    expect(new Set(await backgrounds()).size).toBe(2);
    await page.emulateMedia({ forcedColors: 'active' });
    expect(await page.evaluate(() => matchMedia('(forced-colors: active)').matches)).toBe(true);
    expect(new Set(await backgrounds()).size).toBe(1);
    await expect(first.getByText('قيد المراجعة', { exact: true })).toBeVisible();
    await expect(last.getByText('الحالة غير معروفة: تعذّر تحميلها', { exact: true })).toBeVisible();
    await expect(panel).toContainText('هذا مش رفض');
    await expect(panel).toContainText('مش دليل إن الخادم رجّع الحالة أو إن قارئ الشاشة أعلنها');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    const link = panel.getByRole('link', { name: 'افتح مسودة لتوثيق فحص الحالات' });
    expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await link.press('Enter');
    await expect(page).toHaveURL('/templates#starter-test-results');
    const draft = page.locator('#starter-test-results');
    if (await draft.locator('..').getAttribute('open') === null) await draft.press('Enter');
    await expect(draft.locator('..').locator('pre')).toHaveText(PROJECT_TEST_RESULTS_DRAFT.markdown, { useInnerText: true });
  } finally {
    await context.close();
  }
});

for (const javaScriptEnabled of [true, false]) {
  test(`first UI task separates a visual badge from an unresolved business rule (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto('/learn/stitch-to-frontend#plan-partial-design');
      const example = page.getByRole('region', { name: 'كيف تختار مهمة إذا جزء من التصميم معتمد؟' });
      const summary = example.getByText('شكل شارة «متاحة» معتمد. مين بقرّر متى تظهر؟', { exact: true });
      expect((await summary.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await summary.press('Enter');
      const details = summary.locator('..');
      await expect(details).toHaveAttribute('open', '');
      await expect(details).toContainText('معدّة موجودة على الرف ومحجوزة لطالب آخر');
      await expect(details).toContainText('لا تستنتج الحالة من وجود المعدّة على الرف');
      await expect(details).toContainText('سجّل قرار الربط «لم يُحسم»');
      await expect(details).toContainText('فحص عرض شارة ببيانات اصطناعية ما يثبت إن النظام حسب التوفّر');
      await expect(details).toContainText('لم يُشغّل فحص في المثال');
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
      const plan = details.getByRole('link', { name: 'اكتب مهمة العرض ومهمة الربط في خطة الواجهة' });
      expect((await plan.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await page.keyboard.press('Tab');
      await expect(plan).toBeFocused();
      await plan.press('Enter');
      await expect(page).toHaveURL('/learn/frontend-architecture-planning#reader-steps');
      const target = page.getByRole('heading', { name: 'خطوات التطبيق على مشروعك', exact: true });
      await expect(target).toBeFocused();
      await expect(target).toBeInViewport();
    } finally {
      await context.close();
    }
  });
}
