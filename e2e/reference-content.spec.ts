import { expect, test } from '@playwright/test';
import { GLOSSARY_TOOLTIP_TERMS } from "../src/data/glossaryTerms";
import { FAQ_QUESTION_COUNT } from "../src/app/faq/faqContent";
import { ACCEPTANCE_SCENARIOS } from "../src/app/borrowhub/scenarioLab";

const faqQuestion = 'details:has(> summary[id^="faq-question-"])';

test('the reader opens the exact related glossary definition with keyboard and no JavaScript', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 390, height: 844 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/nextjs-app-router');
    const related = page.getByRole('region', { name: 'مصطلحات هذا الدرس' });
    await expect(related).toHaveCount(0);

    await page.goto('/learn/relational-erd-design');
    await expect(related.getByRole('link', { name: 'ERD في القاموس', exact: true })).toHaveAttribute('href', '/glossary#erd');
    const keys = related.getByRole('link', { name: 'PK / FK في القاموس', exact: true });
    await expect(keys).toHaveAttribute('href', '/glossary#term-pk-fk');
    await expect(keys.locator('bdi')).toHaveAttribute('lang', 'en');
    await expect(keys).toHaveAccessibleDescription(/يفتح صفحة ثانية ويحتاج اتصالًا/);
    await keys.focus();
    await keys.press('Enter');
    await expect(page).toHaveURL(/glossary#term-pk-fk$/);
    await expect(page.locator('#term-pk-fk')).toBeFocused();
    await expect(page.locator('#term-pk-fk')).toBeInViewport();
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
  } finally {
    await context.close();
  }
});

test('glossary restores source terms and supports normalized Arabic and English search', async ({ page }) => {
  await page.goto('/glossary');
  const entries = page.locator('main article');
  await expect(entries).toHaveCount(35);
  const search = page.getByRole('searchbox', { name: 'ابحث في المصطلحات' });
  await search.fill('أَجْنَبِيَّة');
  await expect(entries).toHaveCount(1);
  await expect(entries).toContainText('PK / FK');
  await search.fill('sequence');
  await expect(entries).toContainText('Sequence Diagram');
  await search.fill('غير موجود 123');
  await expect(entries).toHaveCount(0);
  await expect(page.getByRole('status')).toContainText('لا توجد نتائج');
  await search.fill('');
  await expect(entries).toHaveCount(35);
});

test('glossary terms name each read-topic link and point to published topics returning 200', async ({ page, request }) => {
  await page.goto('/glossary');
  const entries = page.locator('main article');
  await expect(entries).toHaveCount(35);

  const topicLinks = entries.getByRole('link', { name: /^اقرأ الموضوع / });
  await expect(topicLinks).toHaveCount(35);
  const terms = (await entries.getByRole('heading').allTextContents()).map(term => term.trim());
  expect(new Set(terms).size).toBe(35);
  for (const term of terms) {
    const card = entries.and(page.getByRole('article', { name: term, exact: true }));
    const link = card.getByRole('link', { name: `اقرأ الموضوع ${term}`, exact: true });
    await expect(link).toHaveText('اقرأ الموضوع');
  }

  const hrefs = await topicLinks.evaluateAll((elements) =>
    elements.map((el) => el.getAttribute('href'))
  );
  expect(hrefs).toHaveLength(35);

  for (const href of hrefs) {
    expect(href).toMatch(/^\/learn\/[a-z0-9-]+$/);
    const res = await request.get(href!);
    expect(res.status()).toBe(200);
  }
});

test('BorrowHub explains source rules, staff handover, diagrams and honest case file availability', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/borrowhub');
  const rules = page.getByRole('region', { name: 'قواعد العمل الموثقة' });
  await expect(rules.locator('li')).toHaveCount(9);
  await expect(rules).toContainText('48 ساعة');
  await expect(rules).toContainText('10 أيام');
  await expect(rules).toContainText('دون حظر تلقائي');
  await expect(page.getByRole('region', { name: 'الأدوار والصلاحيات' })).toContainText('تأكيد التسليم والإرجاع');
  await expect(page.getByRole('region', { name: 'جداول المثال الخمسة' }).locator('li')).toHaveCount(5);
  await expect(page.getByRole('note')).toContainText('تعارض');
  const diagram = page.getByRole('region', { name: 'مسار الطالب الأساسي' });
  const show = diagram.getByRole('button', { name: 'عرض مخطط الاستعارة' });
  await expect(show).toHaveAttribute('aria-expanded', 'false');
  await expect(diagram.locator('svg')).toHaveCount(0);
  await diagram.getByText('كود Mermaid القابل للمراجعة', { exact: true }).press('Enter');
  await expect(diagram.locator('pre')).toContainText('flowchart');
  await expect(diagram.locator('svg')).toHaveCount(0);
  await show.press('Enter');
  const hide = diagram.getByRole('button', { name: 'إخفاء مخطط الاستعارة' });
  await expect(hide).toBeFocused();
  await expect(diagram.locator('svg')).toBeVisible();
  await hide.press('Enter');
  await expect(show).toBeFocused();
  await expect(diagram.locator('svg')).toBeHidden();
  await show.press('Enter');
  await expect(diagram.locator('svg')).toBeVisible();
  await page.getByRole('button', { name: 'نسخ برومبت مراجعة BorrowHub' }).click();
  await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toContain('مسؤول المعمل');
  const caseFiles = page.getByRole('region', { name: 'ملفات دراسة الحالة' });
  await expect(caseFiles.locator('[download]')).toHaveCount(0);
  await expect(caseFiles).toContainText('غير متاح');
  const erdLesson = page.getByRole('link', { name: 'الدرس من البداية: تصميم الجداول و ERD', exact: true });
  await expect(erdLesson).toHaveAttribute('href', '/learn/relational-erd-design');
  await erdLesson.click();
  await expect(page).toHaveURL('/learn/relational-erd-design');
  await expect(page.locator('h1')).toContainText('ERD');
});

test('BorrowHub scenario lab compares rule boundaries and leaves no saved grade', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto('/borrowhub');
  const shortcut = page.getByRole('link', { name: 'جرّب مختبر الحالات' });
  await shortcut.focus();
  await shortcut.press('Enter');
  await expect(page).toHaveURL(/#borrowhub-scenario-lab$/);
  const lab = page.getByRole('region', { name: 'مختبر BorrowHub: من قاعدة إلى اختبار' });
  const labHeading = lab.getByRole('heading', { level: 2 });
  await expect(labHeading).toBeFocused();
  await expect(labHeading).toBeInViewport();
  await expect(lab.getByRole('article')).toHaveCount(ACCEPTANCE_SCENARIOS.length);
  const storageBefore = await page.evaluate(() => Object.fromEntries(Object.entries(localStorage)
    .filter(([key]) => /quiz|assessment/i.test(key))));
  for (const card of await lab.getByRole('article').all()) {
    await expect(card.getByRole('button', { name: 'راجع اختياري' })).toBeDisabled();
    await expect(card.getByRole('heading', { name: 'من القاعدة إلى اختبار قبول' })).toHaveCount(0);
  }

  const duration = lab.getByRole('article').filter({ has: page.getByRole('heading', { name: 'عند حدّ مدة الاستعارة' }) });
  const wrong = duration.getByRole('radio', { name: /الطلبان يُقبلان تلقائيًا/ });
  await wrong.focus();
  await wrong.press('Space');
  const review = duration.getByRole('button', { name: 'راجع اختياري' });
  expect((await review.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await review.focus();
  await review.press('Enter');
  await expect(duration.locator('[aria-live=polite]')).toContainText('هنا في شرط لازم تراجعه.');
  await expect(duration.getByRole('link', { name: 'القاعدة 4', exact: true })).toHaveAttribute('href', '#borrowhub-rule-4');
  await expect(duration).toContainText('يصل طلب 10 أيام إلى المراجعة؛ ولا يُرسل طلب 11 يومًا');
  await duration.getByRole('radio', { name: /طلب 10 أيام يمرّ إلى المراجعة/ }).check();
  await expect(duration.getByRole('heading', { name: 'من القاعدة إلى اختبار قبول' })).toHaveCount(0);
  await review.click();
  await expect(duration.locator('[aria-live=polite]')).toContainText('اختيارك يطابق القاعدة.');
  await expect(duration).toContainText('لا يعني موافقة المسؤول');

  const active = lab.getByRole('article').filter({ has: page.getByRole('heading', { name: 'محاولة تقديم طلب ثالث' }) });
  await active.getByRole('radio', { name: /الحد الأقصى هو طلبان نشطان/ }).check();
  await active.getByRole('button', { name: 'راجع اختياري' }).click();
  await expect(active).toContainText('لا يُنشأ طلب نشط ثالث');
  const damaged = lab.getByRole('article').filter({ has: page.getByRole('heading', { name: 'إرجاع وحدة تالفة' }) });
  await damaged.getByRole('radio', { name: /تبقى 3، ويسجل المسؤول/ }).check();
  await damaged.getByRole('button', { name: 'راجع اختياري' }).click();
  await expect(damaged.getByRole('link', { name: 'القاعدة 7', exact: true })).toHaveAttribute('href', '#borrowhub-rule-7');
  await expect(damaged.getByRole('link', { name: 'القاعدة 8', exact: true })).toHaveAttribute('href', '#borrowhub-rule-8');
  await expect(damaged).toContainText('تبقى الكمية المتاحة ثلاث وحدات');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);

  await page.reload();
  await expect(labHeading).toBeInViewport();
  await expect(lab.locator('input:checked')).toHaveCount(0);
  expect(await page.evaluate(() => Object.fromEntries(Object.entries(localStorage)
    .filter(([key]) => /quiz|assessment/i.test(key))))).toEqual(storageBefore);
});

test('FAQ distinguishes the full journey from Frontend stage and exposes published topic links', async ({ page }) => {
  await page.goto('/faq');
  const question = page.locator('#faq-question-stitch-scope');
  await expect(question).toHaveText('هل Stitch ينفذ Backend؟ وهل المسار Frontend فقط؟');
  await question.focus();
  await page.keyboard.press('Enter');
  const answer = question.locator('..');
  await expect(answer).toHaveAttribute('open', '');
  await expect(answer).toContainText('المسار Full-Stack');
  await expect(answer).toContainText('بيانات تمثيلية');
  await answer.getByRole('link', { name: /ربط Frontend و\s*Backend/ }).click();
  await expect(page).toHaveURL('/learn/frontend-backend-integration');
  await expect(page.locator('h1')).toContainText('Frontend');
});

test('FAQ groups blockers and opens shared questions at the answer on mobile', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto('/faq');
  const chooser = page.getByRole('navigation', { name: 'اختَر المرحلة اللي أنت فيها' });
  await expect(chooser.getByRole('link')).toHaveCount(4);
  await expect(page.locator(faqQuestion)).toHaveCount(FAQ_QUESTION_COUNT);
  await expect(page.locator(`${faqQuestion}[open]`)).toHaveCount(0);

  const stage = chooser.getByRole('link', { name: /الفحص والمتابعة/ });
  await stage.focus();
  await stage.press('Enter');
  await expect(page).toHaveURL(/#faq-stage-verify$/);
  await expect(page.locator('#faq-stage-verify')).toBeFocused();
  await expect(page.locator('#faq-stage-verify')).toBeInViewport();

  const group = page.getByRole('region', { name: 'الفحص والمتابعة' });
  const summary = group.locator('#faq-question-offline');
  await summary.focus();
  expect((await summary.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await summary.press('Space');
  const details = summary.locator('..');
  await expect(details).toHaveAttribute('open', '');
  await expect(details.getByText(/وضع موضوع بالمفضلة لا ينزّله/)).toBeVisible();
  const permalink = details.getByRole('link', { name: 'رابط هذا السؤال' });
  await expect(permalink).toHaveAttribute('href', '#faq-question-offline');
  await permalink.focus();
  await permalink.press('Enter');
  await expect(page).toHaveURL(/#faq-question-offline$/);
  await expect(summary).toBeFocused();
  await expect(summary).toBeInViewport();

  await page.goto('/faq#faq-question-without-ai');
  const fromSharedLink = page.locator('#faq-question-without-ai');
  await expect(fromSharedLink.locator('..')).toHaveAttribute('open', '');
  await expect(fromSharedLink).toBeInViewport();
  await page.reload();
  await expect(fromSharedLink.locator('..')).toHaveAttribute('open', '');
  await expect(fromSharedLink).toBeInViewport();
  await expect(fromSharedLink.locator('..').getByRole('link', { name: 'شوف مسار المشروع خطوة بخطوة' })).toHaveAttribute('href', '/start#project-path');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test('the diagram source FAQ opens the answer and links to the exact downloadable example', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto('/faq#faq-question-diagram-source-file');
  const summary = page.locator('#faq-question-diagram-source-file');
  await expect(summary).toBeFocused();
  const details = summary.locator('..');
  await expect(details).toHaveAttribute('open', '');
  await expect(details).toContainText('فتح المحرر من المختبر لا ينقل النص تلقائيًا');
  await expect(details).toContainText('.dbml');
  await details.getByRole('link', { name: 'جرّب تنزيل المصدر من بطاقة ERD' }).press('Enter');
  await expect(page).toHaveURL('/learn/diagram-lab#diagram-erd');
  const card = page.locator('article#diagram-erd');
  await expect(card.getByRole('link', { name: 'تنزيل مصدر ERD بصيغة DBML' })).toHaveAttribute('download', 'erd.dbml');
});

test('the archive FAQ separates materials for a peer from browser records', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/faq');
  const search = page.getByRole('searchbox', { name: 'ابحث في الأسئلة الشائعة' });
  const query = 'حزمة بدون سجلاتي';
  await search.fill(query);
  await search.press('Enter');
  const summary = page.locator('#faq-question-course-archive');
  await expect(summary).toBeFocused();
  const detail = summary.locator('..');
  await expect(detail).not.toHaveAttribute('open', '');
  await summary.press('Enter');
  await expect(detail).toHaveAttribute('open', '');
  await expect(detail).toContainText('ولا واحدة منهما تسترجع تقدّمك على جهاز ثاني');
  const downloadEvents: string[] = [];
  page.on('download', event => downloadEvents.push(event.suggestedFilename()));
  const link = detail.getByRole('link', { name: 'انتقل لخيار مواد المسار فقط' });
  await link.press('Enter');
  await expect(page).toHaveURL('/dashboard#course-materials-download');
  await expect(page.getByRole('heading', { name: 'مواد للمشاركة', exact: true })).toBeFocused();
  await expect(page.getByRole('button', { name: 'تنزيل مواد المسار فقط', exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: 'تنزيل الحزمة مع سجلاتي', exact: true })).toBeVisible();
  expect(downloadEvents).toEqual([]);
  await page.goBack();
  await expect(search).toHaveValue(query);
  await expect(link).toBeFocused();
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('the archive FAQ can reach the individual template fallback without JavaScript', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/faq#faq-question-course-archive');
    const summary = page.locator('#faq-question-course-archive');
    await expect(summary).toBeFocused();
    if (await summary.locator('..').getAttribute('open') === null) await summary.press('Enter');
    await summary.locator('..').getByRole('link', { name: 'انتقل لخيار مواد المسار فقط' }).press('Enter');
    await expect(page).toHaveURL('/dashboard#course-materials-download');
    await expect(page.getByRole('heading', { name: 'مواد للمشاركة', exact: true })).toBeFocused();
    await expect(page.getByRole('button', { name: 'تنزيل مواد المسار فقط', exact: true })).toBeDisabled();
    await page.getByRole('link', { name: 'افتح فهرس القوالب المنفردة', exact: true }).press('Enter');
    await expect(page).toHaveURL('/templates#production-worksheets');
    await expect(page.locator('#production-worksheets')).toBeFocused();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

test('saved lessons link to the exact troubleshooting answer and back at mobile width', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto('/saved');
  const help = page.getByRole('link', { name: 'شو أعمل لو ما زبط الحفظ؟' });
  await help.focus();
  await help.press('Enter');
  await expect(page).toHaveURL(/\/faq#faq-question-offline-recovery$/);
  const question = page.locator('#faq-question-offline-recovery');
  await expect(question).toBeFocused();
  const answer = question.locator('..');
  await expect(answer).toHaveAttribute('open', '');
  await expect(answer).toContainText('أعد تحميل صفحة الدرس وأنت متصل');
  await expect(answer).toContainText('احذف فقط النسخ القديمة');
  await expect(answer).toContainText('ما في داعي تمسح كل بيانات المتصفح');
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
  const saved = answer.getByRole('link', { name: 'إدارة النسخ المحفوظة' });
  await saved.focus();
  await saved.press('Enter');
  await expect(page).toHaveURL(/\/saved$/);
});

test('BorrowHub modeling lessons preserve documented pickup origin and manual damage follow-up', async ({ page }) => {
  await page.goto('/learn/activity-diagram');
  await expect(page.locator('main')).toContainText('من تاريخ بداية الطلب');
  await expect(page.locator('main')).not.toContainText('تُفرض غرامة صيانة');
  await page.goto('/learn/state-diagram');
  await expect(page.locator('main')).not.toContainText('تسوية الغرامة');
  await expect(page.locator('main')).toContainText('تأكيد المسؤول');
});

for (const width of [390, 768, 1024, 1366, 1440]) {
  test(`reference pages support reading, keyboard, RTL, diagrams, copy and search at ${width}px`, async ({ page, context }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    await page.setViewportSize({ width, height: 900 });

    // 1. Glossary at width
    await page.goto('/glossary');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    expect(await page.locator('html').getAttribute('dir')).toBe('rtl');
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    const search = page.getByRole('searchbox', { name: 'ابحث في المصطلحات' });
    await search.focus();
    await expect(search).toBeFocused();
    await search.fill('ERD');
    await expect(page.locator('main article')).toHaveCount(1);
    await expect(page.locator('main article')).toContainText('ERD');

    // 2. BorrowHub at width
    await page.goto('/borrowhub');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    expect(await page.locator('html').getAttribute('dir')).toBe('rtl');
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    const diagram = page.getByRole('region', { name: 'مسار الطالب الأساسي' });
    await diagram.getByRole('button', { name: 'عرض مخطط الاستعارة' }).click();
    await expect(diagram.locator('svg')).toBeVisible();
    const review = page.getByRole('region', { name: 'برومبت مراجعة الحالة', exact: true });
    const copyBtn = review.getByRole('button', { name: 'نسخ برومبت مراجعة BorrowHub' });
    await copyBtn.focus();
    await expect(copyBtn).toBeFocused();
    await copyBtn.press('Enter');
    await expect(review.getByRole('status')).toHaveText('تم النسخ إلى الحافظة.');
    const source = await review.locator('pre').textContent();
    expect(source).toBeTruthy();
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(source);

    // 3. FAQ at width
    await page.goto('/faq');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    expect(await page.locator('html').getAttribute('dir')).toBe('rtl');
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    const summary = page.locator('summary').first();
    await summary.focus();
    await expect(summary).toBeFocused();
  });
}

test('glossary finds compact acronyms and Arabic aliases and restores focus on clear', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto('/glossary');
  const glossary = page.getByRole('region', { name: 'مصطلحات المسار' });
  const search = glossary.getByRole('searchbox', { name: 'ابحث في المصطلحات' });
  const entries = glossary.getByRole('article');
  for (const [query, expected] of [
    ['PK/FK', 'PK / FK'],
    ['E.R.D.', 'ERD'],
    ['flow-user', 'User Flow'],
    ['مُتَطَلَّبَات PRD', 'PRD'],
    ['وثيقه متطلبات المنتج', 'PRD'],
  ]) {
    await search.fill(query);
    await expect(entries).toHaveCount(1);
    await expect(entries.getByRole('heading')).toHaveText(expected);
  }
  await glossary.getByRole('button', { name: 'امسح البحث' }).click();
  await expect(search).toHaveValue('');
  await expect(search).toBeFocused();
  await expect(entries).toHaveCount(35);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});

test('the glossary anchors cover lesson tooltips and open the requested definition', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  const term = page.locator('.home-lesson-card').getByRole('button', { name: 'MVP', exact: true }).first();
  await term.focus();
  await term.press('Enter');
  const link = page.getByRole('dialog', { name: /MVP/ }).getByRole('link', { name: 'القاموس الكامل' });
  await expect(link).toHaveAttribute('href', '/glossary#mvp');
  await link.focus();
  await link.press('Enter');
  await expect(page).toHaveURL(/\/glossary#mvp$/);
  const heading = page.getByRole('heading', { name: 'MVP', exact: true });
  await expect(heading).toBeFocused();
  await expect.poll(() => heading.evaluate(h =>
    h.getBoundingClientRect().top >= (document.querySelector('.site-header-main')?.getBoundingClientRect().bottom ?? 0)
  )).toBe(true);

  for (const definition of Object.values(GLOSSARY_TOOLTIP_TERMS)) {
    await expect(page.locator(definition.href.slice('/glossary'.length))).toHaveCount(1);
  }
  await expect(page.locator('main article')).toHaveCount(35);
  await page.goto('/glossary#api');
  const api = page.getByRole('heading', { name: 'واجهة برمجة التطبيقات (API)' });
  await expect(api).toBeFocused();
  await expect(page.getByRole('link', { name: 'اقرأ شرح واجهة برمجة التطبيقات' })).toHaveAttribute('href', '/learn/backend-architecture-api-contracts');
  const search = page.getByRole('searchbox', { name: 'ابحث في المصطلحات' });
  await search.fill('واجهة برمجة التطبيقات');
  await expect(api).toBeVisible();
  await expect(page.getByRole('status', { name: 'نتائج بحث القاموس' })).toHaveText('تعريف إضافي واحد');
});

test('added technical definitions find Arabic aliases and open the exact examples', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/glossary');
  const search = page.getByRole('searchbox', { name: 'ابحث في المصطلحات' });
  const definitions = page.getByRole('region', { name: 'تعريفات إضافية' });
  for (const [query, term, target] of [
    ['قيمة مجهولة', '#term-sql-null', '/learn/relational-erd-design#erd-count-null'],
    ['مؤشر الصفحات', '#term-cursor-pagination', '/learn/backend-architecture-api-contracts#api-pagination-insert-example'],
    ['٢٠٤', '#term-http-204', '/learn/backend-architecture-api-contracts#api-no-content-example'],
  ] as const) {
    await search.fill(query);
    await expect(definitions.locator(term)).toBeVisible();
    await expect(definitions.getByRole('complementary')).toHaveCount(1);
    await expect(definitions.getByRole('link')).toHaveAttribute('href', target);
    await expect(page.getByRole('status', { name: 'نتائج بحث القاموس' })).toHaveText('تعريف إضافي واحد');
  }
  const exampleLink = definitions.getByRole('link', { name: 'شوف مثال الرد بدون JSON' });
  await exampleLink.focus();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL('/learn/backend-architecture-api-contracts#api-no-content-example');
  const heading = page.getByRole('heading', { name: 'مثال: ردّ 204 نجح، بس ما في JSON' });
  await expect(heading).toBeInViewport();
  await expect(heading).toBeFocused();
  await expect.poll(() => heading.evaluate((element) => element.getBoundingClientRect().top >=
    (document.querySelector('.site-header-main')?.getBoundingClientRect().bottom ?? 0)
  )).toBe(true);

  await page.goto('/glossary#term-sql-null');
  await expect(page.locator('#term-sql-null')).toBeFocused();
  await expect(page.locator('main article')).toHaveCount(35);
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
});

test('Not Run in the glossary describes an unexecuted check and links to the editable handoff draft', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/glossary');
  await page.getByRole('searchbox', { name: 'ابحث في المصطلحات' }).fill('لم يفحص');
  const entry = page.getByRole('complementary').filter({ has: page.locator('#term-not-run') });
  await expect(entry).toContainText('هذا لا يعني أنه نجح ولا أنه فشل');
  const link = entry.getByRole('link', { name: /في مسودة التسليم/ });
  await link.press('Enter');
  await expect(page).toHaveURL('/templates#starter-handoff');
  const summary = page.locator('#starter-handoff');
  await expect(summary).toBeFocused();
  await expect(summary.locator('..').locator('pre')).toContainText('أو لم يُفحص + السبب');
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
});

test('a searched state guard opens the worked handover example by keyboard', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/glossary');
  await page.getByRole('searchbox', { name: 'ابحث في المصطلحات' }).fill('شرط حارس');
  const term = page.getByRole('heading', { name: 'الشرط الحارس (State Guard)' });
  await expect(term).toBeVisible();
  const exampleLink = page.getByRole('link', { name: 'شوف متى يسمح الشرط بتغيير الحالة' });
  await exampleLink.press('Enter');
  await expect(page).toHaveURL('/learn/state-diagram#state-guard-handover-example');
  const target = page.getByRole('heading', { name: 'جرّب المخطط: الطالب حضر، هل صار الطلب نشطًا؟' });
  await expect(target).toBeFocused();
  await expect(target).toBeInViewport();
  await expect.poll(() => target.evaluate(element => element.getBoundingClientRect().top >=
    (document.querySelector('.site-header-main')?.getBoundingClientRect().bottom ?? 0))).toBe(true);
});

test('HTTP 202 and 204 lead to different outcomes and link to different examples', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/glossary#term-http-202');
  const heading = page.getByRole('heading', { name: 'مقبول للمعالجة (HTTP 202)' });
  await expect(heading).toBeFocused();
  const search = page.getByRole('searchbox', { name: 'ابحث في المصطلحات' });
  await search.fill('٢٠٤');
  await expect(page.locator('#term-http-204')).toBeVisible();
  await expect(heading).toHaveCount(0);
  await search.fill('٢٠٢');
  const card = page.getByRole('complementary').filter({ has: heading });
  await expect(card).toContainText('الشغل ما خلص');
  const open = card.getByRole('link', { name: 'شوف الفرق بين قبول الطلب واكتماله' });
  await open.press('Enter');
  await expect(page).toHaveURL('/learn/sequence-diagram-modeling#sequence-accepted-vs-finished');
  const target = page.getByRole('heading', { name: 'مثال: قبول الطلب لا يعني اكتمال تنفيذه' });
  await expect(target).toBeFocused();
  await expect(target).toBeInViewport();
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
});

test('technical definitions open by keyboard or tap and Escape restores the term focus', async ({ page, browser }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  const card = page.locator('.home-lesson-card');
  const term = card.getByRole('button', { name: 'MVP', exact: true }).first();
  const dialog = page.getByRole('dialog', { name: /MVP/ });
  await term.focus();
  await expect(term).toHaveAttribute('aria-expanded', 'false');
  await term.press('Enter');
  await expect(dialog).toBeFocused();
  await page.keyboard.press('Tab');
  const close = dialog.getByRole('button', { name: 'إغلاق التلميح' });
  await expect(close).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0);
  await expect(term).toBeFocused();
  await term.press('Space');
  await expect(dialog).toBeFocused();
  await close.focus();
  await close.press('Enter');
  await expect(term).toBeFocused();
  await expect(dialog).toHaveCount(0);

  const firstTopicCard = page.locator('article.topic-card').first();
  const titleLink = firstTopicCard.locator('h3').getByRole('link');
  await expect(titleLink).toHaveAttribute('href', '/learn/project-idea-mvp');
  await expect(titleLink.getByRole('button')).toHaveCount(0);
  await titleLink.focus();
  await titleLink.press('Enter');
  await expect(page).toHaveURL(/\/learn\/project-idea-mvp$/);

  const phone = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  try {
    const touch = await phone.newPage();
    await touch.goto('/');
    await touch.locator('.home-lesson-card').getByRole('button', { name: 'MVP', exact: true }).first().tap();
    await expect(touch.getByRole('dialog', { name: /MVP/ })).toBeVisible();
  } finally {
    await phone.close();
  }
});

test('glossary definitions fit and remain clickable on a narrow screen', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto('/');
  const term = page.locator('.home-lesson-card').getByRole('button', { name: 'MVP', exact: true }).first();
  await term.scrollIntoViewIfNeeded();
  await term.focus();
  await term.press('Enter');
  const dialog = page.getByRole('dialog', { name: /MVP/ });
  await expect(dialog).toBeVisible();
  await expect.poll(() => dialog.evaluate(node => {
    const r = node.getBoundingClientRect();
    const center = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
    return { fits: r.left >= 0 && r.right <= window.innerWidth && r.top >= 0 && r.bottom <= window.innerHeight,
      unobstructed: Boolean(center && node.contains(center)) };
  })).toEqual({ fits: true, unobstructed: true });
  await dialog.getByRole('link', { name: 'القاموس الكامل' }).click();
  await expect(page).toHaveURL(/\/glossary#mvp$/);
});

test('desktop hover can follow a definition and Back returns to the reading area', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto('/');
  const term = page.locator('.home-lesson-card').getByRole('button', { name: 'MVP', exact: true }).first();
  await term.scrollIntoViewIfNeeded();
  await term.hover();
  const dialog = page.getByRole('dialog', { name: /MVP/ });
  await expect(dialog).toBeVisible();
  const link = dialog.getByRole('link', { name: 'القاموس الكامل' });
  const box = (await link.boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2, { steps: 12 });
  await expect(dialog).toBeVisible();
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
  await expect(page).toHaveURL(/\/glossary#mvp$/);
  await page.mouse.move(0, 0);
  await page.goBack();
  await expect(page).toHaveURL(/\/$/);
  await expect(term).toBeInViewport();
  await expect(dialog).toHaveCount(0);
});

test('Hydration and Staging glossary aliases open the precise lesson examples by keyboard', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  for (const example of [
    {
      alias: 'تفعيل HTML',
      termId: 'term-react-hydration',
      cta: 'شوف مثال الفلتر قبل ما يتفعّل',
      href: '/learn/react-components-state#react-first-html-example',
      heading: 'مثال: فلتر ظاهر قبل ما يصير تفاعلي',
    },
    {
      alias: 'بيئة ما قبل الإنتاج',
      termId: 'term-staging',
      cta: 'شوف مثال طلب نجح على عنوان مختلف',
      href: '/learn/backend-database-deployment#expected-api-environment-title',
      heading: 'مثال: رجع 200، بس من بيئة ثانية',
    },
  ]) {
    await page.goto('/glossary');
    await page.getByRole('searchbox', { name: 'ابحث في المصطلحات' }).fill(example.alias);
    const term = page.getByRole('complementary').filter({ has: page.locator(`#${example.termId}`) });
    const link = term.getByRole('link', { name: example.cta });
    await expect(link).toHaveAttribute('href', example.href);
    await link.press('Enter');
    await expect(page).toHaveURL(example.href);
    const heading = page.getByRole('heading', { name: example.heading });
    await expect(heading).toBeInViewport();
    await expect(heading).toBeFocused();
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
  }
});


test('reader focus returns to the picker when a second tab clears its reading place', async ({ page, context }) => {
  const route = '/learn/project-idea-mvp';
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto(route);
  const other = await context.newPage();
  try {
    await other.goto(route);
    const picker = other.getByRole('region', { name: 'موضع الرجوع في هذا الدرس' });
    await picker.locator('summary').press('Enter');
    const here = page.getByRole('region', { name: 'موضع الرجوع في هذا الدرس' });
    const summary = here.locator('summary');
    await summary.press('Enter');
    const resume = here.getByRole('link', { name: 'تابع من: قائمة التحقق' });
    const clear = here.getByRole('button', { name: 'امسح الموضع' });
    for (const target of [resume, clear]) {
      await picker.getByRole('combobox').selectOption('reader-checklist');
      await picker.getByRole('button', { name: 'احفظ الموضع' }).press('Enter');
      await expect(target).toBeVisible();
      await target.focus();
      await expect(target).toBeFocused();
      await picker.getByRole('button', { name: 'امسح الموضع' }).press('Enter');
      await expect(resume).toHaveCount(0);
      await expect(summary).toBeFocused();
    }
    await here.getByRole('combobox').selectOption('reader-explanation');
    const input = here.getByRole('combobox');
    await input.focus();
    await picker.getByRole('combobox').selectOption('reader-checklist');
    await picker.getByRole('button', { name: 'احفظ الموضع' }).press('Enter');
    await expect(resume).toBeVisible();
    await expect(input).toBeFocused();
    await expect(input).toHaveValue('reader-explanation');
  } finally {
    await other.close();
  }
});

test('the reading place help distinguishes it from downloading the lesson and returns to the picker', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto('/learn/project-idea-mvp');
  const picker = page.getByRole('region', { name: 'موضع الرجوع في هذا الدرس' });
  await picker.locator('summary').press('Enter');
  const help = picker.getByRole('link', { name: /كيف يشتغل موضع الرجوع/ });
  await expect(help).toContainText('عند الاتصال');
  await help.press('Enter');
  await expect(page).toHaveURL('/faq#faq-question-reading-place');
  const question = page.locator('#faq-question-reading-place');
  await expect(question).toBeFocused();
  const response = question.locator('..');
  await expect(response).toContainText('لا ينزّل الدرس');
  await expect(response).toContainText('ولا ينتقل مع حزمة ZIP');
  await expect(response).toContainText('اختَر موضعًا جديدًا');
  await response.getByRole('link', { name: 'افتح فهرس درس وجرّب موضع الرجوع' }).press('Enter');
  await expect(page).toHaveURL('/learn/project-idea-mvp#reader-contents');
  await expect(page.getByRole('navigation', { name: 'داخل الموضوع' })).toBeInViewport();
  await expect(picker.getByRole('link', { name: /تابع من/ })).toHaveCount(0);
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
});

test('FAQ search finds colloquial and technical questions, hides no-result groups and clears by keyboard', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto('/faq');
  const finder = page.getByRole('search', { name: 'الأسئلة الشائعة' });
  const field = finder.getByRole('searchbox');
  await field.fill('كيف أرجع للمثال؟');
  await expect(finder.getByRole('status')).toHaveText(`1 من ${FAQ_QUESTION_COUNT} سؤالًا`);
  await expect(page.locator('#faq-question-reading-place')).toBeVisible();
  await expect(page.locator('#faq-question-grill-me')).toBeHidden();
  await page.locator('#faq-question-reading-place').press('Enter');
  await expect(page.locator('#faq-question-reading-place').locator('..')).toContainText('هذا الموضع لا ينزّل الدرس');
  await field.fill('MCP–STITCH');
  await expect(page.locator('#faq-question-without-mcp')).toBeVisible();
  await expect(page.locator('#faq-question-reading-place')).toBeHidden();
  await field.fill('zzxq غير موجود');
  await expect(finder.getByRole('status')).toHaveText('ما لقينا سؤال مطابق.');
  await expect(page.getByRole('link', { name: 'ابحث في القاموس', exact: true })).toBeVisible();
  await expect(page.locator(`${faqQuestion}:visible`)).toHaveCount(0);
  await field.press('Escape');
  await expect(field).toBeFocused();
  await expect(field).toHaveValue('');
  await expect(page.locator(`${faqQuestion}:visible`)).toHaveCount(FAQ_QUESTION_COUNT);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
});

test('FAQ search respects exact shared hashes and browser Back does not leave an answer hidden', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/faq#faq-question-grill-me');
  const previous = page.locator('#faq-question-grill-me');
  await expect(previous).toBeFocused();
  const field = page.getByRole('searchbox', { name: 'ابحث في الأسئلة الشائعة' });
  await field.fill('متابعة القراءة');
  await expect(previous).toBeHidden();
  const result = page.locator('#faq-question-reading-place');
  await result.press('Enter');
  await result.locator('..').getByRole('link', { name: 'رابط هذا السؤال' }).press('Enter');
  await expect(page).toHaveURL('/faq#faq-question-reading-place');
  await expect(field).toHaveValue('متابعة القراءة');
  await expect(result).toBeFocused();

  await page.evaluate(() => history.back());
  await expect(page).toHaveURL('/faq#faq-question-grill-me');
  await expect(field).toHaveValue('');
  await expect(previous).toBeFocused();
  await expect(previous.locator('..')).toHaveAttribute('open', '');
});

test('FAQ questions and category navigation still work without JavaScript', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 360, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/faq');
    await expect(page.locator(`${faqQuestion}:visible`)).toHaveCount(FAQ_QUESTION_COUNT);
    await expect(page.getByRole('searchbox')).toHaveCount(0);
    await page.getByRole('navigation', { name: 'اختَر المرحلة اللي أنت فيها' }).getByRole('link', { name: /الفحص والمتابعة/ }).press('Enter');
    const summary = page.locator('#faq-question-reading-place');
    await summary.press('Enter');
    await expect(summary.locator('..')).toHaveAttribute('open', '');
    await expect(summary.locator('..').getByRole('link', { name: /افتح فهرس درس/ })).toHaveAttribute('href', '/learn/project-idea-mvp#reader-contents');
    await expect(summary.locator('..').getByRole('button', { name: 'ارجع للبحث', exact: true })).toHaveCount(0);
  } finally {
    await context.close();
  }
});

test('FAQ can revisit the same stage after search hides it without adding history', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto('/faq#faq-stage-verify');
  const heading = page.locator('#faq-stage-verify');
  await expect(heading).toBeFocused();
  const historyLength = await page.evaluate(() => history.length);
  const search = page.getByRole('searchbox', { name: 'ابحث في الأسئلة الشائعة' });
  await search.fill('GrillMe');
  await expect(heading).toBeHidden();
  const stage = page.getByRole('navigation', { name: 'اختَر المرحلة اللي أنت فيها' }).getByRole('link', { name: /الفحص والمتابعة/ });
  await stage.press('Enter');
  await expect(heading).toBeFocused();
  await expect(heading).toBeInViewport();
  await expect(search).toHaveValue('');
  await expect(page).toHaveURL('/faq#faq-stage-verify');
  expect(await page.evaluate(() => history.length)).toBe(historyLength);
});


test('FAQ can copy the exact shared question link without copying a search or existing URL query', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto('/faq?note=private-query#faq-question-reading-place');
  await page.getByRole('searchbox').fill('متابعة القراءة');
  const card = page.locator('#faq-question-reading-place').locator('..');
  const copy = card.getByRole('button', { name: 'نسخ رابط السؤال' });
  await copy.press('Enter');
  await expect(card.getByRole('status')).toHaveText('تم نسخ رابط السؤال.');
  await expect(copy).toBeFocused();
  expect(await page.evaluate(() => navigator.clipboard.readText()))
    .toBe(new URL('/faq#faq-question-reading-place', page.url()).href);
});

test('FAQ copy failures keep an exact selectable address and never report success', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: () => Promise.reject(new Error('Blocked')) } });
  });
  await page.goto('/faq?note=private-query#faq-question-reading-place');
  const card = page.locator('#faq-question-reading-place').locator('..');
  await card.getByRole('button', { name: 'نسخ رابط السؤال' }).press('Enter');
  await expect(card.getByRole('status')).toContainText('تعذّر النسخ التلقائي');
  await expect(card.getByRole('status')).not.toHaveText('تم نسخ رابط السؤال.');
  await card.getByRole('button', { name: 'تحديد رابط السؤال' }).press('Enter');
  const manual = card.getByRole('textbox', { name: 'رابط السؤال للنسخ اليدوي' });
  await expect(manual).toBeFocused();
  expect(await manual.evaluate((el: HTMLInputElement) => el.value.slice(el.selectionStart!, el.selectionEnd!)))
    .toBe(new URL('/faq#faq-question-reading-place', page.url()).href);
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
});

test('FAQ does not announce delayed copy feedback for a question hidden by a new search', async ({ page }) => {
  await page.addInitScript(() => {
    const pending = { tries: 0, reject: () => {} };
    Object.defineProperty(window, 'faqCopyPending', { value: pending });
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: {
      writeText: () => {
        pending.tries += 1;
        return new Promise((_resolve, reject) => { pending.reject = () => reject(new Error('Delayed permission failure')); });
      },
    } });
  });
  await page.goto('/faq#faq-question-reading-place');
  const card = page.locator('#faq-question-reading-place').locator('..');
  await card.getByRole('button', { name: 'نسخ رابط السؤال' }).press('Enter');
  await expect.poll(() => page.evaluate(() => (window as any).faqCopyPending.tries)).toBe(1);
  const search = page.getByRole('searchbox');
  await search.fill('MCP–STITCH');
  await expect(card).toBeHidden();
  await page.evaluate(() => (window as any).faqCopyPending.reject());
  await search.press('Escape');
  await expect(card).toBeVisible();
  await expect(card.getByRole('status')).not.toContainText('تعذّر النسخ التلقائي');
  await expect(card.getByRole('textbox')).toHaveCount(0);
});

test('FAQ Back reopens the exact answer and restores its search and link focus', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 844 });
  await page.goto('/faq');
  const search = page.getByRole('searchbox', { name: 'ابحث في الأسئلة الشائعة' });
  const query = 'متابعة القراءة';
  await search.fill(query);
  const question = page.locator('#faq-question-reading-place');
  const answer = question.locator('..');
  await question.press('Enter');
  const link = answer.getByRole('link', { name: 'افتح فهرس درس وجرّب موضع الرجوع' });
  await link.press('Enter');
  await expect(page).toHaveURL('/learn/project-idea-mvp#reader-contents');
  await page.goBack();
  await expect(page).toHaveURL('/faq');
  await expect(search).toHaveValue(query);
  await expect(answer).toHaveAttribute('open', '');
  await expect(link).toBeFocused();
  expect(await page.evaluate(() => JSON.stringify([history.state, { ...localStorage }, { ...sessionStorage }]))).not.toContain(query);
  await page.reload();
  await expect(search).toHaveValue('');
  await expect(answer).not.toHaveAttribute('open', '');
});

test('diagram worked examples are keyboard destinations on a narrow screen without scripts', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/diagrams');
    const index = page.getByRole('navigation', { name: 'أمثلة اختيار المخطط' });
    const links = index.getByRole('link');
    await expect(links).toHaveCount(11);
    await expect(index.getByRole('link', { name: 'خطأ تحميل الشاشة ولا تغيير حالة الطلب؟' })).toHaveAttribute('href', '#diagram-guide-screen-or-record');
    for (const link of await links.all()) {
      const hash = (await link.getAttribute('href'))!;
      expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await link.press('Enter');
      await expect(page).toHaveURL('/diagrams' + hash);
      const destination = page.locator(hash);
      await expect(destination).toBeFocused();
      if (hash.endsWith('undocumented-clock')) {
        await destination.press('Enter');
        const panel = destination.locator('..');
        const back = panel.getByRole('link', { name: 'ارجع لنفس المثال في فهرس المخططات' });
        await expect(back).toBeVisible();
        await expect(back).toHaveAccessibleDescription(await link.innerText());
        await back.press('Enter');
        await expect(panel).toHaveAttribute('open', '');
      } else {
        const back = destination.locator('..').getByRole('link', { name: 'ارجع لنفس المثال في فهرس المخططات' }).last();
        await expect(back).toHaveAccessibleDescription(await link.innerText());
        await back.press('Enter');
      }
      await expect(page).toHaveURL('/diagrams#diagram-index-entry-' + hash.slice(1));
      await expect(link).toBeFocused();
      await expect(link).toBeInViewport();
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

test('Tab and Shift+Tab leave a term definition at its original reading position', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 780 });
  await page.goto('/');
  const card = page.locator('.home-lesson-card');
  const term = card.getByRole('button', { name: 'MVP', exact: true }).first();
  const dialog = page.getByRole('dialog', { name: /MVP/ });
  await term.focus();
  await term.press('Tab');
  await page.evaluate(() => document.activeElement?.setAttribute('data-next-after-term', ''));
  await term.focus();
  await term.press('Shift+Tab');
  await page.evaluate(() => document.activeElement?.setAttribute('data-previous-before-term', ''));

  // Keyboard focus can return without scrolling, e.g. while restoring the
  // previous inline position. The next activation must bring the term into view.
  await page.evaluate(() => window.scrollTo({ top: 1600, behavior: 'instant' }));
  await term.evaluate(element => (element as HTMLElement).focus({ preventScroll: true }));
  await expect(term).not.toBeInViewport();
  await page.keyboard.press('Enter');
  await expect(term).toBeInViewport();
  await expect(dialog).toBeFocused();
  await page.keyboard.press('Tab');
  const close = dialog.getByRole('button', { name: 'إغلاق التلميح' });
  await expect(close).toBeFocused();
  await page.keyboard.press('Tab');
  const glossary = dialog.getByRole('link', { name: 'القاموس الكامل' });
  await expect(glossary).toBeFocused();
  for (const control of [close, glossary]) {
    const bounds = await control.boundingBox();
    expect(bounds?.width).toBeGreaterThanOrEqual(44);
    expect(bounds?.height).toBeGreaterThanOrEqual(44);
  }
  await page.keyboard.press('Tab');
  await expect(page.locator('[data-next-after-term]')).toBeFocused();
  await expect(dialog).toHaveCount(0);

  await term.press('Enter');
  await expect(dialog).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(close).toBeFocused();
  await page.keyboard.press('Shift+Tab');
  await expect(page.locator('[data-previous-before-term]')).toBeFocused();
  await expect(dialog).toHaveCount(0);
  await expect(term).toHaveAttribute('aria-expanded', 'false');

  await term.press('Enter');
  await expect(dialog).toBeFocused();
  await page.keyboard.press('Shift+Tab');
  await expect(page.locator('[data-previous-before-term]')).toBeFocused();
  await expect(dialog).toHaveCount(0);
});

test('catalog technical terms open their exact glossary definitions without scripts', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 780 } });
  try {
    const page = await context.newPage();
    for (const [term, slug] of [['MVP', 'mvp'], ['PRD', 'prd']]) {
      await page.goto('/');
      const link = page.getByRole('main').getByRole('link', { name: term, exact: true }).first();
      await expect(link).toHaveAttribute('href', `/glossary#${slug}`);
      await expect(link).not.toHaveAttribute('aria-haspopup');
      await link.focus();
      await link.press('Enter');
      await expect(page).toHaveURL(`/glossary#${slug}`);
      const heading = page.locator(`#${slug}`);
      await expect(heading).toHaveText(term);
      await expect(heading).toBeInViewport();
      await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    }
  } finally {
    await context.close();
  }
});

test('the offline preparation answer distinguishes diagram source and external tools', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/faq#faq-question-offline-preflight');
    const question = page.locator('#faq-question-offline-preflight');
    const panel = question.locator('..');
    if (await panel.getAttribute('open') === null) await question.press('Enter');
    await expect(panel).toContainText('افتح تبويب المصدر وتأكد إن النص ظاهر وقابل للتحديد');
    await expect(panel).toContainText('الفيديو والمحرّر الخارجيان يحتاجان اتصالًا');
    await expect(panel).toContainText('من نفس ملف المتصفح افتح صفحة المحفوظات من جديد');
    await expect(panel).toContainText('مفضلة الدورة مش إشارة مرجعية بالمتصفح ولا بتحفظ نسخة بدون نت');
    await expect(panel).toContainText('إذا قائمة المحفوظات ما فتحت، جرّب عنوان الدرس المحفوظ مباشرةً من نفس ملف المتصفح');
    const back = panel.getByRole('link', { name: 'ارجع لقائمة الدروس المحفوظة', exact: true });
    expect((await back.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await back.press('Enter');
    await expect(page).toHaveURL('/saved');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

for (const javaScriptEnabled of [true, false]) {
  test(`the lesson contents reaches its own definitions and back while disconnected (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      const contents = page.getByRole('navigation', { name: 'داخل الموضوع' });
      const jump = contents.getByRole('link', { name: 'مصطلحات هذا الدرس', exact: true });
      await page.goto('/learn/nextjs-app-router');
      await expect(jump).toHaveCount(0);
      const route = '/learn/relational-erd-design';
      await page.goto(route);
      await context.setOffline(true);
      if(javaScriptEnabled){
        // The transport is genuinely disconnected. Some Chromium sessions
        // leave navigator.onLine unchanged, so explicitly exercise the same
        // offline event the component observes.
        await page.evaluate(()=>{
          Object.defineProperty(navigator,'onLine',{configurable:true,value:false});
          window.dispatchEvent(new Event('offline'));
        });
      }
      const terms = page.getByRole('region', { name: 'مصطلحات هذا الدرس' });
      const back = terms.getByRole('link', { name: 'الرجوع إلى فهرس الدرس', exact: true });
      for (const link of [jump, back]) expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await jump.press('Enter');
      await expect(page).toHaveURL(route + '#reader-glossary-title');
      await expect(terms.getByRole('heading')).toBeFocused();
      await expect(terms.getByRole('heading')).toBeInViewport();
      await expect(terms.locator('dd').first()).not.toBeEmpty();
      const erd = terms.getByRole('link', { name: 'ERD في القاموس', exact: true });
      await expect(erd).toHaveAccessibleDescription(/رابط «في القاموس» يفتح صفحة ثانية ويحتاج اتصالًا/);
      if(javaScriptEnabled){
        await expect(erd).toHaveAttribute('data-reader-glossary-destination','/glossary#erd');
        await expect(erd).toHaveAttribute('aria-disabled','true');
        expect(await erd.getAttribute('href')).toBeNull();
        await erd.press('Enter');
        await expect(erd).toBeFocused();
        await expect(page).toHaveURL(route+'#reader-glossary-title');
        await expect(terms.getByRole('status')).toContainText('رابط القاموس العام ينتظر الاتصال');
        await context.setOffline(false);
        await page.evaluate(()=>{
          Object.defineProperty(navigator,'onLine',{configurable:true,value:true});
          window.dispatchEvent(new Event('online'));
        });
        await expect(erd).toHaveAttribute('href','/glossary#erd');
        await expect(erd).not.toHaveAttribute('aria-disabled','true');
        await expect(erd).toBeFocused();
      }else{
        await expect(erd).toHaveAttribute('href','/glossary#erd');
      }
      await back.press('Enter');
      await expect(page).toHaveURL(route + '#reader-contents');
      await expect(contents).toBeFocused();
      expect(await page.evaluate(() => localStorage.getItem('ai-agents-reader-place-v1:relational-erd-design'))).toBeNull();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
    }
  });
}

test('a term definition closes when scrolling leaves its trigger offscreen without undoing the scroll', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 780 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const term = page.locator('.home-lesson-card').getByRole('button', { name: 'MVP', exact: true }).first();
  const dialog = page.getByRole('dialog', { name: /MVP/ });
  await term.scrollIntoViewIfNeeded();
  await term.press('Enter');
  await expect(dialog).toBeFocused();
  await expect(term).toHaveAttribute('aria-expanded', 'true');
  const before = await page.evaluate(() => window.scrollY);
  await page.mouse.move(319, 590);
  await page.mouse.wheel(0, 1300);
  await expect.poll(() => term.evaluate(element => element.getBoundingClientRect().bottom)).toBeLessThanOrEqual(0);
  await expect(dialog).toHaveCount(0);
  await expect(term).toBeFocused();
  await expect(term).toHaveAttribute('aria-expanded', 'false');
  expect(await page.evaluate(() => window.scrollY)).toBeGreaterThan(before + 500);

  await term.scrollIntoViewIfNeeded();
  await term.press('Enter');
  await expect(dialog).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0);
  await expect(term).toBeFocused();
});

test('held Enter after dismissing a term definition does not reopen it', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 780 });
  await page.goto('/');
  const term = page.locator('.home-lesson-card').getByRole('button', { name: 'MVP', exact: true }).first();
  const dialog = page.getByRole('dialog', { name: /MVP/ });
  await expect(term).toHaveAttribute('aria-expanded', 'false');
  await term.press('Enter');
  await expect(dialog).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(dialog.getByRole('button', { name: 'إغلاق التلميح' })).toBeFocused();
  await page.keyboard.down('Enter');
  try {
    await expect(dialog).toHaveCount(0);
    await expect(term).toBeFocused();
    await page.keyboard.down('Enter');
    await page.keyboard.down('Enter');
    await expect(term).toHaveAttribute('aria-expanded', 'false');
    await expect(term).toBeFocused();
    await expect(dialog).toHaveCount(0);
  } finally {
    await page.keyboard.up('Enter');
  }
  await page.keyboard.press('Enter');
  await expect(dialog).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(term).toBeFocused();
  await page.keyboard.press('Space');
  await expect(dialog).toBeFocused();
  await expect(page).toHaveURL('/');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('keyboard term activation reveals a trigger obscured by the sticky header before opening its definition',async({page})=>{
  await page.setViewportSize({width:320,height:480});
  await page.goto('/');
  await page.evaluate(()=>document.documentElement.style.setProperty('font-size','32px','important'));
  const term=page.locator('.home-lesson-card').getByRole('button',{name:'MVP',exact:true}).first();
  const dialog=page.getByRole('dialog',{name:/MVP/});
  await expect(term).toHaveAttribute('aria-expanded','false');
  await term.evaluate(element=>{
    const header=document.querySelector('.site-header-main')!;
    const r=element.getBoundingClientRect(),h=header.getBoundingClientRect();
    window.scrollBy({top:r.top+r.height/2-(h.top+h.height/2),behavior:'instant'});
    (element as HTMLElement).focus({preventScroll:true});
  });
  const unobstructed=()=>term.evaluate(element=>{
    const r=element.getBoundingClientRect();
    const hit=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);
    return Boolean(hit&&element.contains(hit));
  });
  await expect(term).toBeFocused();
  await expect(term).toBeInViewport();
  expect(await unobstructed()).toBe(false);
  await page.keyboard.press('Enter');
  await expect(dialog).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0);
  await expect(term).toBeFocused();
  await expect.poll(unobstructed,{timeout:2000}).toBe(true);
  await expect(term).toBeInViewport({ratio:1});
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
});
