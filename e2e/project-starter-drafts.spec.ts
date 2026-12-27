import { readFile } from 'node:fs/promises';
import { AUTHORED_PROJECT_DRAFTS } from '../src/data/projectStarterDrafts';
import { expect, test } from '@playwright/test';

test('starter drafts contain their Markdown and lead to the next lesson while unavailable references offer no download', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto('/templates');
  const shortcut = page.getByRole('link', { name: /ابدأ بمسودة قابلة للنسخ/ });
  await shortcut.focus();
  await shortcut.press('Enter');
  await expect(page).toHaveURL(/#template-starters$/);
  const starters = page.getByRole('region', { name: 'مسودات لبدء مشروعك' });
  await expect(starters).toBeFocused();
  await expect(starters).toContainText('مستقلة عن القوالب المرجعية');
  await expect(starters.locator('details:has(> summary[id^="starter-"])')).toHaveCount(3);

  for (const [file, lesson, markers] of [
    ['docs/PROJECT_CONTEXT.md', '/learn/project-idea-mvp', ['ما نعرفه وما نفترضه', 'النتيجة التي يمكن ملاحظتها']],
    ['docs/DECISIONS_LOG.md', '/learn/discovery-grill-me', ['مصدر الموافقة', '## سؤال مفتوح', 'docs/PROJECT_CONTEXT.md']],
    ['docs/PRD_REVIEW.md', '/learn/prd-specification', ['التصحيح المقترح', 'أو لم يُحسم', 'أو لم يُفحص', 'ليست دليلًا على أن الميزة تعمل']],
  ] as const) {
    const draft = starters.locator('details:has(> summary[id^="starter-"])').filter({ has: page.locator('summary code', { hasText: file }) });
    const summary = draft.locator(':scope > summary');
    await summary.focus();
    await summary.press('Enter');
    const markdown = draft.locator('pre');
    for (const marker of markers) await expect(markdown).toContainText(marker);
    await draft.getByRole('button', { name: 'نسخ المسودة' }).click();
    await expect(draft.getByRole('status')).toHaveText('تم نسخ المسودة.');
    await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe(await markdown.textContent());
    await expect(draft.getByRole('link', { name: /^افتح درس/ })).toHaveAttribute('href', lesson);
  }
  await expect(page.locator('article a[download]')).toHaveCount(0);
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
});

test('blocked copy allows manual selection of the exact complete draft without reporting success', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', { value: { writeText: () => Promise.reject(new Error('Blocked')) } });
  });
  await page.goto('/templates#template-starters');
  const starters = page.getByRole('region', { name: 'مسودات لبدء مشروعك' });
  const draft = starters.locator('details:has(> summary[id^="starter-"])').filter({ has: page.locator('summary code', { hasText: 'docs/DECISIONS_LOG.md' }) });
  await draft.locator(':scope > summary').click();
  const copy = draft.getByRole('button', { name: 'نسخ المسودة' });
  await copy.focus();
  await page.keyboard.press('Enter');
  await expect(copy).toBeFocused();
  await expect(draft.getByRole('status')).toContainText('تعذر النسخ التلقائي');
  await expect(draft.getByText('تم النسخ ✓', { exact: true })).toHaveCount(0);

  const select = draft.getByRole('button', { name: 'تحديد نص المسودة' });
  await select.focus();
  await page.keyboard.press('Enter');
  const manual = draft.getByRole('textbox', { name: 'نص المسودة للنسخ اليدوي' });
  await expect(manual).toBeFocused();
  await expect(manual).toHaveAttribute('readonly', '');
  expect((await select.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await expect.poll(() => manual.evaluate((area: HTMLTextAreaElement) => area.value.slice(area.selectionStart, area.selectionEnd)))
    .toBe(await draft.locator('pre').textContent());
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
});

test('start leads directly to the context draft and its next draft by keyboard', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto('/start');
  const contextLink = page.getByRole('link', { name: 'افتح مسودة سياق المشروع' });
  await contextLink.focus();
  await contextLink.press('Enter');

  await expect(page).toHaveURL(/\/templates#starter-project-context$/);
  const contextSummary = page.locator('#starter-project-context');
  const decisionsSummary = page.locator('#starter-decisions-log');
  await expect(contextSummary).toBeFocused();
  await expect(contextSummary.locator('..')).toHaveAttribute('open', '');
  await expect(decisionsSummary.locator('..')).not.toHaveAttribute('open', '');

  const next = contextSummary.locator('..').getByRole('link', { name: /بعد كتابة السياق/ });
  await next.focus();
  await next.press('Enter');
  await expect(page).toHaveURL(/#starter-decisions-log$/);
  await expect(decisionsSummary).toBeFocused();
  await expect(decisionsSummary).toBeInViewport();
  await expect(decisionsSummary.locator('..')).toHaveAttribute('open', '');
  await expect(decisionsSummary.locator('..').locator('pre')).toContainText('## سؤال مفتوح');

  const reviewLink = decisionsSummary.locator('..').getByRole('link', { name: /بعد كتابة PRD/ });
  await reviewLink.focus();
  await reviewLink.press('Enter');
  await expect(page).toHaveURL(/#starter-prd-review$/);
  const reviewSummary = page.locator('#starter-prd-review');
  await expect(reviewSummary).toBeFocused();
  await expect(reviewSummary).toBeInViewport();
  await expect(reviewSummary.locator('..').locator('pre')).toContainText('## إعادة المراجعة');
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
});

test('a standalone draft link can still find and expand its native summary without JavaScript', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } });
  try {
    const page = await context.newPage();
    await page.goto('/templates#starter-decisions-log');
    const summary = page.locator('#starter-decisions-log');
    await expect(summary).toBeInViewport();
    await summary.click();
    await expect(summary.locator('..').locator('pre')).toContainText('## سؤال مفتوح');
  } finally {
    await context.close();
  }
});

test('the handoff lesson points to a separate copyable evidence draft', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/learn/project-handoff-package');
  await page.getByRole('link', { name: /افتح مسودة تسليم المشروع/ }).press('Enter');
  await expect(page).toHaveURL('/templates#starter-handoff');
  const section = page.getByRole('region', { name: 'مسودة للتسليم' });
  const summary = section.locator('#starter-handoff');
  await expect(summary).toBeFocused();
  await expect(summary).toBeInViewport();
  const draft = section.locator('pre');
  await expect(draft).toContainText('فحص الاستلام من نسخة نظيفة');
  await expect(draft).toContainText('النتيجة الفعلية أو لم يُفحص + السبب');
  await expect(draft).toContainText('معرّف commit أو وسم الإصدار');
  await expect(draft).toContainText('## افصل أدلة الاستلام');
  await expect(draft).toContainText('النشر التالي: [المسؤول، بيئة الاختبار المصرّح بها');
  expect((await draft.textContent())?.match(/الحالة: لم يُفحص/g)).toHaveLength(3);
  await section.getByRole('button', { name: 'نسخ المسودة' }).press('Enter');
  await expect(section.getByRole('status')).toHaveText('تم نسخ المسودة.');
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(await draft.textContent());
  await expect(section.getByRole('link', { name: 'افتح درس تسليم المشروع' })).toHaveAttribute('href', '/learn/project-handoff-package');
  await expect(section.getByRole('link', { name: 'شوف مثال فرق الكود والموقع وصلاحية النشر' })).toHaveAttribute('href', '/learn/project-handoff-package#handoff-three-deliverables');
  await expect(page.getByRole('region', { name: 'مسودات لبدء مشروعك' }).locator('details:has(> summary[id^="starter-"])')).toHaveCount(3);
  await expect(page.locator('article a[download]')).toHaveCount(0);
});

test('the handoff draft exposes its complete text when copying is blocked', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', { value: { writeText: () => Promise.reject(new Error('Blocked')) } });
  });
  await page.goto('/templates#starter-handoff');
  const section = page.getByRole('region', { name: 'مسودة للتسليم' });
  const copy = section.getByRole('button', { name: 'نسخ المسودة' });
  await copy.press('Enter');
  await expect(copy).toBeFocused();
  await expect(section.getByRole('status')).toContainText('تعذر النسخ التلقائي');
  await expect(section.getByText('تم النسخ ✓', { exact: true })).toHaveCount(0);
  await section.getByRole('button', { name: 'تحديد نص المسودة' }).press('Enter');
  const manual = section.getByRole('textbox', { name: 'نص المسودة للنسخ اليدوي' });
  await expect(manual).toBeFocused();
  expect(await manual.evaluate((field: HTMLTextAreaElement) => field.value.slice(field.selectionStart, field.selectionEnd)))
    .toBe(await section.locator('pre').textContent());
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
});

test('testing lesson opens a copyable draft with evidence scoped to each test', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/learn/full-stack-journey-testing');
  const example = page.getByRole('region', { name: 'مثال: العملية انرفضت، هل الاختبار فشل؟' });
  await expect(example).toContainText('مش نتيجة تشغيل');
  await expect(example.getByRole('listitem')).toHaveCount(3);
  await expect(example).toContainText('رجع الرفض المتوقع، بس انضاف سجل');
  await expect(example).toContainText('اكتب نتيجة الواجهة في بطاقة ثانية');
  await example.getByRole('link', { name: /افتح مسودة نتائج الاختبارات/ }).press('Enter');
  await expect(page).toHaveURL('/templates#starter-test-results');
  const section = page.getByRole('region', { name: 'مسودة لتوثيق الاختبارات' });
  const summary = section.locator('#starter-test-results');
  await expect(summary).toBeFocused();
  await expect(summary).toBeInViewport();
  await expect(summary).toContainText('docs/TEST_RESULTS.md');
  const draft = section.locator('pre');
  await expect(draft).toContainText('المشاهَد فعليًا');
  await expect(draft).toContainText('الدليل أو سبب عدم التشغيل');
  await expect(draft).toContainText('ما الذي لا تثبته هذه النتيجة؟');
  await section.getByRole('button', { name: 'نسخ المسودة' }).press('Enter');
  await expect(section.getByRole('status')).toHaveText('تم نسخ المسودة.');
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(await draft.textContent());
  await expect(section.getByRole('link', { name: /افتح درس نتائج الاختبارات/ })).toHaveAttribute('href', '/learn/full-stack-journey-testing');
  await expect(section.locator('pre')).toContainText('معيار القبول ونسخته');
  const traceLink = section.getByRole('link', { name: 'شوف كيف تربط معيار القبول بنتيجة الاختبار' });
  await expect(traceLink).toHaveAttribute('href', '/learn/srs#srs-trace-evidence-title');
  await expect(page.getByRole('region', { name: 'مسودات لبدء مشروعك' }).locator('details:has(> summary[id^="starter-"])')).toHaveCount(3);
  await expect(page.locator('article a[download]')).toHaveCount(0);
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
  await traceLink.press('Enter');
  await expect(page).toHaveURL('/learn/srs#srs-trace-evidence-title');
  await expect(page.locator('#srs-trace-evidence-title')).toBeFocused();
});

test('handoff links to the testing draft and provides manual selection when copying is blocked', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', { value: { writeText: () => Promise.reject(new Error('Blocked')) } });
  });
  await page.goto('/templates#starter-handoff');
  await page.getByRole('region', { name: 'مسودة للتسليم' })
    .getByRole('link', { name: /بدك تسجّل تفاصيل الفحص/ }).press('Enter');
  await expect(page).toHaveURL('/templates#starter-test-results');
  await expect(page.locator('#starter-test-results')).toBeFocused();
  const section = page.getByRole('region', { name: 'مسودة لتوثيق الاختبارات' });
  const copy = section.getByRole('button', { name: 'نسخ المسودة' });
  await copy.press('Enter');
  await expect(copy).toBeFocused();
  await expect(section.getByRole('status')).toContainText('تعذر النسخ التلقائي');
  await section.getByRole('button', { name: 'تحديد نص المسودة' }).press('Enter');
  const manual = section.getByRole('textbox', { name: 'نص المسودة للنسخ اليدوي' });
  await expect(manual).toBeFocused();
  expect(await manual.evaluate((field: HTMLTextAreaElement) => field.value.slice(field.selectionStart, field.selectionEnd)))
    .toBe(await section.locator('pre').textContent());
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
});

for (const javaScriptEnabled of [true, false]) {
  test(`the test-results illustration keeps earlier failure and untested browsers separate from a passing retest (JavaScript ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      if (javaScriptEnabled) await context.grantPermissions(['clipboard-read', 'clipboard-write']);
      const page = await context.newPage();
      await page.goto('/templates');
      const section = page.getByRole('region', { name: 'مسودة لتوثيق الاختبارات' });
      const toggle = section.getByText('مثال: ليش ما نمسح نتيجة الاختبار القديمة بعد الإصلاح؟', { exact: true });
      expect((await toggle.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await toggle.press('Enter');
      await expect(toggle).toBeFocused();
      const illustration = toggle.locator('..');
      await expect(illustration).toHaveAttribute('open', '');
      await expect(illustration).toContainText('مثال افتراضي من BorrowHub');
      for (const [run, status] of [
        ['١. النسخة أ · Chromium', 'فشل.'],
        ['٢. النسخة ب · Chromium', 'نجح في هذه المحاولة.'],
        ['٣. النسخة ب · Safari', 'لم يُنفّذ.'],
      ] as const) {
        await expect(illustration.getByText(run, { exact: true }).locator('..').getByText(status, { exact: true })).toBeVisible();
      }
      await expect(illustration.getByText(/معرّف الحالة TEST-001/)).toContainText('حطّ رابط سجل RUN-01');
      await expect(illustration.getByText(/معرّف الحالة TEST-001/)).toContainText('باسم RUN-02');
      await expect(illustration).toContainText('نجاح القائمة الفاضية ما بيثبت إن مشكلة القائمة اللي فيها طلب قديم انحلّت');
      await expect(illustration).toContainText('أعد الحالة الأصلية ببيانات اصطناعية');
      await expect(illustration).toContainText('تأكّد إن كل حساب بيعرض طلبه، وطلب الحساب الآخر مش ظاهر');
      await expect(illustration).toContainText('فصل القوائم بين الحسابات: لم يُفحص');
      await expect(illustration).toContainText('إعادة الزميل: لم تُنفّذ؛ ملف بيانات البداية ناقص');
      await expect(illustration).toContainText('خليه يعيد الحالة بمحاولة مستقلة');
      const jump = illustration.getByRole('link', { name: 'ارجع لمسودة تسجيل المحاولات' });
      expect((await jump.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await jump.press('Enter');
      await expect(page).toHaveURL('/templates#starter-test-results');
      await expect(page.locator('#starter-test-results')).toBeFocused();
      await expect(illustration).toHaveAttribute('open', '');
      const draft = section.locator('details:has(> summary[id^="starter-"])').filter({ has: page.locator('#starter-test-results') });
      if (await draft.getAttribute('open') === null) await draft.locator(':scope > summary').press('Enter');
      const source = draft.getByLabel('نص مسودة نتائج الاختبارات', { exact: true });
      await expect(source).toContainText('المحاولة السابقة إن كانت إعادة فحص');
      await expect(source).toContainText('[ما تغيّر في النسخة أو بيانات البداية أو الإعداد');
      await expect(source).not.toContainText('قائمة فاضية');
      await expect(source).toContainText('معرّف محاولته ونتيجتها، أو آخر خطوة وعائق');
      await expect(source).toContainText('معرّف سجل اصطناعي، وما رصدته قبل العملية وبعدها، وكيف تحقّقت بقراءة مستقلة / لم يُفحص / لا ينطبق');
      await expect(source).toContainText('ظهور رسالة رفض أو نجاح لا يثبت وحده');
      await expect(source).not.toContainText('ملف بيانات البداية ناقص');
      await expect(source).not.toContainText('مثال افتراضي من BorrowHub');
      await expect(source).not.toContainText('RUN-01');
      if (javaScriptEnabled) {
        const copy = draft.getByRole('button', { name: 'نسخ المسودة: TEST_RESULTS.md', exact: true });
        await expect(copy).toBeEnabled();
        await copy.press('Enter');
        await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe(await source.textContent());
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
    }
  });
}


test('all six authored drafts download byte-for-byte without JavaScript or a network after opening', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, acceptDownloads: true, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/templates');
    await expect(page.locator('details:has(> summary[id^="starter-"]) a[download]')).toHaveCount(AUTHORED_PROJECT_DRAFTS.length);
    await expect(page.locator('article a[download]')).toHaveCount(0);
    let downloads = 0;
    page.on('download', () => downloads++);
    await context.setOffline(true);
    for (const [index, draft] of AUTHORED_PROJECT_DRAFTS.entries()) {
      const summary = page.locator('#' + draft.id);
      await summary.press('Enter');
      const panel = summary.locator('..');
      const filename = draft.path.split('/').at(-1);
      const link = panel.getByRole('link', { name: 'تنزيل المسودة: ' + filename, exact: true });
      await expect(link).toHaveText('تنزيل المسودة: ' + filename);
      await expect(link).toHaveAccessibleDescription(/مسودة للتعبئة:.*مش المثال المحلول.*ما بينشئ الملف أو بيعدّل شي بمشروعك/);
      await expect(link.locator('bdi')).toHaveAttribute('dir', 'ltr');
      const locations = panel.locator('dl[aria-label="اسم التنزيل ومكانه المقترح"]');
      await expect(locations.locator('dt')).toHaveText(['اسم الملف اللي رح تنزّله', 'المسار المقترح من جذر مشروعك']);
      await expect(locations.locator('dd bdi[dir="ltr"]')).toHaveText([filename!, draft.path]);
      await expect(link).toHaveAccessibleDescription(new RegExp('المسار المقترح من جذر مشروعك ' + draft.path.replace('.', '[.]')));
      await expect(panel.getByText(/إذا عندك ملف بنفس المسار/)).toContainText(draft.path);
      await expect(panel.getByText(/التنزيل بشتغل بدونه/)).toBeVisible();
      await expect(panel.getByRole('button', { name: 'نسخ المسودة: ' + filename, exact: true })).toBeDisabled();
      expect((await link.boundingBox())?.height).toBeGreaterThanOrEqual(44);
      // Tab from an expanded summary reaches the download before the long preview.
      await expect(summary).toBeFocused();
      await page.keyboard.press('Tab');
      await expect(link).toBeFocused();
      const preview = panel.getByRole('link', { name: 'اقرأ نص المسودة قبل التنزيل', exact: true });
      const back = panel.getByRole('link', { name: 'ارجع لخيار تنزيل نفس المسودة', exact: true });
      for (const jump of [preview, back]) expect((await jump.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await page.keyboard.press('Tab');
      await expect(preview).toBeFocused();
      await page.keyboard.press('Enter');
      const source = panel.locator('pre');
      await expect(page).toHaveURL('/templates#preview-' + draft.id);
      await expect(source).toBeFocused();
      await expect(source).toBeInViewport();
      expect(await source.textContent()).toBe(draft.markdown);
      await page.keyboard.press('Tab');
      await expect(back).toBeFocused();
      await page.keyboard.press('Enter');
      await expect(page).toHaveURL('/templates#download-' + draft.id);
      await expect(link).toBeFocused();
      expect(downloads).toBe(index);
      const [download] = await Promise.all([page.waitForEvent('download'), page.keyboard.press('Enter')]);
      await page.keyboard.press('Tab');
      await expect(preview).toBeFocused();
      await page.keyboard.press('Tab');
      await expect(panel.getByRole('link', { name: 'ارجع لنفس الملف في فهرس المسودات', exact: true })).toBeFocused();
      await page.keyboard.press('Tab');
      await expect(panel.getByRole('link', { name: 'افتح خطوات تطبيق المسودة في الدرس', exact: true })).toBeFocused();
      await page.keyboard.press('Tab');
      const guideToggle = panel.getByText('كيف أضيف المسودة لمشروعي بدون ما أضيّع شغلي؟', { exact: true });
      await expect(guideToggle).toBeFocused();
      await guideToggle.press('Enter');
      await expect(guideToggle.locator('..').getByRole('listitem').first()).toContainText(draft.path);
      await page.keyboard.press('Tab');
      await expect(panel.locator('pre')).toBeFocused();
      expect(download.suggestedFilename()).toBe(filename);
      expect(await download.failure()).toBeNull();
      const bytes = await readFile(await download.path(), 'utf8');
      expect(bytes).toBe(draft.markdown);
      if (draft.id === 'starter-design-evidence') {
        expect(bytes).toContain('الحالة المحددة: [اسم الشاشة + حالتها + نسخة التصميم]');
        expect(bytes).toContain('داخل نطاق الموافقة / خارج النطاق / لم يُحسم');
        expect(bytes).toContain('الحالات الباقية: [ما يحتاج قرارًا، ومن يراجعه، أو لا ينطبق]');
        expect(bytes).toContain('ولا تثبت أن تفاعلها شُغّل في التطبيق');
        expect(bytes).not.toContain('قائمة المعدات');
      }
      if (draft.id === 'starter-test-results') {
        expect(bytes).toContain('الأثر على البيانات إذا كان مطلوبًا: [معرّف سجل اصطناعي');
        expect(bytes).toContain('إذا فحصت الرسالة فقط، اكتب أن أثر العملية على البيانات لم يُفحص.');
        expect(bytes).not.toContain('حدّ النادي');
      }
      if (draft.id === 'starter-project-context') {
        expect(bytes).toContain('## تجربة رسم مبكّرة (اختياري)');
        expect(bytes).toContain('النتيجة قبل أي مساعدة: [ما رصدته / لم تُنفّذ المحاولة]');
        expect(bytes).toContain('إذا قدّمت تلميحًا: [التلميح وما رصدته بعده / لم تُقدَّم مساعدة]');
        expect(bytes).not.toContain('وصل للإجابة بمساعدة');
        expect(bytes).not.toContain('ثلاث قطع');
      }
      expect(await panel.locator('pre').textContent()).toBe(draft.markdown);
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

test('a change to the acceptance criterion does not inherit the old passing result', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/templates');
    const section = page.getByRole('region', { name: 'مسودة لتوثيق الاختبارات' });
    await section.getByText('مثال: ليش ما نمسح نتيجة الاختبار القديمة بعد الإصلاح؟', { exact: true }).press('Enter');
    const jump = section.getByRole('link', { name: 'طيب، شو لو المعيار نفسه تغيّر؟' });
    expect((await jump.boundingBox())?.height).toBeGreaterThanOrEqual(44);
    await jump.press('Enter');
    await expect(page).toHaveURL('/templates#qa-criterion-change');
    const summary = page.locator('#qa-criterion-change');
    await expect(summary).toBeFocused();
    const example = summary.locator('..');
    if (!(await example.evaluate((node: HTMLDetailsElement) => node.open))) await summary.press('Enter');
    await expect(example.getByText(/نجاح المعيار الأول بضل في سجله/)).toContainText('لم تُنفّذ');
    await expect(example.getByText(/وثّق صيغة معيار القبول القديمة والجديدة/)).toBeVisible();
    const effective = example.getByRole('region', { name: 'الشرط الجديد للحجوزات الجديدة فقط. شو بنفحص بالقديمة؟', exact: true });
    await expect(effective.getByRole('definition').nth(0)).toHaveText('بعد ٢٠ دقيقة من إنشائه: متوقّع يظل التعديل متاحًا.');
    await expect(effective.getByRole('definition').nth(1)).toHaveText('بعد ٢٠ دقيقة من إنشائه: متوقّع يرفض التعديل حسب شرط المثال الجديد.');
    await expect(effective).toContainText('نجاح فحص الحجز الجديد ما بيثبت إن التطبيق حافظ على حق تعديل القديم');
    await expect(effective).toContainText('سجّلها سؤالًا مفتوحًا');
    await expect(effective).toContainText('الحالتان لم تُختبرا');

    await example.getByRole('link', { name: 'ارجع للمسودة وسجّل نسخة المعيار' }).press('Enter');
    const draft = page.locator('#starter-test-results');
    await expect(draft).toBeFocused();
    const panel = draft.locator('..');
    if (!(await panel.evaluate((node: HTMLDetailsElement) => node.open))) await draft.press('Enter');
    const source = panel.getByLabel('نص مسودة نتائج الاختبارات', { exact: true });
    await expect(source).toContainText('مرجع الصيغة السابقة والجديدة، وما يتطلب فحصًا جديدًا');
    await expect(source).not.toContainText('الفحص السابق ما حدّث الصفحة');
    await expect(source).toContainText('وقت السريان ومرجعه، وقت إنشاء كل سجل اصطناعي');
    await expect(source).not.toContainText('بعد ٢٠ دقيقة من إنشائه');
    await expect(example).toHaveAttribute('open', '');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

test('reference search opens only the matching published project draft without downloading', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/templates');
  const search = page.getByRole('search', { name: 'بحث القوالب المرجعية' });
  const field = search.getByRole('searchbox');
  const result = search.getByRole('link', { name: /^افتح مسودة المشروع/ });
  for (const wrong of ['https://example.invalid/docs/DECISIONS_LOG.md', '../docs/DECISIONS_LOG.md', 'notes/DECISIONS_LOG.md', 'DECISIONS_LOG.md.old']) {
    await field.fill(wrong);
    await expect(result).toHaveCount(0);
  }
  for (const { id, path } of AUTHORED_PROJECT_DRAFTS) {
    const file = path.split('/').at(-1)!;
    for (const query of ['  ' + file.toUpperCase() + '  ', '`' + path + '`']) {
      await field.fill(query);
      await expect(result).toHaveAttribute('href', '#' + id);
      await expect(result.locator('bdi')).toHaveText(path);
      await expect(result.locator('bdi')).toHaveAttribute('dir', 'ltr');
      await field.press('Enter');
      await expect(result).toBeFocused();
      await expect(page).toHaveURL('/templates');
    }
  }
  await field.fill('decisions_log.MD');
  await expect(search.getByRole('status')).toContainText('مسودة مشروع فارغة، مش بطاقة مرجعية أو قالب محاضرة');
  expect((await result.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  let downloads = 0;
  page.on('download', () => downloads++);
  await field.press('Enter');
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL('/templates#starter-decisions-log');
  const summary = page.locator('#starter-decisions-log');
  const panel = summary.locator('..');
  await expect(summary).toBeFocused();
  const blank = panel.getByLabel('نص مسودة سجل القرارات', { exact: true });
  await expect(blank).toContainText('صاحب القرار');
  expect(downloads).toBe(0);
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    panel.getByRole('link', { name: 'تنزيل المسودة: DECISIONS_LOG.md', exact: true }).press('Enter'),
  ]);
  expect(await readFile(await download.path(), 'utf8')).toBe(await blank.textContent());
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('all six project filenames have direct native bookmarks when template search cannot run', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/templates#reference-template-finder-title');
    await expect(page.getByRole('search')).toHaveCount(0);
    const index = page.getByRole('list', { name: 'أسماء مسودات المشروع' });
    await expect(index.getByRole('link')).toHaveCount(6);
    let downloads = 0;
    page.on('download', () => downloads++);
    for (const { id, path, title } of AUTHORED_PROJECT_DRAFTS) {
      const link = index.getByRole('link', { name: `${title}: ${path}`, exact: true });
      await expect(link).toHaveAttribute('href', '#' + id);
      await expect(link.locator('bdi')).toHaveAttribute('dir', 'ltr');
      expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await link.press('Enter');
      await expect(page).toHaveURL('/templates#' + id);
      const summary = page.locator('summary#' + id);
      await expect(summary).toBeFocused();
      await expect(summary).toBeInViewport();
      if (await summary.locator('..').getAttribute('open') === null) await summary.press('Enter');
      const panel = summary.locator('..');
      await expect(panel.getByLabel(`نص مسودة ${title}`, { exact: true })).toBeVisible();
      const back = panel.getByRole('link', { name: 'ارجع لنفس الملف في فهرس المسودات', exact: true });
      // Keep the exact-index return above the long copyable Markdown, not under it.
      expect(await back.evaluate(node => Boolean(node.compareDocumentPosition(node.closest('details')!.querySelector('pre')!) & Node.DOCUMENT_POSITION_FOLLOWING))).toBe(true);
      expect((await back.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await back.press('Enter');
      await expect(page).toHaveURL('/templates#project-draft-index-' + id);
      await expect(link).toBeFocused();
      await expect(link).toBeInViewport();
      await expect(panel).toHaveAttribute('open', '');
    }
    expect(downloads).toBe(0);
    await expect(page.getByRole('article')).toHaveCount(14);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

test('returning from a searched draft leaves its text open and continues at the exact filename', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/templates');
  const search = page.getByRole('search', { name: 'بحث القوالب المرجعية' });
  const field = search.getByRole('searchbox');
  await field.fill('DECISIONS_LOG.md');
  await field.press('Enter');
  const result = search.getByRole('link', { name: /^افتح مسودة المشروع/ });
  await expect(result).toBeFocused();
  await page.keyboard.press('Enter');
  const summary = page.locator('#starter-decisions-log');
  const panel = summary.locator('..');
  await expect(summary).toBeFocused();
  await panel.getByRole('link', { name: 'ارجع لنفس الملف في فهرس المسودات' }).press('Enter');
  const index = page.getByRole('list', { name: 'أسماء مسودات المشروع' });
  const item = index.getByRole('link', { name: 'سجل القرارات: docs/DECISIONS_LOG.md' });
  await expect(page).toHaveURL('/templates#project-draft-index-starter-decisions-log');
  await expect(item).toBeFocused();
  await expect.poll(() => item.evaluate(node => node.getBoundingClientRect().top >=
    (document.querySelector('.site-header-main')?.getBoundingClientRect().bottom ?? 0))).toBe(true);
  await expect(panel).toHaveAttribute('open', '');
  await expect(field).toHaveValue('DECISIONS_LOG.md');
  await page.keyboard.press('Tab');
  await expect(index.getByRole('link', { name: 'مراجعة PRD: docs/PRD_REVIEW.md' })).toBeFocused();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('handoff keeps access to source separate from access to test evidence without scripts', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/templates#template-handoff-title');
    const section = page.getByRole('region', { name: 'مسودة للتسليم', exact: true });
    const answer = section.getByText('المستلم فتح الكود بس ما قدر يفتح دليل الاختبار. شو نسجّل؟', { exact: true });
    expect((await answer.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await answer.press('Enter');
    const example = answer.locator('..');
    await expect(example).toContainText('الوصول للكود: تأكّد');
    await expect(example).toContainText('الوصول لدليل الاختبار: متعذّر');
    await expect(example).toContainText('هاد مش فشل للاختبار');
    await expect(example).toContainText('لا تفتح الرابط للجميع');
    const versionExample = example.getByRole('heading', { name: 'فتح التقرير، بس طلع من نسخة قديمة', exact: true }).locator('..');
    await expect(versionExample).toContainText('الوصول: تأكّد');
    await expect(versionExample).toContainText('مطابقة نسخة الدليل: لم تطابق');
    await expect(versionExample).toContainText('نجاح اختبار «أ» مش دليل للنسخة «ب»');
    await expect(versionExample).toContainText('وصول المستلم: لم يُفحص');
    await example.getByRole('link', { name: 'ارجع لمسودة التسليم وسجّل شو تأكّد' }).press('Enter');
    await expect(page).toHaveURL('/templates#starter-handoff');
    const blank = page.locator('#starter-handoff');
    await expect(blank).toBeFocused();
    const panel = blank.locator('..');
    if (await panel.getAttribute('open') === null) await blank.press('Enter');
    await expect(panel.locator('pre')).not.toContainText('الوصول للكود: تأكّد');
    await expect(panel.locator('pre')).not.toContainText('مطابقة نسخة الدليل: لم تطابق');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

for (const javaScriptEnabled of [true, false]) {
  test(`the blank results draft opens the exact row comparison and back (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto('/templates#starter-test-results');
      const summary = page.locator('#starter-test-results');
      const draft = summary.locator('..');
      if (!javaScriptEnabled && await draft.getAttribute('open') === null) await summary.press('Enter');
      await expect(draft).toHaveAttribute('open', '');
      const jump = draft.getByRole('link', { name: 'شوف مثال مقارنة نفس السجل قبل وبعد' });
      expect((await jump.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await jump.press('Enter');
      await expect(page).toHaveURL('/templates#qa-unchanged-row-count');
      const heading = page.getByRole('heading', { name: 'ولو العدد ما تغيّر؟' });
      await expect(heading).toBeFocused();
      await expect(heading).toBeInViewport();
      const back = page.getByRole('link', { name: 'ارجع للمسودة وسجّل حدود الفحص' });
      await page.keyboard.press('Tab');
      await expect(back).toBeFocused();
      await page.keyboard.press('Enter');
      await expect(page).toHaveURL('/templates#starter-test-results');
      await expect(summary).toBeFocused();
      await expect(draft.locator('pre')).not.toContainText('REQ-101');
      await expect(draft.locator('pre')).toContainText('الأثر على البيانات إذا كان مطلوبًا');
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
    }
  });
}

test('the results draft explains partially checked acceptance criteria without scripts', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/templates#template-test-results-title');
    const question = page.getByText('ظهرت رسالة الخطأ، بس ما فحصنا التخزين. شو بنكتب؟', { exact: true });
    await question.press('Enter');
    const example = question.locator('..');
    await expect(example).toContainText('رسالة الخطأ: طابقت المتوقع');
    await expect(example).toContainText('عدم إنشاء سجل: لم يُفحص');
    await expect(example).toContainText('لا تعطي الحالة كلها نجاح');
    await expect(example).toContainText('العدد ظلّ واحد');
    await expect(example.getByText('REQ-101', { exact: true }).locator('..')).toHaveAttribute('dir', 'ltr');
    await expect(example).toContainText('كان «معلّق» قبل المحاولة وصار «ملغى» بعدها');
    await expect(example).toContainText('شرط بقاء الطلب كما هو فشل');
    await expect(example).toContainText('ولا تستنتج سبب التغيير من المشاهدة وحدها');
    const link = example.getByRole('link', { name: 'ارجع للمسودة وسجّل حدود الفحص' });
    expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await link.press('Enter');
    await expect(page).toHaveURL('/templates#starter-test-results');
    const summary = page.locator('#starter-test-results');
    await expect(summary).toBeFocused();
    if (await summary.locator('..').getAttribute('open') === null) await summary.press('Enter');
    await expect(summary.locator('..').locator('pre')).not.toContainText('عدم إنشاء سجل: لم يُفحص');
    await expect(summary.locator('..').locator('pre')).not.toContainText('REQ-101');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

for (const javaScriptEnabled of [true, false]) {
  test(`test-results points to the exact setup blocker example without filling the draft (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto('/templates#starter-test-results');
      const region = page.getByRole('region', { name: 'مسودة لتوثيق الاختبارات' });
      await expect(region.getByText(/الفحص وقف قبل الإجراء/).locator('..')).toContainText('فشل التجهيز مش نتيجة فشل للميزة');
      const summary = region.locator('#starter-test-results');
      if (javaScriptEnabled) await expect(summary.locator('..')).toHaveAttribute('open', '');
      else if (await summary.locator('..').getAttribute('open') === null) await summary.press('Enter');
      const preview = summary.locator('..').locator('pre');
      const draft = AUTHORED_PROJECT_DRAFTS.find(draft => draft.id === 'starter-test-results')!;
      await expect(preview).toHaveText(draft.markdown, { useInnerText: true });
      const link = region.getByRole('link', { name: 'شوف مثال توثيق عائق التجهيز', exact: true });
      expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await link.press('Enter');
      await expect(page).toHaveURL('/learn/production/15#qa-proof-blocked-setup');
      const target = page.locator('#qa-proof-blocked-setup');
      await expect(target).toBeFocused();
      await expect(target).toBeInViewport();
      const disclosure = target.locator('..');
      if (javaScriptEnabled) await expect(disclosure).toHaveAttribute('open', '');
      else if (await disclosure.getAttribute('open') === null) await target.press('Enter');
      await expect(disclosure.getByText(/النتيجة غير معروفة/)).toBeVisible();
      await expect(disclosure).toContainText('احتفظ بسجل محاولة التجهيز');
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
    }
  });
}

test('an acknowledgement of receipt does not approve a delivery, and the exported draft is blank', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/templates#starter-handoff');
    const summary = page.locator('#starter-handoff');
    const draft = summary.locator('..');
    if (!await draft.evaluate((element: HTMLDetailsElement) => element.open)) await summary.press('Enter');
    const jump = draft.getByRole('link', { name: 'شوف مثال فرق الاستلام والقبول' });
    expect((await jump.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await jump.press('Enter');
    const question = page.locator('#handoff-receipt-vs-approval');
    await expect(question).toBeFocused();
    const example = question.locator('..');
    if (!await example.evaluate((element: HTMLDetailsElement) => element.open)) await question.press('Enter');
    await expect(example).toContainText('تأكّد فتح حزمة النسخة «ب»');
    await expect(example).toContainText('لم يُفحص في المثال');
    await expect(example).toContainText('معلّق، مش قبول ولا رفض');
    await expect(example).toContainText('ما صار فحص أو اعتماد فعلي');
    await example.getByRole('link', { name: 'ارجع للمسودة وسجّل قرار القبول منفصلًا' }).press('Enter');
    await expect(summary).toBeFocused();
    await expect(page).toHaveURL('/templates#starter-handoff');
    const markdown = await draft.locator('pre').textContent();
    expect(markdown).toContain('## قرار القبول للنسخة المسلّمة');
    expect(markdown).toContain('[معلّق / مقبول / مرفوض،');
    expect(markdown).not.toContain('النسخة «ب»');
    const [download] = await Promise.all([
      page.waitForEvent('download'),
      draft.getByRole('link', { name: 'تنزيل المسودة: HANDOFF.md' }).press('Enter'),
    ]);
    expect(download.suggestedFilename()).toBe('HANDOFF.md');
    const chunks: Uint8Array[] = [];
    for await (const chunk of await download.createReadStream()) chunks.push(chunk);
    expect(Buffer.concat(chunks).toString('utf8')).toBe(markdown);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

test('a replaced decision is explained without prepopulating the downloaded log', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/templates#starter-decisions-log');
    const target = page.locator('#starter-decisions-log');
    const panel = target.locator('..');
    if (await panel.getAttribute('open') === null) await target.press('Enter');
    const example = panel.getByRole('region', { name: 'مثال: قرار تغيّر بعد موافقة جديدة' });
    await expect(example).toBeVisible();
    await expect(example).toContainText('خلّي القرار الأول وسببه في السجل');
    await expect(example).toContainText('خليه سؤالًا مفتوحًا وما تعدّل النطاق المعتمد');
    const blank = panel.locator('pre');
    await expect(blank).toContainText('[رقم القرار المستبدَل]');
    await expect(blank).not.toContainText('DEC-002');
    const link = panel.getByRole('link', { name: 'تنزيل المسودة: DECISIONS_LOG.md' });
    const [download] = await Promise.all([page.waitForEvent('download'), link.press('Enter')]);
    expect(download.suggestedFilename()).toBe('DECISIONS_LOG.md');
    expect(await readFile((await download.path())!, 'utf8')).toBe(await blank.textContent());
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

test('PRD review traces a stale acceptance criterion to decision history without scripts', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/templates#starter-prd-review');
    const target = page.locator('summary#starter-prd-review');
    const panel = target.locator('..');
    if (await panel.getAttribute('open') === null) await target.press('Enter');
    const example = panel.getByRole('region', { name: 'مثال: نص المتطلب اتحدّث، بس معيار القبول ظل قديم' });
    await expect(example).toContainText('معيار القبول لسه يفحص مختبرًا واحدًا');
    await expect(example).toContainText('مصدر القرار وتاريخ سريانه');
    await expect(example).toContainText('مش دليل إن التطبيق عرض المختبرين');
    await expect(panel.locator('pre')).not.toContainText('DEC-002');
    const jump = example.getByRole('link', { name: 'ارجع لمثال القرار في سجل القرارات' });
    expect((await jump.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await jump.press('Enter');
    await expect(page).toHaveURL('/templates#decisions-replaced-example');
    const decision = page.getByRole('region', { name: 'مثال: قرار تغيّر بعد موافقة جديدة' });
    await expect(decision.getByRole('heading')).toBeFocused();
    await expect(decision.getByRole('heading')).toBeInViewport();
    await page.keyboard.press('Tab');
    const forward = decision.getByRole('link', { name: 'شوف أثر القرار على معيار القبول' });
    await expect(forward).toBeFocused();
    expect((await forward.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL('/templates#prd-stale-decision-example');
    await expect(example.getByRole('heading')).toBeFocused();
    await expect(example.getByRole('heading')).toBeInViewport();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

test('PRD review links the approved criterion to fresh evidence and the blank results draft', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/templates#starter-prd-review');
    const review = page.locator('summary#starter-prd-review');
    if (await review.locator('..').getAttribute('open') === null) await review.press('Enter');
    const example = review.locator('..').getByRole('region', { name: 'مثال: نص المتطلب اتحدّث، بس معيار القبول ظل قديم' });
    await expect(example).toContainText('سجّل الحالة الجديدة «لم تُنفّذ» لحد ما تجربها');
    await expect(example).toContainText('الكاميرتان بنفس الاسم');
    await expect(example).toContainText('صفّان من مختبر أ ما بكفّوا');
    await expect(example).toContainText('تبديل حالتي التوفّر يعني إن المعيار ما تحقق');
    const jump = example.getByRole('link', { name: 'شوف كيف توثّق اختبار المعيار الجديد' });
    expect((await jump.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await jump.press('Enter');
    await expect(page).toHaveURL('/templates#qa-criterion-change');
    const criterion = page.locator('summary#qa-criterion-change');
    await expect(criterion).toBeFocused();
    if (await criterion.locator('..').getAttribute('open') === null) await criterion.press('Enter');
    await criterion.locator('..').getByRole('link', { name: 'ارجع للمسودة وسجّل نسخة المعيار' }).press('Enter');
    await expect(page).toHaveURL('/templates#starter-test-results');
    const results = page.locator('summary#starter-test-results');
    await expect(results).toBeFocused();
    const resultDraft = results.locator('..');
    if (await resultDraft.getAttribute('open') === null) await results.press('Enter');
    await expect(resultDraft.locator('pre')).not.toContainText('مختبرين');
    await expect(resultDraft.getByRole('link', { name: 'تنزيل المسودة: TEST_RESULTS.md' })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

test('the template index separates worked examples from blank downloads without scripts', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/templates');
    const examples = page.getByRole('navigation', { name: 'أمثلة محلولة قبل ما تعبّي المسودة' });
    await expect(examples.getByRole('listitem')).toHaveCount(3);
    await expect(examples.getByRole('link')).toHaveCount(6);
    await expect(examples.locator('[download]')).toHaveCount(0);
    let downloads = 0;
    page.on('download', () => downloads++);
    for (const [label, id, draftId, filename] of [
      ['كيف تكتب سياق المشروع؟', 'starter-context-worked-example', 'starter-project-context', 'PROJECT_CONTEXT.md'],
      ['كيف توثّق قرارًا تغيّر؟', 'decisions-replaced-example', 'starter-decisions-log', 'DECISIONS_LOG.md'],
      ['كيف تراجع معيار قبول قديم؟', 'prd-stale-decision-example', 'starter-prd-review', 'PRD_REVIEW.md'],
    ]) {
      const jump = examples.getByRole('link', { name: label, exact: true });
      expect((await jump.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await jump.press('Enter');
      await expect(page).toHaveURL('/templates#' + id);
      await expect(page.locator('#' + id)).toBeFocused();
      await expect(page.locator('#' + id)).toBeInViewport();
      const sibling = jump.locator('..').getByRole('link', { name: 'افتح مسودة فارغة: ' + filename, exact: true });
      expect((await sibling.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await expect(sibling.locator('bdi')).toHaveAttribute('dir', 'ltr');
      await expect(sibling).toHaveAttribute('href', '#' + draftId);
      await sibling.press('Enter');
      await expect(page).toHaveURL('/templates#' + draftId);
      const summary = page.locator('summary#' + draftId);
      await expect(summary).toBeFocused();
      const panel = summary.locator('..');
      if (await panel.getAttribute('open') === null) await summary.press('Enter');
      const source = AUTHORED_PROJECT_DRAFTS.find(draft => draft.id === draftId)!;
      await expect(panel.locator('pre')).toHaveText(source.markdown, { useInnerText: true });
    }
    await expect(page.getByRole('list', { name: 'أسماء مسودات المشروع' }).getByRole('link')).toHaveCount(6);
    expect(downloads).toBe(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

test('test results lead directly to the handoff evidence-version check without scripts', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/templates#starter-test-results');
    const results = page.locator('summary#starter-test-results');
    if (await results.locator('..').getAttribute('open') === null) await results.press('Enter');
    const link = results.locator('..').getByRole('link', { name: 'قبل التسليم: تأكّد من نسخة دليل الاختبار' });
    expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await link.press('Enter');
    await expect(page).toHaveURL('/templates#handoff-evidence-version');
    const heading = page.getByRole('heading', { name: 'فتح التقرير، بس طلع من نسخة قديمة' });
    await expect(heading).toBeFocused();
    await expect(heading).toBeInViewport();
    await expect(heading.locator('..')).toContainText('مطابقة نسخة الدليل: لم تطابق');
    await expect(heading.locator('..')).toContainText('نجاح فتح القائمة لنفس النسخة مش دليل إن الحفظ نجح');
    await page.keyboard.press('Tab');
    const next = heading.locator('xpath=ancestor::details[1]').getByRole('link', { name: 'ارجع لمسودة التسليم وسجّل شو تأكّد' });
    await expect(next).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL('/templates#starter-handoff');
    const handoff = page.locator('summary#starter-handoff');
    await expect(handoff).toBeFocused();
    if (await handoff.locator('..').getAttribute('open') === null) await handoff.press('Enter');
    const blank = handoff.locator('..').locator('pre');
    await expect(blank).not.toContainText('مطابقة نسخة الدليل: لم تطابق');
    await expect(blank).toContainText('معرّف الحالة والمحاولة');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

test('test-logging index jumps to three different scenarios by keyboard without scripts', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/templates#template-test-results-title');
    const nav = page.getByRole('navigation', { name: 'أمثلة توثيق الاختبار حسب الحالة' });
    const ids = new Set<string>();
    for (const [label, phrase] of [
      ['فحصت جزءًا من المعيار', 'عدم إنشاء سجل: لم يُفحص'],
      ['أعدت الاختبار بعد تعديل', 'حطّ رابط سجل RUN-01'],
      ['تغيّر معيار القبول', 'لا تنقل نجاحه للمعيار الجديد'],
    ]) {
      const link = nav.getByRole('link', { name: label, exact: true });
      const id = (await link.getAttribute('href'))!.slice(1);
      ids.add(id);
      expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await link.press('Enter');
      await expect(page).toHaveURL('/templates#' + id);
      const summary = page.locator('summary#' + id);
      await expect(summary).toBeFocused();
      await expect(summary).toBeInViewport();
      if (await summary.locator('..').getAttribute('open') === null) await summary.press('Enter');
      await expect(summary.locator('..')).toContainText(phrase);
    }
    expect(ids.size).toBe(3);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

test('a blocked independent rerun leads to the missing-fixture example without JavaScript', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/templates');
    const toggle = page.getByText('مثال: ليش ما نمسح نتيجة الاختبار القديمة بعد الإصلاح؟', { exact: true });
    await toggle.press('Enter');
    const jump = toggle.locator('..').getByRole('link', { name: 'شوف كيف تتأكد إن بيانات التجربة وصلت مع النسخة' });
    expect((await jump.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await jump.press('Enter');
    await expect(page).toHaveURL('/learn/production/17#clean-start-missing-fixture');
    const summary = page.locator('summary#clean-start-missing-fixture');
    await expect(summary).toBeFocused();
    if (await summary.locator('..').getAttribute('open') === null) await summary.press('Enter');
    await expect(summary.locator('..')).toContainText('معرّف التغيير المسلّم تحديدًا');
    await expect(summary.locator('..')).toContainText('وجود صفّين مش كفاية');
    await expect(summary.locator('..')).toContainText('فحص سلوك الأرشفة لم يُنفّذ');
    await expect(summary.locator('..')).toContainText('الإعادة المقترحة لم تُنفّذ هنا');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

test('a pre-existing item does not make a handoff save check an independent pass', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/templates#starter-handoff');
    const heading = page.locator('summary#starter-handoff');
    const draft = heading.locator('..');
    if (await draft.getAttribute('open') === null) await heading.press('Enter');
    await draft.getByRole('link', { name: 'شوف مثال بيانات البداية عند إعادة الفحص', exact: true }).press('Enter');
    await expect(page).toHaveURL('/templates#handoff-rerun-starting-data');
    const exampleHeading = page.locator('summary#handoff-rerun-starting-data');
    await expect(exampleHeading).toBeFocused();
    const example = exampleHeading.locator('..');
    if (await example.getAttribute('open') === null) await exampleHeading.press('Enter');
    for (const text of ['بيانات البداية عنده كانت فيها نسخة من الواجب أصلًا', 'إنشاء سجل جديد في إعادة الفحص: لم يُتحقّق منه', 'ما تلغي نتيجة الفريق', 'خليه معلّق', 'لا تمسح قاعدة مشتركة']) {
      await expect(example).toContainText(text);
    }
    await example.getByRole('link', { name: 'ارجع للمسودة وسجّل حدود إعادة الفحص', exact: true }).press('Enter');
    await expect(heading).toBeFocused();
    await expect(draft.locator('pre')).toContainText('معرّف المحاولة، حالة بيانات البداية، اللي قُرئ قبل وبعد');
    await expect(draft.locator('pre')).not.toContainText('الواجب ظهر للمستلِم');
    const [download] = await Promise.all([
      page.waitForEvent('download'),
      draft.getByRole('link', { name: 'تنزيل المسودة: HANDOFF.md', exact: true }).press('Enter'),
    ]);
    expect(await readFile(await download.path(), 'utf8')).toBe(await draft.locator('pre').textContent());
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

for (const javaScriptEnabled of [true, false]) {
  test(`each project draft jumps to the right lesson instructions, not to the top (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      const downloads: string[] = [];
      page.on('download', download => downloads.push(download.suggestedFilename()));
      for (const draft of AUTHORED_PROJECT_DRAFTS) {
        await page.goto('/templates#' + draft.id);
        const summary = page.locator('summary#' + draft.id);
        await expect(summary).toBeFocused();
        const panel = summary.locator('..');
        if (!javaScriptEnabled && await panel.getAttribute('open') === null) await summary.press('Enter');
        const stepsLink = panel.getByRole('link', { name: 'افتح خطوات تطبيق المسودة في الدرس', exact: true });
        expect((await stepsLink.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        await expect(stepsLink).not.toHaveAttribute('download');
        await expect(stepsLink).toHaveAttribute('href', '/learn/' + draft.topic + '#reader-steps');
        await stepsLink.press('Enter');
        await expect(page).toHaveURL('/learn/' + draft.topic + '#reader-steps');
        const heading = page.getByRole('heading', { name: 'خطوات التطبيق على مشروعك', exact: true });
        await expect(heading).toBeFocused();
        await expect(heading).toBeInViewport();
        expect(await page.evaluate(slug => localStorage.getItem('ai-agents-reader-place-v1:' + slug), draft.topic)).toBeNull();
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
      }
      expect(downloads).toEqual([]);
    } finally {
      await context.close();
    }
  });
}

test('the handoff records a missing packed attachment separately from the test verdict', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/templates#starter-handoff');
    const blank = page.locator('summary#starter-handoff');
    const panel = blank.locator('..');
    if (await panel.getAttribute('open') === null) await blank.press('Enter');
    await panel.getByRole('link', { name: 'شوف مثال المرفق الناقص بعد فك الحزمة', exact: true }).press('Enter');
    await expect(page).toHaveURL('/templates#handoff-package-missing-attachment');
    const summary = page.locator('#handoff-package-missing-attachment');
    const example = summary.locator('..');
    await expect(summary).toBeFocused();
    if (await example.getAttribute('open') === null) await summary.press('Enter');
    await expect(example.locator('bdi[dir="ltr"]')).toHaveText('evidence/save-flow.png');
    await expect(example).toContainText('المرفق المطلوب غير موجود في الحزمة المستلَمة');
    await expect(example).toContainText('مش نتيجة فشل لرحلة الحفظ');
    await expect(example).toContainText('اختبر الرابط بصلاحية المستلم');
    await expect(example).toContainText('إعادة الفحص لم تُنفّذ');
    await example.getByRole('link', { name: 'ارجع للمسودة وسجّل اكتمال المرفقات' }).press('Enter');
    await expect(blank).toBeFocused();
    const source = panel.locator('pre');
    await expect(source).toContainText('اكتمال مرفقات الحزمة (إن كان شرطًا)');
    await expect(source).not.toContainText('evidence/save-flow.png');
    const [download] = await Promise.all([
      page.waitForEvent('download'),
      panel.getByRole('link', { name: 'تنزيل المسودة: HANDOFF.md' }).press('Enter'),
    ]);
    expect(await readFile(await download.path(), 'utf8')).toBe(await source.textContent());
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

for (const javaScriptEnabled of [true, false]) {
  test(`the handoff issue index goes to each example and returns to the same row (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      const downloads: string[] = [];
      page.on('download', file => downloads.push(file.suggestedFilename()));
      await page.goto('/templates#handoff-case-index');
      const index = page.getByRole('navigation', { name: 'أمثلة بحسب عائق التسليم' });
      const rows = index.getByRole('link');
      const blank = page.locator('#starter-handoff').locator('..');
      await expect(rows).toHaveCount(4);
      for (const row of await rows.all()) {
        const hash = (await row.getAttribute('href'))!;
        const rowHash = '#' + await row.getAttribute('id');
        expect((await row.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        await row.press('Enter');
        await expect(page).toHaveURL('/templates' + hash);
        const summary = page.locator(hash);
        const example = summary.locator('..');
        await expect(summary).toBeFocused();
        if (!javaScriptEnabled && await example.getAttribute('open') === null) await summary.press('Enter');
        await expect(example).toHaveAttribute('open', '');
        const back = example.getByRole('link', { name: 'ارجع لنفس الحالة في الفهرس' });
        await expect(back).toHaveAttribute('href', rowHash);
        expect((await back.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        await back.press('Enter');
        await expect(page).toHaveURL('/templates' + rowHash);
        await expect(row).toBeFocused();
        await expect.poll(() => row.evaluate(el => el.getBoundingClientRect().top >=
          (document.querySelector('.site-header-main')?.getBoundingClientRect().bottom ?? 0))).toBe(true);
      }
      await expect(blank).not.toHaveAttribute('open', '');
      expect(downloads).toEqual([]);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
    }
  });
}

test('long draft previews keep exact text and lose the scroll limit in print', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/templates');
    const draft = AUTHORED_PROJECT_DRAFTS.reduce((longest, candidate) => candidate.markdown.length > longest.markdown.length ? candidate : longest);
    const summary = page.locator('#' + draft.id);
    await summary.press('Enter');
    const panel = summary.locator('..');
    await panel.getByRole('link', { name: 'اقرأ نص المسودة قبل التنزيل' }).press('Enter');
    const preview = panel.getByRole('region', { name: 'نص مسودة ' + draft.title });
    await expect(preview).toBeFocused();
    await expect(preview).toHaveAccessibleDescription(/استخدم الأسهم داخل مربع النص/);
    const height = () => preview.evaluate(el => ({ client: el.clientHeight, total: el.scrollHeight }));
    const screen = await height();
    expect(screen.total).toBeGreaterThan(screen.client);
    await page.keyboard.press('End');
    await expect.poll(() => preview.evaluate(el => el.scrollTop)).toBeGreaterThan(0);
    expect(await preview.textContent()).toBe(draft.markdown);
    await page.emulateMedia({ media: 'print' });
    await expect(preview).toHaveCSS('max-height', 'none');
    await expect(preview).toHaveCSS('overflow-y', 'visible');
    const printed = await height();
    expect(printed.client).toBeGreaterThan(screen.client);
    expect(printed.total - printed.client).toBeLessThanOrEqual(1);
    expect(await preview.textContent()).toBe(draft.markdown);
  } finally {
    await context.close();
  }
});

test('two open draft copy panels identify the exact file and can be closed independently', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: {
      writeText: async () => { throw new DOMException('Denied', 'NotAllowedError'); },
    } });
  });
  await page.goto('/templates');
  const names = AUTHORED_PROJECT_DRAFTS.slice(0, 2).map(draft => ({ ...draft, filename: draft.path.split('/').at(-1)! }));
  for (const draft of names) {
    const summary = page.locator('#' + draft.id);
    await summary.press('Enter');
    const copy = page.getByRole('button', { name: 'نسخ المسودة: ' + draft.filename, exact: true });
    expect((await copy.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await copy.press('Enter');
    const manual = page.getByRole('textbox', { name: 'نص المسودة للنسخ اليدوي : ' + draft.filename, exact: true });
    await expect(manual).toHaveValue(draft.markdown);
  }
  const [first, second] = names;
  const firstManual = page.getByRole('textbox', { name: 'نص المسودة للنسخ اليدوي : ' + first.filename, exact: true });
  const secondManual = page.getByRole('textbox', { name: 'نص المسودة للنسخ اليدوي : ' + second.filename, exact: true });
  const selectSecond = page.getByRole('button', { name: 'تحديد نص المسودة : ' + second.filename, exact: true });
  await selectSecond.press('Enter');
  await expect(secondManual).toBeFocused();
  expect(await secondManual.evaluate((field: HTMLTextAreaElement) => [field.selectionStart, field.selectionEnd])).toEqual([0, second.markdown.length]);
  await page.keyboard.press('Escape');
  await expect(secondManual).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'نسخ المسودة: ' + second.filename, exact: true })).toBeFocused();
  await expect(firstManual).toHaveValue(first.markdown);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});
