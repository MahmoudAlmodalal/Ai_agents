import { expect, test, type Locator } from '@playwright/test';

async function assertTextWithinCard(token: Locator, card: Locator) {
  const cardBox = await card.boundingBox();
  expect(cardBox).not.toBeNull();
  const rects = await token.evaluate((node) => {
    const range = document.createRange();
    range.selectNodeContents(node);
    return Array.from(range.getClientRects(), ({ left, right }) => ({ left, right }));
  });
  expect(rects.length).toBeGreaterThan(0);
  const clipped = rects.filter(rect => rect.left < cardBox!.x || rect.right > cardBox!.x + cardBox!.width);
  expect(clipped, 'all text rects should fit inside the card, not just the document').toEqual([]);
}

test('historical dashboard records remain readable on a 320px phone', async ({ page }) => {
  const slug = 'project-idea-mvp';
  const bookmark = 'historical-project-outline-from-before-the-current-course-catalog';
  const quizId = `${slug}-previous-objective-quiz-for-mvp-scope-and-evidence`;
  const assessmentId = `${slug}-previous-practical-assessment-for-problem-evidence`;
  const date = '2026-10-19T12:00:00.000Z';
  const legacy = {
    criterionId: 'idea-mvp-previous-applicant-interview-evidence-and-project-scope',
    criterionVersion: 1, scaleId: `${slug}-previous-rubric-scale-for-project-evidence`,
    scaleVersion: 1, ratingId: 'documented-but-awaiting-review', ratedAt: date,
  };
  await page.setViewportSize({ width: 320, height: 800 });
  await page.addInitScript(({ slug, bookmark, quizId, assessmentId, date, legacy }) => {
    localStorage.setItem('engineering_guide_bookmarks', JSON.stringify([slug, bookmark]));
    localStorage.setItem('engineering_guide_recently_viewed', JSON.stringify([slug]));
    localStorage.setItem('ai-agents-quiz-attempts-v1', JSON.stringify({ schemaVersion: 1, byTopic: {
      [slug]: [{
        attemptId: 'prior-version-attempt', topicSlug: slug, quizId, quizVersion: 1,
        policyId: 'previous-scoring-policy', policyVersion: 1,
        answers: [{ questionId: 'idea-mvp-q-evidence', questionVersion: 1, selectedOptionId: 'old-option', correctness: 'correct' }],
        correctCount: 1, incorrectCount: 0, unansweredCount: 0, score: 1, maxScore: 1,
        submittedAt: date, selfCheck: true, previewOnly: true,
      }],
    } }));
    localStorage.setItem('ai-agents-practical-assessments-v1', JSON.stringify({ schemaVersion: 1, byTopic: {
      [slug]: {
        topicSlug: slug, assessmentId, assessmentVersion: 1, scaleId: legacy.scaleId, scaleVersion: 1,
        criteria: [{ criterionId: legacy.criterionId, criterionVersion: legacy.criterionVersion }],
        ratings: [], history: [legacy], updatedAt: date, selfAssessment: true, previewOnly: true,
      },
    } }));
  }, { slug, bookmark, quizId, assessmentId, date, legacy });
  await page.goto('/dashboard');
  await page.evaluate(() => document.fonts.ready.then(() => undefined));
  const bookmarkSection = page.getByTestId('section-bookmarks');
  const legacyBookmark = bookmarkSection.getByText(new RegExp(bookmark));
  await expect(legacyBookmark).toBeVisible();
  const quiz = page.getByTestId('quiz-attempt-row');
  const oldQuiz = quiz.getByText(new RegExp(quizId));
  await expect(oldQuiz).toBeVisible();
  await expect(quiz).toContainText('معرّف اختبار مختلف؛ لا يمكن ترتيب النسختين');
  await expect(quiz.getByRole('link', { name: /افتح الإصدار الحالي من الفحص/ })).toHaveAttribute('href', /#reader-quiz$/);
  const savedAttempt = page.getByTestId('section-recent-views').getByRole('link', { name: /^اعرض آخر محاولة محفوظة:/ });
  expect((await savedAttempt.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await savedAttempt.press('Enter');
  await expect(page).toHaveURL('/dashboard#dashboard-latest-quiz-project-idea-mvp');
  await expect(quiz).toBeFocused();
  await expect(quiz).toBeInViewport();
  await expect(quiz).toContainText('معرّف اختبار مختلف؛ لا يمكن ترتيب النسختين');
  const rubric = page.getByTestId('practical-assessment-row');
  const oldRubric = rubric.getByText(assessmentId, { exact: true });
  await expect(rubric).toContainText('تقييم محفوظ لإصدار سابق');
  const olderRecord = page.getByRole('link', { name: /^اعرض سجل التقييم المحفوظ:/ });
  await olderRecord.press('Enter');
  await expect(rubric).toBeFocused();
  await expect(rubric).toContainText('لا توجد أحكام حالية على المعايير');
  const history = rubric.locator('summary').filter({ hasText: 'أحكام محفوظة لإصدارات أقدم (1)' });
  await expect(history).toHaveAccessibleName(/^أحكام محفوظة لإصدارات أقدم \(1\)\s*:\s*اختيار فكرة المشروع/);
  expect((await history.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await history.press('Enter');
  await expect(history).toBeFocused();
  const oldCriterion = rubric.getByText(legacy.criterionId, { exact: true });
  await expect(oldCriterion).toBeVisible();

  await assertTextWithinCard(legacyBookmark, bookmarkSection);
  await assertTextWithinCard(oldQuiz, quiz);
  await assertTextWithinCard(oldRubric, rubric);
  await assertTextWithinCard(oldCriterion, rubric);
  const stored = await page.evaluate((slug) => JSON.parse(localStorage.getItem('ai-agents-practical-assessments-v1')!).byTopic[slug], slug);
  expect(stored.assessmentId).toBe(assessmentId);
  expect(stored.history).toEqual([legacy]);
});

test('unmatched historical records are not mistaken for an empty dashboard or assigned to a different topic', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  const bookmark = 'legacy-bookmark-no-current-topic';
  const visit = 'legacy-visit-no-current-topic-' + 'syntheticIdentifier'.repeat(8);
  const checklistKey = 'application-html-checklist-v1:["legacy-checklist-no-current-topic","step-1"]';
  await page.addInitScript(({ bookmark, visit, checklistKey }) => {
    localStorage.setItem('engineering_guide_bookmarks', JSON.stringify([bookmark]));
    localStorage.setItem('engineering_guide_recently_viewed', JSON.stringify([visit]));
    localStorage.setItem(checklistKey, 'true');
  }, { bookmark, visit, checklistKey });

  await page.goto('/dashboard');
  const favorites = page.getByTestId('section-bookmarks');
  const visits = page.getByTestId('section-recent-views');
  const checklists = page.getByTestId('section-checklists');
  await expect(favorites).toContainText('في مفضلة محفوظة');
  await expect(favorites).toContainText(bookmark);
  await expect(favorites.getByRole('link')).toHaveCount(1);
  await expect(favorites.getByRole('link', { name: 'افتح قائمة الدروس المحفوظة بدون إنترنت', exact: true })).toHaveAttribute('href', '/saved');
  await expect(visits).toContainText('في زيارات محفوظة');
  await expect(visits).toContainText(visit);
  await assertTextWithinCard(visits.getByText(visit, { exact: true }), visits);
  await expect(visits.getByRole('link')).toHaveCount(0);
  const metric = page.getByTestId('metric-recent-views');
  await expect(metric.locator('strong')).toHaveText('0');
  await expect(metric).toContainText('سجلات زيارة خارج العدد: 1');
  await expect(page.getByRole('link', { name: 'افتح سجل الزيارات الأخيرة', exact: true })).toBeVisible();
  await expect(checklists).toContainText('في عناصر قديمة محفوظة');
  await expect(checklists).toContainText('مفاتيح قديمة غير محسومة: 1');
  await expect(checklists.getByRole('link')).toHaveCount(0);
  await expect(page.getByTestId('empty-dashboard-notice')).toHaveCount(0);
  expect(await page.evaluate(key => localStorage.getItem(key), checklistKey)).toBe('true');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('the dashboard shortcut opens the actual latest visit without claiming a saved position', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/learn/discovery-grill-me');
  await expect.poll(() => page.evaluate(() => localStorage.getItem('engineering_guide_recently_viewed'))).toContain('discovery-grill-me');
  await page.goto('/learn/project-idea-mvp');
  await expect.poll(() => page.evaluate(() => JSON.parse(localStorage.getItem('engineering_guide_recently_viewed') ?? '[]')[0])).toBe('project-idea-mvp');
  await page.goto('/dashboard');
  const recent = page.getByRole('link', { name: /^افتح آخر موضوع زرته:/ });
  await expect(recent).toHaveAttribute('href', '/learn/project-idea-mvp');
  await expect(recent).toHaveAccessibleDescription(/بيفتح بداية الموضوع/);
  expect((await recent.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await recent.press('Enter');
  await expect(page).toHaveURL('/learn/project-idea-mvp');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await page.evaluate(() => localStorage.setItem('engineering_guide_recently_viewed', JSON.stringify(['legacy-unresolved-latest', 'project-idea-mvp'])));
  await page.goto('/dashboard');
  const history = page.getByTestId('section-recent-views');
  await expect(history.getByText(/legacy-unresolved-latest/)).toBeVisible();
  await expect(recent).toHaveCount(0);
  const fallback = page.getByRole('link', { name: 'افتح سجل الزيارات الأخيرة', exact: true });
  expect((await fallback.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await expect(fallback).toHaveAccessibleDescription(/مش هو آخر زيارة/);
  await fallback.press('Enter');
  await expect(page).toHaveURL('/dashboard#section-recent-views');
  await expect(history).toBeFocused();
  await expect(history.locator('a[href="/learn/project-idea-mvp"]')).toBeVisible();
  const metric = page.getByTestId('metric-recent-views');
  await expect(metric.locator('strong')).toHaveText('1');
  await expect(metric).toContainText('سجلات زيارة خارج العدد: 1');
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('engineering_guide_recently_viewed')!))).toEqual(['legacy-unresolved-latest', 'project-idea-mvp']);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('a recent visit offers the same lesson review without recording a rating', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/learn/project-idea-mvp');
  await expect.poll(() => page.evaluate(() => localStorage.getItem('engineering_guide_recently_viewed'))).toContain('project-idea-mvp');
  await page.goto('/dashboard');
  const visits = page.getByTestId('section-recent-views');
  await expect(visits).toContainText('ما بيسجّل تقييمًا');
  await expect(visits.getByRole('link', { name: /^اعرض سجل التقييم المحفوظ:/ })).toHaveCount(0);
  const review = visits.getByRole('link', { name: 'افتح معايير مراجعة التمرين : اختيار فكرة المشروع وتحديد MVP', exact: true });
  await expect(review).toHaveAttribute('href', '/learn/project-idea-mvp#reader-rubric');
  expect((await review.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  const metric = page.getByTestId('metric-assessments').locator('strong');
  await expect(metric).toHaveText('0');
  const before = await page.evaluate(() => localStorage.getItem('ai-agents-practical-assessments-v1'));
  await review.press('Enter');
  await expect(page).toHaveURL('/learn/project-idea-mvp#reader-rubric');
  await expect(page.getByRole('heading', { name: 'مراجعة ذاتية لمخرجات التمرين', exact: true })).toBeFocused();
  expect(await page.evaluate(() => localStorage.getItem('ai-agents-practical-assessments-v1'))).toBe(before);
  await page.goto('/dashboard');
  await expect(metric).toHaveText('0');
  await expect(visits).toContainText('زيارة محفوظة');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('the latest-visit shortcut resumes an explicitly saved current section without treating visits as progress', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  const slug = 'project-idea-mvp';
  const route = '/learn/' + slug;
  const key = 'ai-agents-reader-place-v1:' + slug;
  await page.goto(route);
  const picker = page.getByRole('region', { name: 'موضع الرجوع في هذا الدرس' });
  await picker.locator('summary').press('Enter');
  await picker.getByRole('combobox').selectOption('reader-checklist');
  await picker.getByRole('button', { name: 'احفظ الموضع' }).press('Enter');
  await expect(picker.getByRole('status')).toContainText('انحفظ موضعك');
  const original = await page.evaluate(key => localStorage.getItem(key), key);
  expect(original).not.toBeNull();
  await expect.poll(() => page.evaluate(() => localStorage.getItem('engineering_guide_recently_viewed'))).toContain(slug);

  await page.goto('/dashboard');
  const latest = page.getByRole('link', { name: /^افتح آخر موضوع زرته:/ });
  const resume = page.getByRole('link', { name: /^تابع آخر موضوع من: قائمة التحقق/ });
  await expect(latest).toHaveAttribute('href', route);
  await expect(resume).toHaveAttribute('href', route + '#reader-checklist');
  expect((await resume.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  await resume.press('Enter');
  await expect(page).toHaveURL(route + '#reader-checklist');
  await expect(page.locator('#reader-checklist')).toBeFocused();
  await expect(page.getByRole('complementary').getByRole('checkbox').first()).not.toBeChecked();
  expect(await page.evaluate(key => localStorage.getItem(key), key)).toBe(original);

  await page.evaluate(({ key, original }) => {
    localStorage.setItem(key, JSON.stringify({ ...JSON.parse(original), version: 999 }));
  }, { key, original: original! });
  await page.goto('/dashboard');
  await expect(latest).toHaveAttribute('href', route);
  await expect(resume).toHaveCount(0);
  expect(await page.evaluate(key => JSON.parse(localStorage.getItem(key)!).version, key)).toBe(999);
});

test('the visit explanation distinguishes reading position and submitting a quiz without changing records', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.addInitScript(() => {
    localStorage.setItem('engineering_guide_recently_viewed', JSON.stringify(['project-idea-mvp']));
  });
  await page.goto('/dashboard');
  const visits = page.getByTestId('section-recent-views');
  await expect(visits.getByText('زيارة محفوظة', { exact: true })).toBeVisible();
  await expect(visits.getByRole('link', { name: /^اعرض آخر محاولة محفوظة:/ })).toHaveCount(0);
  const help = visits.getByText('شو الفرق بين الزيارة وموضع القراءة والمحاولة؟', { exact: true });
  expect((await help.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  const before = await page.evaluate(() => JSON.stringify({ ...localStorage }));
  await help.press('Enter');
  await expect(help).toBeFocused();
  const answer = help.locator('..');
  await expect(answer).toHaveAttribute('open', '');
  await expect(answer).toContainText('حتى لو ما قرأته كله');
  await expect(answer).toContainText('مش دليل إنك خلّصت الأقسام قبله');
  await expect(answer).toContainText('ما في محاولة جديدة مسجّلة من هالزيارة');
  expect(await page.evaluate(() => JSON.stringify({ ...localStorage }))).toBe(before);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('a recent visit jumps to the matching saved checklist, not to old marks or another lesson', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  const slug = 'project-idea-mvp';
  const other = 'discovery-grill-me';
  const legacy = 'application-html-checklist-v1:["discovery-grill-me","old-step"]';
  const currentKey = 'application-checklists-v1';

  await page.goto('/learn/' + other);
  await expect.poll(() => page.evaluate(() => localStorage.getItem('engineering_guide_recently_viewed'))).toContain(other);
  await page.evaluate(key => localStorage.setItem(key, 'true'), legacy);
  await page.goto('/learn/' + slug);
  const mark = page.getByRole('group', { name: 'قائمة تحقق التطبيق', exact: true }).getByRole('checkbox').first();
  await mark.check();
  await expect.poll(() => page.evaluate(key => localStorage.getItem(key), currentKey)).toContain(slug);
  const before = await page.evaluate(keys => keys.map(key => localStorage.getItem(key)), [currentKey, legacy]);

  await page.goto('/dashboard');
  const visits = page.getByTestId('section-recent-views');
  const shortcuts = visits.getByRole('link', { name: /^اعرض اختيارات القائمة المحفوظة:/ });
  await expect(shortcuts).toHaveCount(1);
  await expect(shortcuts).toHaveAttribute('href', '#dashboard-saved-checklist-' + slug);
  expect((await shortcuts.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  const records = page.getByTestId('section-checklists');
  await expect(records).toContainText('قائمة محفوظة قديمة');

  await shortcuts.press('Enter');
  const exact = records.locator('#dashboard-saved-checklist-' + slug);
  await expect(page).toHaveURL('/dashboard#dashboard-saved-checklist-' + slug);
  await expect(exact).toBeFocused();
  await expect(exact).toBeInViewport();
  await expect(exact).toContainText('قائمة الموضوع الحالية');
  await expect(exact).toContainText('1 اختيار ذاتي ظاهر');
  const returns = records.getByRole('link', { name: /^ارجع لاختصار قائمة التحقق في الزيارات:/ });
  await expect(returns).toHaveCount(1);
  const back = exact.getByRole('link', { name: /^ارجع لاختصار قائمة التحقق في الزيارات:/ });
  await expect(back).toHaveAttribute('href', '#dashboard-visit-checklist-' + slug);
  expect((await back.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await back.press('Enter');
  await expect(page).toHaveURL('/dashboard#dashboard-visit-checklist-' + slug);
  await expect(shortcuts).toBeFocused();
  await expect(shortcuts).toBeInViewport();
  await expect.poll(() => shortcuts.evaluate(el => el.getBoundingClientRect().top >=
    (document.querySelector('.site-header-main')?.getBoundingClientRect().bottom ?? 0)
  )).toBe(true);
  await shortcuts.press('Enter');
  await expect(exact).toBeFocused();
  expect(await page.evaluate(keys => keys.map(key => localStorage.getItem(key)), [currentKey, legacy])).toEqual(before);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);

  // Simulate an empty recent-visit history in this synthetic browser profile only.
  await page.evaluate(() => localStorage.removeItem('engineering_guide_recently_viewed'));
  await page.reload();
  await expect(exact).toContainText('1 اختيار ذاتي ظاهر');
  await expect(shortcuts).toHaveCount(0);
  await expect(returns).toHaveCount(0);
  expect(await page.evaluate(keys => keys.map(key => localStorage.getItem(key)), [currentKey, legacy])).toEqual(before);
});

test('only the newest attempt links back to its exact recent-visit shortcut without writing an attempt', async ({ page }) => {
  const slug = 'project-idea-mvp';
  const other = 'discovery-grill-me';
  const storage = 'ai-agents-quiz-attempts-v1';
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/learn/' + slug + '#reader-quiz');
  const quiz = page.getByRole('region', { name: 'فحص ذاتي للمفاهيم', exact: true });
  const submit = quiz.getByRole('button', { name: 'إرسال الإجابات', exact: true });
  await submit.press('Enter');
  await expect(quiz.getByText('عرض سجل المحاولات (1)', { exact: true })).toBeVisible();
  await quiz.getByRole('button', { name: 'إعادة المحاولة', exact: true }).press('Enter');
  await quiz.getByRole('radio', { name: 'افتراض يحتاج تحققاً مع ذكر من يمكن سؤاله', exact: true }).check();
  await submit.press('Enter');
  await expect(quiz.getByText('عرض سجل المحاولات (2)', { exact: true })).toBeVisible();
  const before = await page.evaluate(({ key, topic }) => {
    const document = JSON.parse(localStorage.getItem(key)!);
    const [older, newer] = document.byTopic[topic];
    older.submittedAt = '2026-12-20T14:05:00+02:00'; // 12:05 UTC
    newer.submittedAt = '2026-12-20T12:10:00Z';
    document.byTopic[topic] = [newer, older]; // Legacy storage order need not be chronological.
    const original = JSON.stringify(document);
    localStorage.setItem(key, original);
    return original;
  }, { key: storage, topic: slug });
  await page.reload();
  const history = quiz.getByText('عرض سجل المحاولات (2)', { exact: true });
  await expect(history).toBeVisible();
  await history.press('Enter');
  await expect(history.locator('..').getByRole('listitem').first()).toContainText('1/');
  await page.goto('/learn/' + other);
  await expect.poll(() => page.evaluate(() => JSON.parse(localStorage.getItem('engineering_guide_recently_viewed') ?? '[]'))).toEqual([other, slug]);
  const saved = () => page.evaluate(key => localStorage.getItem(key), storage);
  expect(await saved()).toBe(before);

  await page.goto('/dashboard');
  const visits = page.getByTestId('section-recent-views');
  const jump = visits.getByRole('link', { name: /^اعرض آخر محاولة محفوظة:/ });
  await expect(jump).toHaveCount(1);
  await jump.press('Enter');
  await expect(page).toHaveURL('/dashboard#dashboard-latest-quiz-' + slug);
  const rows = page.getByTestId('quiz-attempt-row');
  await expect(rows).toHaveCount(2);
  const newest = rows.first();
  await expect(newest).toBeFocused();
  await expect(newest).toContainText('صحيح: 1');
  const back = newest.getByRole('link', { name: /^ارجع لاختصار الزيارة:/ });
  await expect(rows.last().getByRole('link', { name: /^ارجع لاختصار الزيارة:/ })).toHaveCount(0);
  expect((await back.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await back.press('Enter');
  await expect(page).toHaveURL('/dashboard#dashboard-visit-quiz-' + slug);
  await expect(jump).toBeFocused();
  await expect(jump).toBeInViewport();
  const oldLink = rows.last().getByRole('link', { name: /^افتح الفحص الذاتي/ });
  await expect(oldLink).toHaveAccessibleDescription(/مش تفاصيل هاي المحاولة.*لمحاولة ثانية/);
  await expect(newest.getByRole('link', { name: /^افتح الفحص الذاتي/ })).not.toHaveAccessibleDescription(/مش تفاصيل هاي المحاولة/);
  await oldLink.press('Enter');
  await expect(page).toHaveURL('/learn/' + slug + '#reader-quiz');
  await expect(quiz.getByText(/هاي نتيجة محاولة سابقة/)).toBeVisible();
  await expect(quiz.getByText('صحيح: 1 · غير صحيح: 0 · بلا إجابة: 1.', { exact: false })).toBeVisible();
  expect(await saved()).toBe(before);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('from the latest visit the learner can find an older saved position and return without changing records', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  const older = 'project-idea-mvp';
  const latest = 'discovery-grill-me';
  await page.goto('/learn/' + older);
  const place = page.getByRole('region', { name: 'موضع الرجوع في هذا الدرس' });
  await place.locator('summary').press('Enter');
  await place.getByRole('combobox', { name: 'القسم اللي بدك ترجع له' }).selectOption('reader-steps');
  await place.getByRole('button', { name: 'احفظ الموضع', exact: true }).press('Enter');
  const key = 'ai-agents-reader-place-v1:' + older;
  await expect.poll(() => page.evaluate(name => localStorage.getItem(name), key)).toContain('reader-steps');
  await page.goto('/learn/' + latest);
  await expect.poll(() => page.evaluate(() => JSON.parse(localStorage.getItem('engineering_guide_recently_viewed') ?? '[]')[0])).toBe(latest);
  await page.goto('/dashboard');
  const latestShortcut = page.getByRole('link', { name: /^افتح آخر موضوع زرته:/ });
  const jump = page.getByRole('link', { name: 'شوف باقي الدروس اللي زرتها', exact: true });
  const list = page.getByRole('region', { name: 'قائمة الدروس التي زرتها' });
  const back = list.getByRole('link', { name: 'ارجع لاختصار آخر موضوع زرته', exact: true });
  await expect(latestShortcut).toHaveAttribute('href', '/learn/' + latest);
  await expect(page.getByRole('link', { name: /^تابع آخر موضوع من:/ })).toHaveCount(0);
  await expect(back).toBeHidden();
  const records = () => page.evaluate(name => [localStorage.getItem('engineering_guide_recently_viewed'), localStorage.getItem(name)], key);
  const before = await records();
  expect((await jump.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await jump.press('Enter');
  await expect(page).toHaveURL('/dashboard#dashboard-recent-lesson-list');
  await expect(list).toBeFocused();
  await expect(list).toBeInViewport();
  await expect(list.getByRole('link', { name: /^تابع من: خطوات التطبيق/ })).toHaveAttribute('href', '/learn/' + older + '#reader-steps');
  await page.keyboard.press('Tab');
  await expect(back).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL('/dashboard#dashboard-latest-visit-shortcut');
  await expect(latestShortcut).toBeFocused();
  expect(await records()).toEqual(before);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('a recent visit opens its exact saved self-assessment and returns without recording a new rating', async ({ page }) => {
  const slug = 'project-idea-mvp';
  const other = 'discovery-grill-me';
  const key = 'ai-agents-practical-assessments-v1';
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/learn/' + slug + '#reader-rubric');
  const rating = page.getByRole('group', { name: 'صياغة المشكلة ودليلها' }).getByLabel('اختيارك للتقييم الذاتي');
  await rating.selectOption('ready-for-review');
  const stored = () => page.evaluate(key => localStorage.getItem(key), key);
  await expect.poll(stored).toContain('ready-for-review');
  const before = await stored();
  await page.goto('/learn/' + other);
  await expect.poll(() => page.evaluate(() => JSON.parse(localStorage.getItem('engineering_guide_recently_viewed') ?? '[]'))).toEqual([other, slug]);
  await page.goto('/dashboard');
  const visits = page.getByTestId('section-recent-views');
  const view = visits.getByRole('link', { name: /^اعرض سجل التقييم المحفوظ:/ });
  await expect(view).toHaveCount(1);
  await expect(view).toHaveAccessibleName(/اختيار فكرة المشروع وتحديد MVP/);
  const visitRow = view.locator('..');
  await expect(visitRow.getByRole('link', { name: /^افتح معايير مراجعة التمرين/ })).toHaveAttribute('href', '/learn/' + slug + '#reader-rubric');
  expect((await view.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await view.press('Enter');
  await expect(page).toHaveURL('/dashboard#dashboard-saved-assessment-' + slug);
  const record = page.getByTestId('practical-assessment-row');
  await expect(record).toBeFocused();
  await expect(record).toBeInViewport();
  await expect(record).toContainText('صياغة المشكلة ودليلها');
  const back = record.getByRole('link', { name: /^ارجع لاختصار تقييم الزيارة:/ });
  expect((await back.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await back.press('Enter');
  await expect(page).toHaveURL('/dashboard#dashboard-visit-assessment-' + slug);
  await expect(view).toBeFocused();
  await expect(view).toBeInViewport();
  expect(await stored()).toBe(before);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('the dashboard orders practical self-assessments by instant and keeps original timestamps', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  const key = 'ai-agents-practical-assessments-v1';
  const earlier = { slug: 'project-idea-mvp', updatedAt: '2026-12-21T00:04:00+02:00' }; // 22:04 UTC
  const later = { slug: 'discovery-grill-me', updatedAt: '2026-12-20T22:05:00Z' };
  await page.addInitScript(({ key, records }) => {
    const byTopic = Object.fromEntries(records.map(({ slug, updatedAt }) => [slug, {
      topicSlug: slug, assessmentId: 'historical-test-rubric', assessmentVersion: 1,
      scaleId: 'historical-test-scale', scaleVersion: 1, criteria: [], ratings: [], history: [],
      updatedAt, selfAssessment: true, previewOnly: true,
    }]));
    const original = JSON.stringify({ schemaVersion: 1, byTopic });
    localStorage.setItem(key, original);
    Reflect.set(window, 'expectedAssessmentFixture', original);
  }, { key, records: [earlier, later] });
  await page.goto('/dashboard');
  const section = page.getByTestId('section-assessments');
  const rows = section.getByTestId('practical-assessment-row');
  await expect(rows).toHaveCount(2);
  await expect(section).toContainText('من الأحدث للأقدم');
  await expect(section).toContainText('الوقت المعروض حسب توقيت هذا المتصفح');
  await expect(rows.first().getByRole('link', { name: 'استجواب الفكرة واستكشاف المتطلبات (Grill Me)', exact: true })).toHaveAttribute('href', '/learn/' + later.slug);
  await expect(rows.first().locator('time')).toHaveAttribute('datetime', later.updatedAt);
  await expect(rows.last().locator('time')).toHaveAttribute('datetime', earlier.updatedAt);
  expect(await page.evaluate(key => localStorage.getItem(key) === Reflect.get(window, 'expectedAssessmentFixture'), key)).toBe(true);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('two historical assessment controls identify which lesson they open and leave records unchanged', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  const key = 'ai-agents-practical-assessments-v1';
  const slugs = ['project-idea-mvp', 'discovery-grill-me'];
  const date = '2026-10-19T12:00:00.000Z';
  const source = JSON.stringify({ schemaVersion: 1, byTopic: Object.fromEntries(slugs.map(slug => [slug, {
    topicSlug: slug, assessmentId: 'previous-practice-assessment', assessmentVersion: 1, scaleId: 'old-judgment-scale', scaleVersion: 1,
    criteria: [{ criterionId: `old-criterion-${slug}`, criterionVersion: 1 }],
    ratings: [], history: [{ criterionId: `old-criterion-${slug}`, criterionVersion: 1, scaleId: 'old-judgment-scale', scaleVersion: 1, ratingId: 'needs-evidence', ratedAt: date }],
    updatedAt: date, selfAssessment: true, previewOnly: true,
  }])) });
  await page.addInitScript(({ key, source }) => localStorage.setItem(key, source), { key, source });
  await page.goto('/dashboard');
  const rows = page.getByTestId('practical-assessment-row');
  await expect(rows).toHaveCount(2);
  const controls = rows.locator('summary');
  await expect(controls).toHaveCount(2);
  for (const slug of slugs) {
    const row = rows.filter({ has: page.locator(`a[href="/learn/${slug}"]`) });
    const title = await row.locator(`a[href="/learn/${slug}"]`).innerText();
    const control = row.locator('summary');
    await expect(control).toHaveAccessibleName(`أحكام محفوظة لإصدارات أقدم (1) : ${title.trim()}`);
    expect((await control.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await control.press('Enter');
    await expect(control).toBeFocused();
    await expect(row.getByText(`old-criterion-${slug}`, { exact: true })).toBeVisible();
    await expect(row.getByText(`old-criterion-${slugs.find(other => other !== slug)}`, { exact: true })).toHaveCount(0);
  }
  expect(await page.evaluate(key => localStorage.getItem(key), key)).toBe(source);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('a visited checklist remains directly reachable when another tab removes the last saved choice', async ({ page, context }) => {
  const slug = 'project-idea-mvp';
  const key = 'application-checklists-v1';
  const route = '/learn/' + slug + '#reader-checklist';
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto(route);
  await expect.poll(() => page.evaluate(() => localStorage.getItem('engineering_guide_recently_viewed'))).toContain(slug);
  await page.goto('/dashboard');
  const visits = page.getByTestId('section-recent-views');
  const row = visits.locator('[data-dashboard-reading-entry]').filter({ has: page.locator('a[href="/learn/' + slug + '"]') });
  const saved = row.getByRole('link', { name: /^اعرض اختيارات القائمة المحفوظة:/ });
  const direct = row.getByRole('link', { name: /^افتح قائمة التحقق/ });
  await expect(direct).toHaveAttribute('href', route);
  await expect(saved).toHaveCount(0);
  const beforeFirstChoice = await page.evaluate(key => localStorage.getItem(key), key);
  await direct.press('Enter');
  await expect(page).toHaveURL(route);
  await expect(page.locator('#reader-checklist')).toBeFocused();
  expect(await page.evaluate(key => localStorage.getItem(key), key)).toBe(beforeFirstChoice);
  await page.getByRole('group', { name: 'قائمة تحقق التطبيق', exact: true }).getByRole('checkbox').first().check();
  await page.goto('/dashboard');
  await expect(saved).toBeVisible();
  const other = await context.newPage();
  try {
    await other.goto(route);
    const mark = other.getByRole('group', { name: 'قائمة تحقق التطبيق', exact: true }).getByRole('checkbox').first();
    await expect(mark).toBeChecked();
    await saved.focus();
    await expect(saved).toBeFocused();
    await mark.uncheck();
    await expect(saved).toHaveCount(0);
    await expect(direct).toBeFocused({ timeout: 1500 });
    await expect(direct).toHaveAttribute('href', route);
    await expect(direct).toBeInViewport();
    expect((await direct.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    const current = await page.evaluate(key => localStorage.getItem(key), key);
    expect(JSON.parse(current!)[slug]).toEqual([]);
    await mark.check();
    await expect(saved).toBeVisible();
    await expect(direct).toBeFocused();
    await mark.uncheck();
    await expect(saved).toHaveCount(0);
    await expect(direct).toBeFocused();
    await direct.press('Enter');
    await expect(page).toHaveURL(route);
    await expect(page.locator('#reader-checklist')).toBeFocused();
    expect(await page.evaluate(key => localStorage.getItem(key), key)).toBe(current);
    await expect(page.getByRole('group', { name: 'قائمة تحقق التطبيق', exact: true }).getByRole('checkbox').first()).not.toBeChecked();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await other.close();
  }
});

test('clearing the last self-rating in another tab preserves focus on the visited lesson rubric', async ({page,context}) => {
  const slug='project-idea-mvp', route='/learn/'+slug+'#reader-rubric';
  const key='ai-agents-practical-assessments-v1';
  await page.setViewportSize({width:320,height:800});
  await page.goto(route);
  const criterion='صياغة المشكلة ودليلها';
  const initial=page.getByRole('group',{name:criterion}).getByLabel('اختيارك للتقييم الذاتي');
  await initial.selectOption('ready-for-review');
  await expect.poll(()=>page.evaluate(key=>localStorage.getItem(key),key)).toContain('ready-for-review');
  await page.goto('/dashboard');
  const visit=page.getByTestId('section-recent-views').locator('[data-dashboard-reading-entry]').filter({has:page.locator('a[href="/learn/'+slug+'"]')});
  const saved=visit.getByRole('link',{name:/^اعرض سجل التقييم المحفوظ:/});
  const direct=visit.getByRole('link',{name:/^افتح معايير مراجعة التمرين/});
  await expect(saved).toBeVisible();
  const other=await context.newPage();
  try {
    await other.goto(route);
    const rating=other.getByRole('group',{name:criterion}).getByLabel('اختيارك للتقييم الذاتي');
    await expect(rating).toHaveValue('ready-for-review');
    await saved.focus();
    await expect(saved).toBeFocused();
    await rating.selectOption('');
    await expect(saved).toHaveCount(0);
    await expect(direct).toBeFocused({timeout:1500});
    await expect(direct).toBeInViewport();
    expect((await direct.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await expect(page.getByTestId('metric-assessments')).toContainText('0');
    const current=await page.evaluate(key=>localStorage.getItem(key),key);
    expect(JSON.parse(current!).byTopic[slug].ratings).toEqual([]);
    expect(JSON.parse(current!).byTopic[slug].history).toEqual([]);
    await rating.selectOption('ready-for-review');
    await expect(saved).toBeVisible();
    await expect(direct).toBeFocused();
    await rating.selectOption('');
    await expect(saved).toHaveCount(0);
    await expect(direct).toBeFocused();
    const before=await page.evaluate(key=>localStorage.getItem(key),key);
    await direct.press('Enter');
    await expect(page).toHaveURL(route);
    await expect(page.locator('#reader-rubric')).toBeFocused();
    await expect(initial).toHaveValue('');
    expect(await page.evaluate(key=>localStorage.getItem(key),key)).toBe(before);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
  } finally {await other.close();}
});
