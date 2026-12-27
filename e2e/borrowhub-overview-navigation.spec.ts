import { expect, test } from '@playwright/test';
import { PROJECT_STARTER_DRAFTS, PROJECT_TEST_RESULTS_DRAFT } from '../src/data/projectStarterDrafts';

const cases = [
  ['شو القاعدة اللي لازم أثبّتها؟', 'case-rules', 'قواعد العمل الموثقة (9)', 'قواعد العمل الموثقة'],
  ['وين براجع الجداول والمخزون؟', 'case-data', 'جداول المثال الخمسة', 'جداول المثال الخمسة'],
  ['كيف أطبّق المثال على مشروعي؟', 'case-stages', 'اربط المثال بمرحلة مشروعك', 'اربط المثال بمرحلة مشروعك'],
  ['هل ملفات المثال متاحة؟', 'case-files', 'ملفات دراسة الحالة', 'ملفات دراسة الحالة'],
] as const;

for (const javaScriptEnabled of [true, false]) {
  test(`BorrowHub overview shortcuts and return links work on a small phone (JavaScript ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto('/borrowhub');
      const guide = page.getByRole('navigation', { name: 'اختصارات دراسة الحالة' });
      const guideHeading = guide.getByRole('heading');
      await expect(guide.getByRole('link')).toHaveCount(cases.length);
      for (const [label, id, title, regionName] of cases) {
        const link = guide.getByRole('link', { name: label, exact: true });
        await expect(link).toHaveAttribute('href', `#${id}`);
        expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        await link.press('Enter');
        await expect(page).toHaveURL(`/borrowhub#${id}`);
        const region = page.getByRole('region', { name: regionName, exact: true });
        const heading = region.getByRole('heading', { name: title, exact: true });
        await expect(heading).toBeFocused();
        await expect(heading).toBeInViewport();
        await expect.poll(() => heading.evaluate(el => el.getBoundingClientRect().top >=
          (document.querySelector('.site-header-main')?.getBoundingClientRect().bottom ?? 0)
        )).toBe(true);
        const back = region.getByRole('link', { name: 'ارجع لاختصارات دراسة الحالة' });
        expect((await back.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        await back.press('Enter');
        await expect(page).toHaveURL('/borrowhub#case-guide');
        await expect(guideHeading).toBeFocused();
      }
      const files = page.getByRole('region', { name: 'ملفات دراسة الحالة', exact: true });
      await expect(files.getByText('غير متاح: ملف الحالة غير مرفوع').first()).toBeVisible();
      await expect(files.locator('a[download]')).toHaveCount(0);
      await expect(files.getByRole('link', { name: /القوالب العامة/ })).toHaveAttribute('href', '/templates');
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
      const alternative = files.getByRole('complementary', { name: 'بديل عملي للملفات غير المرفوعة' });
      await expect(alternative).toContainText('المسودة ما بتعيد إنشاء ملف الحالة');
      const links = alternative.getByRole('link');
      await expect(links.first()).toHaveAttribute('href', '/templates#starter-project-context');
      const log = links.last();
      expect((await log.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await log.press('Enter');
      await expect(page).toHaveURL('/templates#starter-decisions-log');
      const target = page.locator('#starter-decisions-log');
      await expect(target).toBeFocused();
      await expect(target.locator('..').locator('pre')).toHaveText(PROJECT_STARTER_DRAFTS[1].markdown);
    } finally {
      await context.close();
    }
  });
}

test('the transfer exercise uses the student’s own requirement and an unfilled result sheet without scripts', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/borrowhub');
    await page.getByRole('link', { name: 'كيف أطبّق المثال على مشروعي؟' }).press('Enter');
    const region = page.getByRole('region', { name: 'اربط المثال بمرحلة مشروعك' });
    const summary = region.locator('summary').filter({ hasText: 'جرّب نقل طريقة الاختبار، مش رقم القاعدة' });
    await page.keyboard.press('Tab');
    await expect(summary).toBeFocused();
    expect((await summary.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await page.keyboard.press('Enter');
    const example = summary.locator('..');
    await expect(example).toContainText('الحدّ طلبان نشطان');
    await expect(example).toContainText('حجزًا مؤكّدًا واحدًا لكل نادٍ');
    await expect(example).toContainText('بدون إنشاء حجز إضافي أو تغيير الحجز الموجود');
    const atLimit = example.getByText('عند الحدّ', { exact: true }).locator('..');
    await expect(atLimit).toContainText('اقرأ نفس الحجز وتحقّق إن حالته ما تغيّرت');
    await expect(atLimit).toContainText('المحاولة الجديدة ما أنشأت حجزًا');
    await expect(atLimit).toContainText('أثر المحاولة على الحجوزات لم يُفحص');
    const independentClub = example.getByText('نفس الحدّ، نادٍ مختلف', { exact: true }).locator('..');
    await expect(independentClub).toContainText('لنفس الغرفة المتاحة');
    await expect(independentClub).toContainText('حدّ النادي «أ» ما يمنع طلب النادي «ب»');
    await expect(independentClub).toContainText('حجز «أ» يظلّ كما هو');
    await expect(independentClub).toContainText('على الحساب، أو الفريق، أو النظام كله؟');
    await expect(example).toContainText('المتوقّع لم يُحسم');
    await expect(example).toContainText('لم تُشغّل أي حالة في هذا المثال');
    const rule = example.getByRole('link', { name: 'راجع قاعدة الحدّ في BorrowHub' });
    const target = (await rule.getAttribute('href'))!;
    await rule.press('Enter');
    await expect(page.locator(target)).toBeFocused();
    await expect(page.locator(target)).toContainText('حد أقصى طلبان نشطان للطالب');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    await example.getByRole('link', { name: 'افتح المسودة الفارغة واكتب حالة مشروعك' }).press('Enter');
    await expect(page).toHaveURL('/templates#starter-test-results');
    const draft = page.locator('#starter-test-results');
    await expect(draft).toBeFocused();
    if (await draft.locator('..').getAttribute('open') === null) await draft.press('Enter');
    await expect(draft.locator('..').locator('pre')).toHaveText(PROJECT_TEST_RESULTS_DRAFT.markdown, { useInnerText: true });
  } finally {
    await context.close();
  }
});

test('the unresolved room-booking case leads to the blank decision log, not a fabricated expected outcome', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/borrowhub#case-stages');
    const stage = page.getByRole('region', { name: 'اربط المثال بمرحلة مشروعك' });
    const summary = stage.locator('summary').filter({ hasText: 'جرّب نقل طريقة الاختبار، مش رقم القاعدة' });
    await summary.press('Enter');
    const exercise = summary.locator('..');
    await expect(exercise.getByRole('link', { name: 'افتح المسودة الفارغة واكتب حالة مشروعك' })).toHaveAttribute('href', '/templates#starter-test-results');
    const openQuestion = exercise.locator('dd').filter({ hasText: 'المتوقّع لم يُحسم' });
    await expect(openQuestion).toContainText('هل الطلب المعلّق يُحسب ضمن حدّ النادي؟');
    await expect(openQuestion).toContainText('المسؤول عن الجواب: صاحب المشروع');
    await expect(openQuestion).toContainText('معيار قبول أو رفض الطلب الجديد');
    const logLink = openQuestion.getByRole('link', { name: 'سجّل السؤال المفتوح في مسودة القرارات' });
    expect((await logLink.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await page.keyboard.press('Tab');
    await expect(logLink).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL('/templates#starter-decisions-log');
    const draft = page.locator('#starter-decisions-log');
    await expect(draft).toBeFocused();
    if (await draft.locator('..').getAttribute('open') === null) await draft.press('Enter');
    const model = PROJECT_STARTER_DRAFTS.find(item => item.id === 'starter-decisions-log')!;
    await expect(draft.locator('..').locator('pre')).toHaveText(model.markdown, { useInnerText: true });
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

for (const javaScriptEnabled of [true, false]) {
  test(`each BorrowHub phase has a separate lesson and direct application path (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      const phaseGuide = '/borrowhub#case-stages';
      const phases = [
        ['prd-specification', 'صياغة PRD', 'docs/PRD.md'],
        ['user-flow-modeling', 'نمذجة User Flow', 'docs/user-flow.md'],
        ['relational-erd-design', 'تصميم الجداول و ERD', 'docs/ERD.md'],
        ['screen-inventory', 'جرد الشاشات', 'docs/SCREEN_INVENTORY.md'],
        ['full-stack-journey-testing', 'اختبار الرحلة المتكاملة', 'docs/TEST_RESULTS.md'],
      ];
      await page.goto(phaseGuide);
      for (const [slug, label, output] of phases) {
        const route = '/learn/' + slug;
        const region = page.getByRole('region', { name: 'اربط المثال بمرحلة مشروعك' });
        await expect(region).toContainText('مخرجات تكتبها أنت، مش تنزيلات جاهزة');
        const stepsLink = region.getByRole('link', { name: 'خطوات التطبيق: ' + label, exact: true });
        const card = region.getByRole('article').filter({ has: page.getByRole('link', { name: 'خطوات التطبيق: ' + label, exact: true }) });
        const lessonLink = card.getByRole('link', { name: 'الدرس من البداية: ' + label, exact: true });
        await expect(lessonLink).toHaveAttribute('href', route);
        await expect(card.locator('code bdi[dir="ltr"]')).toHaveText(output);
        await expect(card.locator('a[download]')).toHaveCount(0);
        for (const link of [stepsLink, lessonLink]) expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        await expect(stepsLink).toHaveAttribute('href', route + '#reader-steps');
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
        await stepsLink.press('Enter');
        await expect(page).toHaveURL(route + '#reader-steps');
        const steps = page.getByRole('region', { name: 'خطوات التطبيق على مشروعك', exact: true });
        const heading = steps.getByRole('heading');
        await expect(heading).toBeFocused();
        await expect(heading).toBeInViewport();
        await expect(steps.getByRole('list')).toContainText(output);
        await expect.poll(() => heading.evaluate(el => el.getBoundingClientRect().top >=
          (document.querySelector('.site-header-main')?.getBoundingClientRect().bottom ?? 0)
        )).toBe(true);
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
        await page.goBack();
        await expect(page).toHaveURL(phaseGuide);
      }
    } finally {
      await context.close();
    }
  });
}

for (const javaScriptEnabled of [true, false]) {
  test(`the transfer exercise separates a generic refusal from a verified limit (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 780 } });
    try {
      const page = await context.newPage();
      const downloads: string[] = [];
      page.on('download', download => downloads.push(download.suggestedFilename()));
      await page.goto('/borrowhub#case-stages');
      const stage = page.getByRole('region', { name: 'اربط المثال بمرحلة مشروعك' });
      await stage.getByText('جرّب نقل طريقة الاختبار، مش رقم القاعدة', { exact: true }).press('Enter');
      const exercise = stage.getByText('الطلب انرفض، بس لأي سبب؟', { exact: true }).locator('..');
      await expect(exercise).toBeVisible();
      await expect(exercise).toContainText('ممكن سبب الرفض بس إن الغرفة مش متاحة');
      await expect(exercise).toContainText('أعد تهيئة البيانات');
      await expect(exercise).toContainText('بنفس الدور والغرفة والفترة');
      await expect(exercise).toContainText('إذا التجربة الأولى انرفضت كمان، لا تسجّل إن اختبار الحدّ نجح');
      await expect(stage).toContainText('لم تُشغّل أي حالة في هذا المثال');
      const transfer = stage.getByRole('link', { name: 'افتح المسودة الفارغة واكتب حالة مشروعك' });
      expect((await transfer.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await transfer.press('Enter');
      await expect(page).toHaveURL('/templates#starter-test-results');
      const summary = page.locator('#starter-test-results');
      await expect(summary).toBeFocused();
      const worksheet = summary.locator('..');
      if (await worksheet.getAttribute('open') === null) await summary.press('Enter');
      const source = worksheet.locator('pre');
      await expect(source).toContainText('البداية ومصدر البيانات');
      await expect(source).toContainText('المشاهَد فعليًا');
      await expect(source).not.toContainText('الغرفة مش متاحة');
      expect(downloads).toEqual([]);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
    }
  });
}
